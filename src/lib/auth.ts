import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { attachDatabasePool } from "@vercel/functions";

// Use ONE shared MongoDB client for the whole app.
// (Learned from FixMate: a new client on every load piles up
// connections until Atlas blocks sign-in.)
const globalForMongo = globalThis as unknown as {
  mongoClient?: MongoClient;
};

const client =
  globalForMongo.mongoClient ??
  new MongoClient(process.env.MONGODB_URI as string, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });
globalForMongo.mongoClient = client;
// Vercel Fluid Compute: release idle connections before
// the instance suspends, so the topology never goes stale.
attachDatabasePool(client);

const db = client.db("pixelmart");

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  // Origins allowed to start auth flows. Without the live
  // origin here, Better Auth silently rejects Google sign-in
  // in production (the button appears to do nothing).
  trustedOrigins: [
    process.env.BETTER_AUTH_URL,
    "http://localhost:3000",
    "https://pixelmart-client-six.vercel.app",
    "https://pixelmart-client.onrender.com",
  ].filter(Boolean) as string[],
  secret: process.env.BETTER_AUTH_SECRET,
  // No client option = no transactions (Better Auth docs).
  // Passing client enables the transaction path, which
  // closes the shared connection on Vercel and breaks
  // every later sign-in with "Topology is closed".
  database: mongodbAdapter(db),
  emailAndPassword: {
    enabled: true,
  },
  // Same email দিয়ে password account থাকলেও Google login ওই account-এই ঢুকবে
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
      requireLocalEmailVerified: false,
    },
  },
  // Google login turns on automatically when the keys are added to .env.local
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {},
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "buyer",
        input: false,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Everyone who signs up is a buyer.
          // Seller comes only from an approved application,
          // and Admin is made by hand in the database — never by signup.
          return {
            data: {
              ...user,
              role: "buyer",
              isBlocked: false,
            },
          };
        },
      },
    },
  },
  plugins: [jwt()],
});
