import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Explore Products", href: "/explore" },
  { name: "Become a Seller", href: "/become-a-seller" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

const categories = [
  "Website Templates",
  "UI Kits",
  "Source Code",
  "Graphics & Illustrations",
  "E-books",
];

const socials = [
  {
    name: "Facebook",
    bg: "bg-[rgb(24,119,242)]",
    path: "M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5z",
  },
  {
    name: "Instagram",
    bg: "bg-gradient-to-tr from-[rgb(245,158,11)] via-[rgb(236,72,153)] to-[rgb(124,58,237)]",
    path: "M12 8.8A3.2 3.2 0 1 0 12 15.2 3.2 3.2 0 0 0 12 8.8zm0-2.1a5.3 5.3 0 1 1 0 10.6 5.3 5.3 0 0 1 0-10.6zm6.9-.3a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0zM12 4.2c2.5 0 2.8 0 3.8.1 2.6.1 3.8 1.3 3.9 3.9 0 1 .1 1.3.1 3.8s0 2.8-.1 3.8c-.1 2.6-1.3 3.8-3.9 3.9-1 .1-1.3.1-3.8.1s-2.8 0-3.8-.1c-2.6-.1-3.8-1.3-3.9-3.9C4.2 14.8 4.2 14.5 4.2 12s0-2.8.1-3.8c.1-2.6 1.3-3.8 3.9-3.9 1-.1 1.3-.1 3.8-.1z",
  },
  {
    name: "LinkedIn",
    bg: "bg-[rgb(10,102,194)]",
    path: "M6.9 8.6H4V20h2.9V8.6zM5.4 7.3a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4zM20 13.4c0-3-1.6-4.9-4.2-4.9-1.5 0-2.4.8-2.9 1.5V8.6H10V20h2.9v-5.9c0-1.3.6-2.1 1.8-2.1 1.1 0 1.7.7 1.7 2.1V20H20v-6.6z",
  },
  {
    name: "YouTube",
    bg: "bg-[rgb(255,0,0)]",
    path: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12 10 15.2z",
  },
];

export default function Footer() {
  return (
    <footer className="bg-[rgb(28,25,23)] text-[rgb(214,211,209)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="grid grid-cols-2 gap-[3px]">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[rgb(129,140,248)]" />
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[rgb(245,158,11)]" />
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[rgb(245,158,11)]" />
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[rgb(129,140,248)]" />
            </span>
            <span className="font-heading text-xl font-bold tracking-tight text-white">
              Pixel<span className="text-[rgb(129,140,248)]">Mart</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-[rgb(168,162,158)]">
            A multi-vendor marketplace for digital products. Independent
            creators publish templates, UI kits, source code and more —
            buyers download instantly after purchase.
          </p>
          <div className="mt-5 flex gap-2">
            {socials.map((social) => (
              <a
                key={social.name}
                href="#"
                aria-label={social.name}
                className={`flex h-10 w-10 items-center justify-center rounded-full text-white shadow-sm transition-transform hover:-translate-y-0.5 ${social.bg}`}
              >
                {social.name === "Instagram" ? (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-5 w-5"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                    <path d={social.path} />
                  </svg>
                )}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-heading text-base font-semibold text-white">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-[rgb(245,158,11)]"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-base font-semibold text-white">
            Categories
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((category) => (
              <li key={category}>
                <Link
                  href="/explore"
                  className="transition-colors hover:text-[rgb(245,158,11)]"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-base font-semibold text-white">
            Contact
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[rgb(245,158,11)]" />
              Dhaka, Bangladesh
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[rgb(245,158,11)]" />
              support@pixelmart.com
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[rgb(245,158,11)]" />
              +880 1XXX-XXXXXX
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-sm text-[rgb(168,162,158)] sm:px-6 md:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} PixelMart. All rights reserved.</p>
          <div className="flex gap-6">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-[rgb(245,158,11)]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-[rgb(245,158,11)]"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
