"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Send, Sparkles, Star, X } from "lucide-react";
import { chatWithAssistant, type ChatMessage } from "@/lib/api";
import type { Product } from "@/types";

// Floating AI assistant (like jobbangla's "Career Bhai").
// Bottom-right round button opens a chat panel on every page.
// Answers come from Express /api/ai/chat — the Gemini key never
// reaches the browser, and product cards are real DB products.

interface UiMessage extends ChatMessage {
  products?: Product[];
}

const QUICK_QUESTIONS = [
  "How do I buy a product?",
  "How do I become a seller?",
  "How do downloads work?",
  "Recommend a UI kit",
];

const GREETING: UiMessage = {
  role: "assistant",
  content:
    "Hi! I'm your PixelMart Assistant. Ask me about buying, downloads, becoming a seller — or tell me what you are looking for and I'll suggest products.",
};

export default function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    const box = scrollRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, typing, open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || typing) return;

    const next: UiMessage[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setTyping(true);

    try {
      const history: ChatMessage[] = next.map(({ role, content: c }) => ({
        role,
        content: c,
      }));
      const result = await chatWithAssistant(history);
      setMessages([
        ...next,
        { role: "assistant", content: result.reply, products: result.products },
      ]);
    } catch {
      setMessages([
        ...next,
        {
          role: "assistant",
          content:
            "Sorry, I could not reach the assistant right now. Please try again in a moment, or email support@pixelmart.com.",
        },
      ]);
    } finally {
      setTyping(false);
    }
  }

  return (
    <>
      {/* Floating button */}
      <motion.button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close assistant" : "Open PixelMart Assistant"}
        className="fixed right-5 bottom-5 z-50 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-xl"
        style={{ backgroundColor: "rgb(67,56,202)" }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {!open && (
          <span
            className="absolute top-0 right-0 h-3.5 w-3.5 animate-pulse rounded-full border-2 border-white"
            style={{ backgroundColor: "rgb(245,158,11)" }}
          />
        )}
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed right-4 bottom-24 z-50 flex h-[min(560px,calc(100dvh-8rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border bg-white shadow-2xl"
            style={{ borderColor: "rgb(231,229,228)" }}
          >
            {/* Header */}
            <div
              className="flex items-center gap-3 px-5 py-4 text-white"
              style={{ backgroundColor: "rgb(67,56,202)" }}
            >
              <span
                className="flex h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: "rgb(245,158,11)" }}
              >
                <Sparkles className="h-5 w-5" style={{ color: "rgb(28,25,23)" }} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-heading text-base font-bold">
                  PixelMart Assistant
                </p>
                <p className="text-xs text-white/80">
                  AI Assistance · usually replies instantly
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="rounded-full p-1.5 transition hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
              style={{ backgroundColor: "rgb(250,247,242)" }}
            >
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={
                    message.role === "user" ? "flex justify-end" : "flex justify-start"
                  }
                >
                  <div className="max-w-[85%]">
                    <div
                      className="rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap"
                      style={
                        message.role === "user"
                          ? {
                              backgroundColor: "rgb(67,56,202)",
                              color: "rgb(255,255,255)",
                              borderBottomRightRadius: 6,
                            }
                          : {
                              backgroundColor: "rgb(255,255,255)",
                              color: "rgb(28,25,23)",
                              border: "1px solid rgb(231,229,228)",
                              borderBottomLeftRadius: 6,
                            }
                      }
                    >
                      {message.content}
                    </div>

                    {/* Recommended real products */}
                    {message.products && message.products.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {message.products.map((product) => (
                          <Link
                            key={product._id}
                            href={`/products/${product._id}`}
                            className="flex items-center gap-3 rounded-2xl border bg-white p-2.5 transition hover:shadow-md"
                            style={{ borderColor: "rgb(231,229,228)" }}
                          >
                            <Image
                              src={product.thumbnail}
                              alt={product.name}
                              width={56}
                              height={44}
                              className="h-11 w-14 shrink-0 rounded-lg object-cover"
                            />
                            <span className="min-w-0 flex-1">
                              <span
                                className="block truncate text-sm font-semibold"
                                style={{ color: "rgb(28,25,23)" }}
                              >
                                {product.name}
                              </span>
                              <span className="mt-0.5 flex items-center gap-2 text-xs text-stone-500">
                                <span
                                  className="font-bold"
                                  style={{ color: "rgb(67,56,202)" }}
                                >
                                  ${product.price}
                                </span>
                                {product.reviewCount > 0 && (
                                  <span className="flex items-center gap-0.5">
                                    <Star
                                      className="h-3 w-3"
                                      style={{
                                        color: "rgb(245,158,11)",
                                        fill: "rgb(245,158,11)",
                                      }}
                                    />
                                    {product.rating.toFixed(1)}
                                  </span>
                                )}
                                <span className="truncate">{product.category}</span>
                              </span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {typing && (
                <div className="flex justify-start">
                  <div
                    className="flex items-center gap-1.5 rounded-2xl border bg-white px-3.5 py-3"
                    style={{ borderColor: "rgb(231,229,228)" }}
                    aria-label="Assistant is typing"
                  >
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "rgb(67,56,202)" }}
                        animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
                        transition={{
                          duration: 0.9,
                          repeat: Infinity,
                          delay: dot * 0.18,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Quick questions (first open) */}
              {messages.length === 1 && !typing && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {QUICK_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => send(question)}
                      className="rounded-full border bg-white px-3 py-1.5 text-xs font-medium transition hover:shadow-sm"
                      style={{
                        borderColor: "rgb(199,210,254)",
                        color: "rgb(67,56,202)",
                      }}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <form
              className="flex items-center gap-2 border-t bg-white px-3 py-3"
              style={{ borderColor: "rgb(231,229,228)" }}
              onSubmit={(event) => {
                event.preventDefault();
                send(input);
              }}
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Type a message..."
                maxLength={1000}
                className="min-w-0 flex-1 rounded-full border px-4 py-2.5 text-sm outline-none"
                style={{ borderColor: "rgb(231,229,228)", color: "rgb(28,25,23)" }}
              />
              <button
                type="submit"
                disabled={typing || !input.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition disabled:opacity-40"
                style={{ backgroundColor: "rgb(67,56,202)" }}
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
