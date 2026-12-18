"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, RotateCcw, Sparkles, Star, X } from "lucide-react";
import { chatWithAssistant, type ChatMessage } from "@/lib/api";
import type { Product } from "@/types";

// Floating AI assistant, Career Bhai-style look with PixelMart identity:
// circular avatar button bottom-right with an indigo ring, light panel,
// avatar + name header, stacked quick-question buttons, pill input.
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
    "Hi! 👋 I'm PixelMart Bhai. Ask me about buying, downloads, becoming a seller — or tell me what you are looking for and I'll suggest products.",
};

// Smart support-agent avatar: detailed flat cartoon young man with a
// headset (support bhai look), styled hair, friendly smile, indigo
// shirt with amber collar. Inline SVG, no external image.
function BhaiAvatar({ size = 40 }: { size?: number }) {
  // Unique gradient ids per avatar instance on the page.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <span
      className="block shrink-0 overflow-hidden rounded-full"
      style={{
        width: size,
        height: size,
        border: "2px solid rgb(67,56,202)",
        background:
          "linear-gradient(160deg, rgb(238,242,255) 0%, rgb(199,210,254) 100%)",
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" width={size} height={size} role="img">
        <defs>
          <linearGradient id={`bhai-bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(238,242,255)" />
            <stop offset="100%" stopColor="rgb(199,210,254)" />
          </linearGradient>
          <linearGradient id={`bhai-shirt-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(79,70,229)" />
            <stop offset="100%" stopColor="rgb(55,48,163)" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill={`url(#bhai-bg-${uid})`} />
        {/* soft glow behind head */}
        <circle cx="50" cy="42" r="30" fill="rgb(255,255,255)" opacity="0.45" />
        {/* shirt / shoulders */}
        <path
          d="M12 100 C14 79 29 69 50 69 C71 69 86 79 88 100 Z"
          fill={`url(#bhai-shirt-${uid})`}
        />
        {/* shirt placket + buttons */}
        <path d="M50 80 L50 100" stroke="rgb(55,48,163)" strokeWidth="2.4" />
        <circle cx="50" cy="87" r="1.7" fill="rgb(199,210,254)" />
        <circle cx="50" cy="94" r="1.7" fill="rgb(199,210,254)" />
        {/* amber collar */}
        <path d="M39 70 L50 82 L61 70 L56 67.5 L50 74.5 L44 67.5 Z" fill="rgb(245,158,11)" />
        {/* neck with shadow */}
        <rect x="43.5" y="56" width="13" height="15" rx="5.5" fill="rgb(233,180,140)" />
        <path d="M43.5 60 Q50 65 56.5 60 L56.5 56 L43.5 56 Z" fill="rgb(214,150,105)" opacity="0.7" />
        {/* ears */}
        <circle cx="30.5" cy="44" r="5.2" fill="rgb(244,194,155)" />
        <circle cx="69.5" cy="44" r="5.2" fill="rgb(244,194,155)" />
        <circle cx="30.5" cy="44" r="2.2" fill="rgb(233,170,125)" />
        <circle cx="69.5" cy="44" r="2.2" fill="rgb(233,170,125)" />
        {/* face */}
        <ellipse cx="50" cy="42" rx="19.5" ry="21.5" fill="rgb(248,203,165)" />
        {/* styled hair: side-swept fringe with highlight */}
        <path
          d="M29.5 44 C26.5 22 37 12.5 50 12.5 C64 12.5 73.5 23 70.5 44 C69 34 64.5 28.5 57.5 29.5 C47 31 38.5 26.5 34 33.5 C31.8 37 30.5 40.5 29.5 44 Z"
          fill="rgb(35,29,26)"
        />
        <path
          d="M36 22 C41 16.5 49 14.5 56 16.5 C49 17.5 42 19.5 38.5 24 Z"
          fill="rgb(84,66,55)"
          opacity="0.85"
        />
        {/* eyebrows */}
        <path d="M37.5 41.5 Q42 39.3 46.5 41.5" stroke="rgb(35,29,26)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M53.5 41.5 Q58 39.3 62.5 41.5" stroke="rgb(35,29,26)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        {/* eyes with lashes + shine */}
        <ellipse cx="42" cy="46.5" rx="3" ry="3.4" fill="rgb(255,255,255)" />
        <ellipse cx="58" cy="46.5" rx="3" ry="3.4" fill="rgb(255,255,255)" />
        <circle cx="42" cy="47" r="2.1" fill="rgb(28,25,23)" />
        <circle cx="58" cy="47" r="2.1" fill="rgb(28,25,23)" />
        <circle cx="42.8" cy="46" r="0.75" fill="rgb(255,255,255)" />
        <circle cx="58.8" cy="46" r="0.75" fill="rgb(255,255,255)" />
        {/* nose */}
        <path d="M50 48.5 Q52.2 52.5 49.4 54.5" stroke="rgb(214,150,105)" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* open friendly smile with teeth */}
        <path
          d="M41.5 57.5 Q50 66 58.5 57.5 Q50 61.5 41.5 57.5 Z"
          fill="rgb(146,64,42)"
        />
        <path d="M43.5 58.3 Q50 62 56.5 58.3 Q50 60.6 43.5 58.3 Z" fill="rgb(255,255,255)" />
        {/* cheeks */}
        <circle cx="36.5" cy="54.5" r="3.6" fill="rgb(244,150,120)" opacity="0.5" />
        <circle cx="63.5" cy="54.5" r="3.6" fill="rgb(244,150,120)" opacity="0.5" />
        {/* headset: band over hair */}
        <path
          d="M28.5 46 C26 22 37 10 50 10 C63 10 74 22 71.5 46"
          stroke="rgb(28,25,23)"
          strokeWidth="4.4"
          fill="none"
          strokeLinecap="round"
        />
        {/* ear cups */}
        <rect x="24.5" y="40" width="8.5" height="15" rx="4.2" fill="rgb(28,25,23)" />
        <rect x="67" y="40" width="8.5" height="15" rx="4.2" fill="rgb(28,25,23)" />
        <rect x="26.8" y="43.5" width="3.6" height="8" rx="1.8" fill="rgb(245,158,11)" />
        <rect x="69.6" y="43.5" width="3.6" height="8" rx="1.8" fill="rgb(245,158,11)" />
        {/* mic boom to mouth */}
        <path
          d="M71.5 54 C71 62 66 66.5 59.5 66"
          stroke="rgb(28,25,23)"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="58" cy="65.8" r="3" fill="rgb(28,25,23)" />
        <circle cx="58" cy="65.8" r="1.3" fill="rgb(245,158,11)" />
      </svg>
    </span>
  );
}

function formatStamp(date: Date) {
  const day = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${day} at ${time}`;
}

export default function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [stamp, setStamp] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    const box = scrollRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, typing, open]);

  function toggleOpen() {
    if (!open && !stamp) setStamp(formatStamp(new Date()));
    setOpen((value) => !value);
  }

  // Reset icon: back to greeting + quick questions.
  function resetChat() {
    if (typing) return;
    setMessages([GREETING]);
    setInput("");
    setStamp(formatStamp(new Date()));
  }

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
      {/* Breathing pulse: shadow ring expands + fades light, then
          contracts + turns deeper/darker, looping smoothly. */}
      <style>{`
        @keyframes bhai-pulse-ring {
          0% {
            transform: scale(1);
            opacity: 0.55;
            background-color: rgba(55,48,163,0.55);
            box-shadow: 0 0 0 0 rgba(55,48,163,0.45);
          }
          50% {
            transform: scale(1.55);
            opacity: 0;
            background-color: rgba(165,180,252,0.18);
            box-shadow: 0 0 0 14px rgba(165,180,252,0);
          }
          100% {
            transform: scale(1);
            opacity: 0.55;
            background-color: rgba(55,48,163,0.55);
            box-shadow: 0 0 0 0 rgba(55,48,163,0.45);
          }
        }
        @keyframes bhai-pulse-shadow {
          0%, 100% {
            box-shadow: 0 12px 34px rgba(49,46,129,0.55), 0 0 0 5px rgba(67,56,202,0.28);
          }
          50% {
            box-shadow: 0 6px 18px rgba(165,180,252,0.25), 0 0 0 16px rgba(165,180,252,0.10);
          }
        }
        .bhai-pulse-ring {
          animation: bhai-pulse-ring 3.6s cubic-bezier(0.37, 0, 0.63, 1) infinite;
        }
        .bhai-pulse-ring-delay {
          animation: bhai-pulse-ring 3.6s cubic-bezier(0.37, 0, 0.63, 1) 1.8s infinite;
        }
        .bhai-pulse-button {
          animation: bhai-pulse-shadow 3.6s cubic-bezier(0.37, 0, 0.63, 1) infinite;
        }
      `}</style>

      {/* Floating avatar button, bottom-right, with pulse rings */}
      <div className="fixed right-5 bottom-5 z-50 h-16 w-16">
        {!open && (
          <>
            <span
              aria-hidden="true"
              className="bhai-pulse-ring pointer-events-none absolute inset-0 rounded-full"
            />
            <span
              aria-hidden="true"
              className="bhai-pulse-ring-delay pointer-events-none absolute inset-0 rounded-full"
            />
          </>
        )}
      <motion.button
        type="button"
        onClick={toggleOpen}
        aria-label={open ? "Close assistant" : "Open PixelMart Bhai"}
        className="bhai-pulse-button relative flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-white transition-[filter] duration-300 hover:brightness-95"
        style={{
          border: "3px solid rgb(67,56,202)",
        }}
        whileTap={{ scale: 0.95 }}
      >
        {open ? (
          <span
            className="flex h-full w-full items-center justify-center rounded-full text-white"
            style={{ backgroundColor: "rgb(67,56,202)" }}
          >
            <X className="h-7 w-7" />
          </span>
        ) : (
          <>
            <BhaiAvatar size={56} />
          </>
        )}
      </motion.button>
      </div>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed right-4 bottom-24 origin-bottom-right z-50 flex h-[min(600px,calc(100dvh-8rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border bg-white shadow-2xl"
            style={{ borderColor: "rgb(231,229,228)" }}
          >
            {/* Header: avatar + name, reset + close top-right */}
            <div
              className="flex items-center gap-3 border-b bg-white px-4 py-3.5"
              style={{ borderColor: "rgb(231,229,228)" }}
            >
              <BhaiAvatar size={44} />
              <div className="min-w-0 flex-1">
                <p
                  className="font-heading text-base leading-tight font-bold"
                  style={{ color: "rgb(28,25,23)" }}
                >
                  PixelMart Bhai
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-stone-500">
                  <Sparkles
                    className="h-3.5 w-3.5"
                    style={{ color: "rgb(245,158,11)" }}
                  />
                  AI Assistance
                </p>
              </div>
              <button
                type="button"
                onClick={resetChat}
                aria-label="Start a new conversation"
                title="Start again"
                className="rounded-full p-2 text-stone-500 transition hover:bg-stone-100"
              >
                <RotateCcw className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="rounded-full p-2 text-stone-500 transition hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
              style={{ backgroundColor: "rgb(250,247,242)" }}
            >
              {messages.map((message, index) =>
                message.role === "user" ? (
                  <div key={index} className="flex justify-end">
                    <div
                      className="max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap"
                      style={{
                        backgroundColor: "rgb(67,56,202)",
                        color: "rgb(255,255,255)",
                        borderBottomRightRadius: 6,
                      }}
                    >
                      {message.content}
                    </div>
                  </div>
                ) : (
                  <div key={index} className="flex items-start gap-2.5">
                    <BhaiAvatar size={34} />
                    <div className="min-w-0 max-w-[82%]">
                      <div
                        className="rounded-2xl border bg-white px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap shadow-sm"
                        style={{
                          color: "rgb(28,25,23)",
                          borderColor: "rgb(231,229,228)",
                          borderTopLeftRadius: 6,
                        }}
                      >
                        {message.content}
                      </div>
                      {index === 0 && stamp && (
                        <p className="mt-1.5 pl-1 text-[11px] text-stone-400">
                          {stamp}
                        </p>
                      )}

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
                                  <span className="truncate">
                                    {product.category}
                                  </span>
                                </span>
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ),
              )}

              {/* Typing indicator */}
              {typing && (
                <div className="flex items-start gap-2.5">
                  <BhaiAvatar size={34} />
                  <div
                    className="flex items-center gap-1.5 rounded-2xl border bg-white px-3.5 py-3 shadow-sm"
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

              {/* Quick questions: full-width outlined, stacked */}
              {messages.length === 1 && !typing && (
                <div className="space-y-2.5 pt-1">
                  {QUICK_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => send(question)}
                      className="block w-full rounded-2xl border bg-white px-4 py-3 text-left text-sm font-medium shadow-sm transition hover:shadow"
                      style={{
                        borderColor: "rgb(199,210,254)",
                        color: "rgb(28,25,23)",
                      }}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input: large pill, send circle inside right */}
            <form
              className="bg-white px-3.5 pt-2 pb-3.5"
              onSubmit={(event) => {
                event.preventDefault();
                send(input);
              }}
            >
              <div
                className="flex items-center gap-2 rounded-full border-2 bg-white py-1.5 pr-1.5 pl-5"
                style={{ borderColor: "rgb(199,210,254)" }}
              >
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Type a message"
                  maxLength={1000}
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                  style={{ color: "rgb(28,25,23)" }}
                />
                <button
                  type="submit"
                  disabled={typing || !input.trim()}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition disabled:opacity-40"
                  style={{ backgroundColor: "rgb(67,56,202)" }}
                >
                  <ArrowUp className="h-5 w-5" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
