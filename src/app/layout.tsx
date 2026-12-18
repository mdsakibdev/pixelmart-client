import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/cart-context";
import AiChatWidget from "@/components/ai-chat-widget";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PixelMart — Digital Product Marketplace",
    template: "%s | PixelMart",
  },
  description:
    "PixelMart is a multi-vendor marketplace for digital products — templates, UI kits, source code, graphics, e-books and more. Buy once, download instantly.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CartProvider>{children}</CartProvider>
        <AiChatWidget />
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
