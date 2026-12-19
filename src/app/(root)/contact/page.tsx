"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";

// Contact page. Honest approach: PixelMart has no mail server yet,
// so the form does NOT pretend to send. It opens the visitor's own
// email app with the message pre-filled to abdurrazzaqsakib@gmail.com.
const SUPPORT_EMAIL = "abdurrazzaqsakib@gmail.com";

const CARDS = [
  {
    icon: Mail,
    title: "Email us",
    lines: [SUPPORT_EMAIL, "We reply within 1-2 business days."],
  },
  {
    icon: Phone,
    title: "Call us",
    lines: ["+880 1876-271346", "Saturday - Thursday, 10 AM - 8 PM."],
  },
  {
    icon: MapPin,
    title: "Based in",
    lines: ["Dhaka, Bangladesh", "Serving creators worldwide."],
  },
  {
    icon: Clock,
    title: "Support hours",
    lines: ["Saturday - Thursday", "10:00 AM - 8:00 PM (GMT+6)"],
  },
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || message.trim().length < 10) {
      toast.error("Please fill your name, email and a short message.");
      return;
    }
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subject || "PixelMart support request",
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    toast.info("Opening your email app — press Send there to reach us.");
  }

  const inputClass =
    "w-full rounded-2xl border border-[rgb(231,224,213)] bg-white px-4 py-3 text-[rgb(28,25,23)] outline-none transition focus:border-[rgb(67,56,202)]";

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-3xl text-center"
      >
        <p className="text-sm font-bold uppercase tracking-wide text-[rgb(245,158,11)]">
          Contact
        </p>
        <h1 className="mt-2 text-4xl font-bold text-[rgb(28,25,23)]">
          We are here to help
        </h1>
        <p className="mt-4 text-lg text-[rgb(87,83,78)]">
          Questions about an order, a download, or selling on PixelMart?
          Send us a message and we will get back to you.
        </p>
      </motion.div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {CARDS.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.08 }}
            className="rounded-3xl border border-[rgb(231,224,213)] bg-white p-6 text-center shadow-sm"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgb(254,243,199)] text-[rgb(245,158,11)]">
              <card.icon className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-bold text-[rgb(28,25,23)]">{card.title}</h2>
            {card.lines.map((line) => (
              <p key={line} className="mt-1 text-sm text-[rgb(87,83,78)]">
                {line}
              </p>
            ))}
          </motion.div>
        ))}
      </div>

      <motion.form
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        onSubmit={handleSubmit}
        className="mx-auto mt-10 max-w-2xl rounded-3xl border border-[rgb(231,224,213)] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className={inputClass}
          />
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            type="email"
            className={inputClass}
          />
        </div>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject (optional)"
          className={`${inputClass} mt-4`}
        />
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help?"
          rows={5}
          className={`${inputClass} mt-4 resize-none`}
        />
        <button
          type="submit"
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[rgb(67,56,202)] px-7 py-3.5 font-bold text-white transition hover:bg-[rgb(55,48,163)]"
        >
          <Send className="h-5 w-5" /> Send via Email
        </button>
        <p className="mt-3 text-center text-xs text-[rgb(120,113,108)]">
          This opens your email app with the message ready — just press Send
          there. We never store this form on our server.
        </p>
      </motion.form>
    </main>
  );
}
