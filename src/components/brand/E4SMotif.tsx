"use client";

import React, { useId } from "react";
import { cn } from "@/lib/utils";

export interface E4SMotifProps {
  className?: string;
}

/**
 * Geometric E4S background motif built from the signature rising arrow vectors
 * and subtle botanical leaf contours. Static, GPU-light pure SVG for light-first
 * clarity without heavy blur filters.
 */
export function E4SMotif({ className = "" }: E4SMotifProps) {
  const uid = useId().replace(/:/g, "");
  const arrowGradId = `e4s-motif-arrow-${uid}`;
  const leafGradId = `e4s-motif-leaf-${uid}`;
  const washBlueId = `e4s-motif-wash-blue-${uid}`;
  const washGreenId = `e4s-motif-wash-green-${uid}`;

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full opacity-90 dark:opacity-70"
      >
        <defs>
          <linearGradient id={arrowGradId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0066CC" stopOpacity="0" />
            <stop offset="45%" stopColor="#0066CC" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#84CC16" stopOpacity="0.28" />
          </linearGradient>

          <linearGradient id={leafGradId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#15803D" stopOpacity="0.18" />
            <stop offset="60%" stopColor="#84CC16" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#84CC16" stopOpacity="0" />
          </linearGradient>

          <radialGradient id={washBlueId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0066CC" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0066CC" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={washGreenId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#84CC16" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#15803D" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft, filter-free radial atmospheric washes */}
        <circle cx="1140" cy="210" r="340" fill={`url(#${washBlueId})`} />
        <circle cx="280" cy="690" r="320" fill={`url(#${washGreenId})`} />

        {/* Rising Arrow Geometric Vectors (Bottom-Left to Top-Right momentum) */}
        <g>
          {/* Parallel trajectory rails */}
          <path
            d="M-60 790L540 190"
            stroke={`url(#${arrowGradId})`}
            strokeWidth="1.5"
          />
          <path
            d="M40 860L680 220"
            stroke={`url(#${arrowGradId})`}
            strokeWidth="1.25"
            strokeDasharray="6 8"
          />
          <path
            d="M840 880L1380 340"
            stroke={`url(#${arrowGradId})`}
            strokeWidth="1.5"
          />

          {/* Crisp architectural chevron arrowheads */}
          <path
            d="M492 190H540V238"
            stroke="#84CC16"
            strokeOpacity="0.32"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M642 220H680V258"
            stroke="#0066CC"
            strokeOpacity="0.2"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M1334 340H1380V386"
            stroke="#84CC16"
            strokeOpacity="0.28"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Subtle Nested Leaf Contours (Organic Sustainability Geometry) */}
        <g>
          {/* Outer leaf contour */}
          <path
            d="M1020 820C980 610 1110 380 1390 280C1340 530 1200 720 1020 820Z"
            stroke={`url(#${leafGradId})`}
            strokeWidth="1.5"
          />
          {/* Inner concentric leaf contour */}
          <path
            d="M1065 775C1038 615 1138 438 1352 355C1310 550 1202 695 1065 775Z"
            stroke="#15803D"
            strokeOpacity="0.1"
            strokeWidth="1.25"
          />
          {/* Central leaf midrib */}
          <path
            d="M1020 820L1365 315"
            stroke="#15803D"
            strokeOpacity="0.11"
            strokeWidth="1.25"
            strokeDasharray="4 6"
          />

          {/* Upper-left subtle leaf arc */}
          <path
            d="M-40 420C40 240 210 130 430 110C340 270 170 385 -40 420Z"
            stroke="#15803D"
            strokeOpacity="0.09"
            strokeWidth="1.25"
          />
        </g>

        {/* Subtle Navy Precision Coordinate Crosshairs */}
        <g className="stroke-[#0A2540]/10 dark:stroke-[#F8FAFC]/10" strokeWidth="1.2">
          <path d="M220 180H236M228 172V188" />
          <path d="M1220 620H1236M1228 612V628" />
          <path d="M712 442H728M720 434V450" />
        </g>
      </svg>
    </div>
  );
}
