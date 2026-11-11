"use client";

import React from "react";

export function XRibbonMotif({ className = "" }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full object-cover opacity-20 dark:opacity-25"
      >
        <defs>
          <linearGradient id="bg-ribbon-lime" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9BD13A" stopOpacity="0.4" />
            <stop offset="60%" stopColor="#1FA37A" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#0B1224" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="bg-ribbon-teal" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1FA37A" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#9BD13A" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#040718" stopOpacity="0" />
          </linearGradient>

          <filter id="subtle-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="35" />
          </filter>
        </defs>

        {/* Ambient background glow orbs */}
        <circle cx="850" cy="320" r="320" fill="url(#bg-ribbon-lime)" filter="url(#subtle-blur)" />
        <circle cx="450" cy="550" r="280" fill="url(#bg-ribbon-teal)" filter="url(#subtle-blur)" />

        {/* Dynamic woven ribbon strands */}
        <g strokeWidth="1.5" fill="none">
          {/* Ribbon strand 1 */}
          <path
            d="M-100 120 C 350 200, 700 650, 1150 780 C 1300 820, 1450 750, 1600 650"
            stroke="url(#bg-ribbon-lime)"
            strokeDasharray="8 6"
            className="animate-pulse"
            style={{ animationDuration: "8s" }}
          />

          {/* Ribbon strand 2 */}
          <path
            d="M1550 80 C 1200 240, 800 600, 350 750 C 180 810, 0 760, -100 700"
            stroke="url(#bg-ribbon-teal)"
            strokeDasharray="12 8"
            className="animate-pulse"
            style={{ animationDuration: "11s" }}
          />

          {/* Ribbon strand 3 - Crisp Accent */}
          <path
            d="M200 -50 C 500 250, 750 450, 1250 850"
            stroke="#9BD13A"
            strokeOpacity="0.18"
            strokeWidth="2"
          />

          {/* Ribbon strand 4 - Converging Counter-strands */}
          <path
            d="M1200 -50 C 950 250, 650 480, 150 880"
            stroke="#1FA37A"
            strokeOpacity="0.18"
            strokeWidth="2"
          />
        </g>
      </svg>
    </div>
  );
}
