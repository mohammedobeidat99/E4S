"use client";

import React, { useId } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface E4SMarkProps {
  className?: string;
  variant?: "auto" | "light" | "dark";
}

export interface E4SLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
  clickable?: boolean;
  variant?: "auto" | "light" | "dark";
}

function getToneClasses(variant: "auto" | "light" | "dark") {
  if (variant === "dark") {
    return {
      navyFill: "fill-[#F8FAFC]",
      navyStroke: "stroke-[#F8FAFC]",
      taglineFill: "fill-[#84CC16]",
      dividerStroke: "stroke-white/25",
    };
  }
  if (variant === "light") {
    return {
      navyFill: "fill-[#0A2540]",
      navyStroke: "stroke-[#0A2540]",
      taglineFill: "fill-[#15803D]",
      dividerStroke: "stroke-[#CBD5E1]",
    };
  }
  return {
    navyFill: "fill-[#0A2540] dark:fill-[#F8FAFC]",
    navyStroke: "stroke-[#0A2540] dark:stroke-[#F8FAFC]",
    taglineFill: "fill-[#15803D] dark:fill-[#84CC16]",
    dividerStroke: "stroke-[#CBD5E1] dark:stroke-white/20",
  };
}

/**
 * Shared pure-SVG E4S Monogram geometry:
 * - Navy 'E' with rising Lime Green (#84CC16) arrow
 * - Gradient Forest Green (#15803D) '4'
 * - Navy 'S' with dual-tone green leaf (#15803D / #84CC16)
 */
function E4SMonogramPaths({
  gradId,
  variant = "auto",
}: {
  gradId: string;
  variant?: "auto" | "light" | "dark";
}) {
  const tones = getToneClasses(variant);

  return (
    <>
      <defs>
        <linearGradient id={gradId} x1="20%" y1="100%" x2="80%" y2="0%">
          <stop offset="0%" stopColor="#14532D" />
          <stop offset="55%" stopColor="#15803D" />
          <stop offset="100%" stopColor="#84CC16" />
        </linearGradient>
      </defs>

      {/* Navy 'E' */}
      <path
        d="M6 16H32V23H13.5V32.5H25V39H13.5V49H32V56H6V16Z"
        className={tones.navyFill}
      />

      {/* Rising Lime Green Arrow emerging from 'E' */}
      <path
        d="M15.5 47.5L31.5 18.5L26.5 16L38.5 7.5L37.5 22L34.5 20.2L20.5 47.5H15.5Z"
        fill="#84CC16"
      />

      {/* Gradient Forest Green '4' */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M58.5 14H66V40H72.5V47H66V56H58.5V47H42V40.5L58.5 14ZM58.5 25L49.8 40H58.5V25Z"
        fill={`url(#${gradId})`}
      />

      {/* Navy 'S' (7.5px optical weight matched to E and 4, cap=16, base=56) */}
      <path
        d="M100.5 22.5C97.5 19.2 84.5 18.8 81 23.5C78 27.6 81.2 32.2 90 35C99 37.8 103.5 41.8 101 47.6C98.2 53.6 82.8 53.5 77.5 48.2"
        fill="none"
        className={tones.navyStroke}
        strokeWidth="7.5"
        strokeLinecap="round"
      />

      {/* Dual-Tone Green Leaf crowning 'S' */}
      <g>
        {/* Forest Green upper-left blade */}
        <path
          d="M95.5 17.5C94.6 9.5 101.8 3.4 111.5 4C106 9.1 100.6 13.4 95.5 17.5Z"
          fill="#15803D"
        />
        {/* Lime Green lower-right blade */}
        <path
          d="M95.5 17.5C104.2 18.8 111.4 12.6 111.5 4C106 9.1 100.6 13.4 95.5 17.5Z"
          fill="#84CC16"
        />
        {/* Crisp central midrib */}
        <path
          d="M95.5 17.5L109 6"
          stroke="#FFFFFF"
          strokeOpacity="0.7"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </g>
    </>
  );
}

/**
 * Compact square SVG emblem for sidebars, badges, favicons, and compact headers.
 */
export function E4SMark({
  className = "w-9 h-9",
  variant = "auto",
}: E4SMarkProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `e4s-mark-4-${uid}`;

  return (
    <svg
      viewBox="0 0 118 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ direction: "ltr" }}
      className={cn("shrink-0", className)}
      role="img"
      aria-label="E4S Conference Mark"
    >
      <E4SMonogramPaths gradId={gradId} variant={variant} />
    </svg>
  );
}

/**
 * Full E4S International Conference 2027 Logo in pure SVG:
 * - Navy 'E' with rising lime arrow, gradient forest green '4', navy 'S' with dual-tone leaf
 * - Bold 'CONFERENCE' wordmark
 * - Tagline 'Ideas • Innovation • Impact' (normal upright font style)
 */
export function E4SLogo({
  className = "",
  size = "md",
  showTagline = true,
  clickable = true,
  variant = "auto",
}: E4SLogoProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `e4s-logo-4-${uid}`;
  const tones = getToneClasses(variant);

  const sizeMap = {
    sm: "h-9 w-auto",
    md: "h-11 w-auto",
    lg: "h-14 w-auto",
    xl: "h-[72px] w-auto",
  };

  const viewBox = showTagline ? "0 0 340 64" : "0 0 318 64";

  const svgElement = (
    <svg
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ direction: "ltr" }}
      className={cn(
        "select-none transition-transform duration-200 group-hover:scale-[1.01]",
        sizeMap[size],
        className
      )}
      role="img"
      aria-label={
        showTagline
          ? "E4S Conference — Ideas • Innovation • Impact"
          : "E4S Conference"
      }
    >
      {/* Left: E4S Monogram */}
      <E4SMonogramPaths gradId={gradId} variant={variant} />

      {/* Subtle Royal Blue / Slate Vertical Divider */}
      <line
        x1="124"
        y1="12"
        x2="124"
        y2="54"
        className={tones.dividerStroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Right: Bold CONFERENCE Wordmark */}
      <text
        x="136"
        y={showTagline ? "34" : "40"}
        className={tones.navyFill}
        direction="ltr"
        textAnchor="start"
        unicodeBidi="bidi-override"
        style={{ direction: "ltr", textAnchor: "start" }}
        fontFamily="var(--font-display), 'Plus Jakarta Sans', system-ui, sans-serif"
        fontSize="24"
        fontWeight="800"
        letterSpacing="2.4"
      >
        CONFERENCE
      </text>

      {/* Tagline: Ideas Innovation Impact (No Dots) */}
      {showTagline && (
        <text
          x="137"
          y="53"
          className={tones.taglineFill}
          direction="ltr"
          textAnchor="start"
          unicodeBidi="bidi-override"
          style={{ direction: "ltr", textAnchor: "start" }}
          fontFamily="var(--font-display), 'Plus Jakarta Sans', system-ui, sans-serif"
          fontSize="12"
          fontWeight="600"
          fontStyle="normal"
          letterSpacing="0.8"
        >
          Ideas   Innovation   Impact
        </text>
      )}
    </svg>
  );

  if (clickable) {
    return (
      <Link
        href="/"
        dir="ltr"
        className="inline-flex items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md p-1 -m-1"
        aria-label="E4S Conference Home"
      >
        {svgElement}
      </Link>
    );
  }

  return (
    <div dir="ltr" className="inline-flex items-center group">
      {svgElement}
    </div>
  );
}
