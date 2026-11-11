"use client";

import React from "react";
import Link from "next/link";

interface XmergLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
  clickable?: boolean;
  variant?: "auto" | "dark" | "light";
}

export function XmergMark({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Xmerg Mark"
    >
      <defs>
        <linearGradient id="xmerg-grad-1" x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#A8E043" />
          <stop offset="50%" stopColor="#9BD13A" />
          <stop offset="100%" stopColor="#1FA37A" />
        </linearGradient>
        <linearGradient id="xmerg-grad-2" x1="90%" y1="10%" x2="10%" y2="90%">
          <stop offset="0%" stopColor="#8AC62F" />
          <stop offset="60%" stopColor="#1FA37A" />
          <stop offset="100%" stopColor="#147D5C" />
        </linearGradient>
        <linearGradient id="xmerg-grad-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#BAF24D" />
          <stop offset="100%" stopColor="#1EB080" />
        </linearGradient>
      </defs>

      {/* Primary interwoven ribbon strands forming the dynamic 'X' */}
      {/* Top-Left to Bottom-Right sweeping ribbon */}
      <path
        d="M18 16 C 30 18, 44 32, 54 48 C 62 60, 72 78, 86 84 C 80 86, 68 82, 58 70 C 48 58, 38 40, 24 24 Z"
        fill="url(#xmerg-grad-1)"
      />

      {/* Top-Right to Bottom-Left sweeping ribbon (interlacing through the center) */}
      <path
        d="M82 16 C 70 18, 56 32, 46 48 C 38 60, 28 78, 14 84 C 20 86, 32 82, 42 70 C 52 58, 62 40, 76 24 Z"
        fill="url(#xmerg-grad-2)"
        opacity="0.95"
      />

      {/* Center convergence fold highlighting emergence */}
      <path
        d="M45 44 C 48 40, 52 40, 55 44 C 57 47, 57 53, 55 56 C 52 60, 48 60, 45 56 C 43 53, 43 47, 45 44 Z"
        fill="url(#xmerg-grad-accent)"
        opacity="0.8"
      />

      {/* Kinetic light-tail accents */}
      <circle cx="18" cy="16" r="3.5" fill="#BAF24D" />
      <circle cx="82" cy="16" r="3.5" fill="#9BD13A" />
      <circle cx="14" cy="84" r="3.5" fill="#1FA37A" />
      <circle cx="86" cy="84" r="3.5" fill="#168260" />
    </svg>
  );
}

export function XmergLogo({
  className = "",
  size = "md",
  showTagline = true,
  clickable = true,
  variant = "auto",
}: XmergLogoProps) {
  const sizeMap = {
    sm: { mark: "w-7 h-7", wordmark: "text-lg", tagline: "text-[8px] tracking-[0.22em]", gap: "gap-2" },
    md: { mark: "w-9 h-9", wordmark: "text-2xl", tagline: "text-[9.5px] tracking-[0.24em]", gap: "gap-2.5" },
    lg: { mark: "w-12 h-12", wordmark: "text-3xl", tagline: "text-[11px] tracking-[0.25em]", gap: "gap-3" },
    xl: { mark: "w-16 h-16", wordmark: "text-4xl", tagline: "text-xs tracking-[0.28em]", gap: "gap-4" },
  };

  const currentSize = sizeMap[size];

  const content = (
    <div className={`flex flex-col select-none group ${className}`}>
      <div className={`flex items-center ${currentSize.gap}`}>
        {/* Dynamic X-Ribbon Mark */}
        <div className="shrink-0 transition-transform duration-300 group-hover:scale-105">
          <XmergMark className={currentSize.mark} />
        </div>

        {/* Wordmark MERG (along with the X mark, spelling XMERG) */}
        <div className="flex items-baseline">
          <span className={`font-display font-black tracking-tight leading-none text-foreground ${currentSize.wordmark}`}>
            MERG
          </span>
          <span className="ms-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-brand-lime/10 text-brand-lime border border-brand-lime/25 leading-none">
            1st ED
          </span>
        </div>
      </div>

      {showTagline && (
        <span
          className={`font-display font-bold uppercase text-brand-lime ${currentSize.tagline} mt-1 opacity-90 transition-opacity group-hover:opacity-100`}
        >
          INNOVATIONS START HERE
        </span>
      )}
    </div>
  );

  if (clickable) {
    return (
      <Link href="/" className="inline-block focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime rounded-md p-1 -m-1">
        {content}
      </Link>
    );
  }

  return content;
}
