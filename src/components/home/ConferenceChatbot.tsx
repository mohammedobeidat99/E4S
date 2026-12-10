"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  MessageSquare,
  X,
  Send,
  Bot,
  User,
  ArrowRight,
  RotateCcw,
} from "lucide-react";

interface ChatAction {
  label: string;
  href: string;
}

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  actions?: ChatAction[];
}

interface KnowledgeEntry {
  keywords: string[];
  answer: string;
  actions?: ChatAction[];
}

const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    keywords: [
      "date",
      "when",
      "where",
      "location",
      "venue",
      "greensboro",
      "ncat",
      "university",
      "host",
      "hybrid",
      "format",
    ],
    answer:
      "E4S International Conference 2027 takes place on June 15–16, 2027 at North Carolina A&T State University in Greensboro, North Carolina, USA. The conference follows a hybrid format supporting both in-person and virtual attendance.",
    actions: [
      { label: "Venue & Travel", href: "/venue" },
      { label: "Program Schedule", href: "/schedule" },
    ],
  },
  {
    keywords: [
      "ieee",
      "journal",
      "index",
      "indexing",
      "xplore",
      "publish",
      "publication",
      "proceedings",
    ],
    answer:
      "E4S 2027 is actively pursuing collaborations with reputable academic journals and IEEE sponsorship for proceedings publication. Selected papers may be considered for partner journals. Note: IEEE sponsorship, IEEE Xplore publication, and indexing are subject to their respective approval and quality-review processes.",
    actions: [{ label: "Call for Papers", href: "/call-for-papers" }],
  },
  {
    keywords: [
      "paper",
      "abstract",
      "submit",
      "submission",
      "track",
      "tracks",
      "review",
      "peer",
      "manuscript",
      "research",
      "technical",
      "rsch",
      "tech",
    ],
    answer:
      "Authors may submit one manuscript under four tracks: Track 1 (Energy), Track 2 (Engineering), Track 3 (Environment), and Track 4 (Sustainability). Both Research Papers (Rsch) and Scientific/Technical Papers (Tech) undergo double-blind peer review.",
    actions: [
      { label: "Call for Papers", href: "/call-for-papers" },
      { label: "Register & Submit", href: "/register" },
    ],
  },
  {
    keywords: [
      "register",
      "registration",
      "account",
      "sign up",
      "signup",
      "join",
      "attend",
      "attendee",
      "fee",
      "cost",
      "price",
    ],
    answer:
      "You can register online in 4 quick steps as an Author / Attendee, Student Competitor, Startup Venture, Corporate Sponsor, or Exhibitor Booth. Multi-role registration is supported from a single account.",
    actions: [{ label: "Open Registration", href: "/register" }],
  },
  {
    keywords: [
      "student",
      "startup",
      "challenge",
      "competition",
      "innovation",
      "pitch",
      "prototype",
      "video",
    ],
    answer:
      "E4S 2027 hosts both the Student Innovation Challenge and the Startup Venture Pitch Challenge. Competitors can upload a pitch or prototype video and showcase their solutions directly to judges, faculty, and industry partners.",
    actions: [
      { label: "Register as Student", href: "/register?role=student_competitor" },
      { label: "Register as Startup", href: "/register?role=startup_participant" },
    ],
  },
  {
    keywords: [
      "sponsor",
      "sponsorship",
      "partner",
      "package",
      "diamond",
      "platinum",
      "gold",
      "exhibit",
      "exhibitor",
      "booth",
    ],
    answer:
      "We offer tailored Sponsorship tiers and Exhibition Booth packages with delegation passes, exhibition space, and executive brand visibility. Organizations can manage their packages, branding, and team badges directly from the Sponsor or Exhibitor Portal.",
    actions: [
      { label: "Sponsorship Packages", href: "/sponsors" },
      { label: "Exhibitor Booths", href: "/exhibit" },
    ],
  },
  {
    keywords: [
      "speaker",
      "keynote",
      "chair",
      "committee",
      "about",
      "organizer",
    ],
    answer:
      "E4S 2027 brings together distinguished keynote speakers, conference chairs, and an international steering committee from leading universities and research institutions.",
    actions: [
      { label: "Keynote Speakers", href: "/speakers" },
      { label: "About & Committee", href: "/about" },
    ],
  },
  {
    keywords: [
      "visa",
      "invitation",
      "letter",
      "hotel",
      "travel",
      "accommodation",
    ],
    answer:
      "Registered participants can request official conference invitation letters for U.S. visa applications and explore recommended partner hotels near North Carolina A&T State University on our Venue page.",
    actions: [
      { label: "Venue & Hotels", href: "/venue" },
      { label: "Contact Secretariat", href: "/contact" },
    ],
  },
  {
    keywords: [
      "contact",
      "email",
      "help",
      "support",
      "phone",
      "secretariat",
      "question",
    ],
    answer:
      "You can reach the E4S 2027 Secretariat anytime at admin@e4s-usa.com or send us a message through the Contact page.",
    actions: [{ label: "Contact Us", href: "/contact" }],
  },
  {
    keywords: ["schedule", "program", "agenda", "session", "timetable"],
    answer:
      "The official E4S 2027 technical program, keynote schedule, and session timetable are published on our Conference Program page.",
    actions: [{ label: "View Program", href: "/schedule" }],
  },
];

const QUICK_PROMPTS = [
  "Dates & Venue",
  "Paper Submission",
  "IEEE & Journals",
  "Registration",
  "Student & Startup",
  "Sponsors & Booths",
];

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  sender: "bot",
  text: "Welcome to E4S International Conference 2027! Ask me anything about conference dates, paper submissions, IEEE & journal publications, registration, challenges, or sponsorships.",
};

function findBestResponse(input: string): { text: string; actions?: ChatAction[] } {
  const normalized = input.toLowerCase();
  let bestEntry: KnowledgeEntry | null = null;
  let bestScore = 0;

  for (const entry of KNOWLEDGE_BASE) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (normalized.includes(kw)) {
        score += kw.length > 4 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry) {
    return { text: bestEntry.answer, actions: bestEntry.actions };
  }

  return {
    text: "I can help with E4S 2027 dates & venue, tracks & paper submission, IEEE & journal publication status, registration, student/startup challenges, and sponsorships. For specific inquiries, our Secretariat is available at admin@e4s-usa.com.",
    actions: [
      { label: "Contact Secretariat", href: "/contact" },
      { label: "Register Now", href: "/register" },
    ],
  };
}

export function ConferenceChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };
    const reply = findBestResponse(trimmed);
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: "bot",
      text: reply.text,
      actions: reply.actions,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    setMessages([WELCOME_MESSAGE]);
  };

  return (
    <div className="fixed bottom-16 right-4 sm:bottom-16 sm:right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[370px] max-h-[540px] rounded-2xl border border-border bg-card shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="px-4 py-3.5 bg-background border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-gradient flex items-center justify-center text-ink-void shadow-sm">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground leading-tight">
                  E4S 2027 Assistant
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald animate-pulse" />
                  <span className="text-[11px] text-muted-foreground">
                    Conference Help Desk
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Reset conversation"
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3.5 max-h-[320px] bg-background/40"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${
                  msg.sender === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    msg.sender === "bot"
                      ? "bg-brand-emerald/15 text-brand-emerald border border-brand-emerald/25"
                      : "bg-brand-lime/15 text-brand-lime border border-brand-lime/25"
                  }`}
                >
                  {msg.sender === "bot" ? (
                    <Bot className="w-3.5 h-3.5" />
                  ) : (
                    <User className="w-3.5 h-3.5" />
                  )}
                </div>
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === "bot"
                      ? "bg-card border border-border text-foreground"
                      : "bg-brand-lime text-ink-void font-medium"
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.actions.map((action) => (
                        <Link
                          key={action.href + action.label}
                          href={action.href}
                          onClick={() => setIsOpen(false)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-lime/15 hover:bg-brand-lime/25 text-brand-lime border border-brand-lime/30 text-[11px] font-semibold transition-colors"
                        >
                          <span>{action.label}</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Question Chips */}
          <div className="px-3.5 py-2 border-t border-border bg-card flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-border bg-background hover:border-brand-lime/60 hover:text-brand-lime text-muted-foreground transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-border bg-background flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about E4S 2027..."
              className="flex-1 px-3 py-2 rounded-xl border border-border bg-card text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-brand-lime"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-xl bg-brand-gradient text-ink-void flex items-center justify-center hover:opacity-95 disabled:opacity-40 transition-all shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close E4S Assistant" : "Open E4S Assistant"}
        className="h-12 px-4 rounded-full bg-brand-gradient text-ink-void font-bold text-xs shadow-xl hover:opacity-95 transition-all flex items-center gap-2 border border-white/15"
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4" />
            <span>Close Chat</span>
          </>
        ) : (
          <>
            <MessageSquare className="w-4 h-4" />
            <span>Ask E4S Assistant</span>
          </>
        )}
      </button>
    </div>
  );
}
