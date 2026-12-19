"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { signUp, signIn } from "@/lib/auth-client";
import ImageUpload from "@/components/image-upload";

// Requirement: Name, Email, Profile Photo, Password.
// Password: at least 6 characters, one uppercase, one lowercase.
// Everyone who registers becomes a Buyer (set in src/lib/auth.ts).

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5L1.3 17.3C3.3 21.3 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4L1.3 6.7C.5 8.3 0 10.1 0 12s.5 3.7 1.3 5.3l3.9-2.9z"
      />
      <path
        fill="#EA4335"
        d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.7l3.9 2.9c.9-2.8 3.6-4.9 6.8-4.9z"
      />
    </svg>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();

    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      toast.error(
        "Password must be at least 6 characters with one uppercase and one lowercase letter."
      );
      return;
    }

    setLoading(true);
    const { error } = await signUp.email({
      name,
      email,
      password,
      image: image || undefined,
      callbackURL: callbackUrl,
    });
    setLoading(false);

    if (error) {
      toast.error(error.message || "Registration failed. Please try again.");
      return;
    }

    toast.success("Account created. Welcome to PixelMart!");
    router.push(callbackUrl);
    router.refresh();
  }

  async function handleGoogle() {
    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: callbackUrl,
      });
      if (error) {
        toast.error(error.message || "Google login failed. Please try again.");
      }
    } catch {
      toast.error("Google login failed. Please try again.");
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[rgb(231,224,213)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[rgb(67,56,202)] focus:ring-4 focus:ring-[rgb(67,56,202)]/10";

  return (
    <div className="rounded-3xl border border-[rgb(231,224,213)] bg-white/80 p-8 shadow-xl shadow-[rgb(67,56,202)]/5 backdrop-blur">
      <h1 className="text-2xl font-bold text-[rgb(28,25,23)]">Create account</h1>
      <p className="mt-1 text-sm text-[rgb(120,113,108)]">
        Join PixelMart to buy digital products from creators.
      </p>

      <form onSubmit={handleRegister} className="mt-6 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Name</label>
          <input
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input
            type="email"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">
            Profile Photo <span className="text-[rgb(120,113,108)]">(optional)</span>
          </label>
          <ImageUpload value={image} onChange={setImage} label="Profile photo" aspect="square" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Password</label>
          <input
            type="password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters, upper + lowercase"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full cursor-pointer rounded-xl bg-[rgb(67,56,202)] py-3 font-semibold text-white shadow-lg shadow-[rgb(67,56,202)]/25 transition hover:bg-[rgb(55,48,163)] disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Register"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-[rgb(231,224,213)]" />
        <span className="text-xs font-medium text-[rgb(120,113,108)]">OR</span>
        <span className="h-px flex-1 bg-[rgb(231,224,213)]" />
      </div>

      <button
        onClick={handleGoogle}
        className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-[rgb(231,224,213)] bg-white py-3 font-semibold text-[rgb(28,25,23)] transition hover:border-[rgb(67,56,202)]/40 hover:bg-[rgb(250,247,242)]"
      >
        <GoogleIcon />
        Continue with Google
      </button>

      <p className="mt-5 text-center text-sm text-[rgb(120,113,108)]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[rgb(67,56,202)]">
          Login
        </Link>
      </p>
    </div>
  );
}
