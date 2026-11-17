"use client";

import React, { useId } from "react";
import { cn } from "@/lib/utils";

export interface TrackIconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  /**
   * "brand" uses the official E4S multi-tone palette (#0A2540, #0066CC, #15803D, #84CC16).
   * "mono" inherits currentColor for monochrome button/badge contexts.
   */
  variant?: "brand" | "mono";
}

/**
 * Track 1: Energy — Angular faceted lightning bolt
 */
export function EnergyIcon({
  className = "w-6 h-6",
  variant = "brand",
  ...props
}: TrackIconProps) {
  const isMono = variant === "mono";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden={props["aria-label"] ? undefined : true}
      role={props["aria-label"] ? "img" : undefined}
      {...props}
    >
      {/* Left primary bolt facet */}
      <polygon
        points="18,3 7,17.5 15,17.5 13,29 25,13.5 17,13.5"
        fill={isMono ? "currentColor" : "#84CC16"}
      />
      {/* Crisp right structural bevel for angular precision */}
      <polygon
        points="18,3 17,13.5 25,13.5 13,29 16.2,16.2 11.4,16.2"
        fill={isMono ? "currentColor" : "#15803D"}
        fillOpacity={isMono ? 0.35 : 0.88}
      />
      {/* Sharp vector perimeter */}
      <polygon
        points="18,3 7,17.5 15,17.5 13,29 25,13.5 17,13.5"
        stroke={isMono ? "currentColor" : "#0A2540"}
        className={isMono ? undefined : "dark:stroke-[#F8FAFC]"}
        strokeWidth="1.5"
        strokeLinejoin="miter"
        strokeMiterlimit="4"
      />
    </svg>
  );
}

/**
 * Track 2: Engineering — Precision 8-tooth spur gear
 */
export function EngineeringIcon({
  className = "w-6 h-6",
  variant = "brand",
  ...props
}: TrackIconProps) {
  const isMono = variant === "mono";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden={props["aria-label"] ? undefined : true}
      role={props["aria-label"] ? "img" : undefined}
      {...props}
    >
      {/* Precision 8-tooth gear perimeter */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.1 3.5H17.9L18.6 6.4C19.5 6.7 20.4 7 21.2 7.5L23.7 5.9L26.4 8.6L24.8 11.1C25.3 11.9 25.6 12.8 25.9 13.7L28.8 14.4V18.2L25.9 18.9C25.6 19.8 25.3 20.7 24.8 21.5L26.4 24L23.7 26.7L21.2 25.1C20.4 25.6 19.5 25.9 18.6 26.2L17.9 29.1H14.1L13.4 26.2C12.5 25.9 11.6 25.6 10.8 25.1L8.3 26.7L5.6 24L7.2 21.5C6.7 20.7 6.4 19.8 6.1 18.9L3.2 18.2V14.4L6.1 13.7C6.4 12.8 6.7 11.9 7.2 11.1L5.6 8.6L8.3 5.9L10.8 7.5C11.6 7 12.5 6.7 13.4 6.4L14.1 3.5ZM16 21.2C18.9 21.2 21.2 18.9 21.2 16C21.2 13.1 18.9 10.8 16 10.8C13.1 10.8 10.8 13.1 10.8 16C10.8 18.9 13.1 21.2 16 21.2Z"
        fill={isMono ? "currentColor" : "#0A2540"}
        fillOpacity={isMono ? 0.16 : 0.1}
        stroke={isMono ? "currentColor" : "#0A2540"}
        className={isMono ? undefined : "dark:stroke-[#F8FAFC] dark:fill-[#F8FAFC]/10"}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Inner pitch ring */}
      <circle
        cx="16"
        cy="16"
        r="5.2"
        stroke={isMono ? "currentColor" : "#0066CC"}
        className={isMono ? undefined : "dark:stroke-[#38BDF8]"}
        strokeWidth="1.75"
      />
      {/* Precision keyed center bore */}
      <circle
        cx="16"
        cy="16"
        r="2"
        fill={isMono ? "currentColor" : "#84CC16"}
      />
    </svg>
  );
}

/**
 * Track 3: Environment — Gridded globe with Americas
 */
export function EnvironmentIcon({
  className = "w-6 h-6",
  variant = "brand",
  ...props
}: TrackIconProps) {
  const uid = useId().replace(/:/g, "");
  const clipId = `e4s-globe-clip-${uid}`;
  const isMono = variant === "mono";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden={props["aria-label"] ? undefined : true}
      role={props["aria-label"] ? "img" : undefined}
      {...props}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="16" cy="16" r="12" />
        </clipPath>
      </defs>

      {/* Ocean backdrop */}
      <circle
        cx="16"
        cy="16"
        r="12"
        fill={isMono ? "currentColor" : "#0066CC"}
        fillOpacity={isMono ? 0.08 : 0.12}
      />

      {/* Clipped grid & Americas */}
      <g clipPath={`url(#${clipId})`}>
        {/* Latitude parallels */}
        <path
          d="M4 10.5H28M4 16H28M4 21.5H28"
          stroke={isMono ? "currentColor" : "#0066CC"}
          className={isMono ? undefined : "dark:stroke-[#38BDF8]"}
          strokeOpacity={isMono ? 0.35 : 0.4}
          strokeWidth="1.1"
        />
        {/* Longitude meridians */}
        <ellipse
          cx="16"
          cy="16"
          rx="5.8"
          ry="12"
          stroke={isMono ? "currentColor" : "#0066CC"}
          className={isMono ? undefined : "dark:stroke-[#38BDF8]"}
          strokeOpacity={isMono ? 0.35 : 0.4}
          strokeWidth="1.1"
        />
        <line
          x1="16"
          y1="4"
          x2="16"
          y2="28"
          stroke={isMono ? "currentColor" : "#0066CC"}
          className={isMono ? undefined : "dark:stroke-[#38BDF8]"}
          strokeOpacity={isMono ? 0.35 : 0.4}
          strokeWidth="1.1"
        />

        {/* North America */}
        <path
          d="M7.5 6.5L13.5 5.5L16.5 8L15 11L12.8 12.2L13.6 14.5L11.8 15.6L9.5 14L8 11.2L6.8 9L7.5 6.5Z"
          fill={isMono ? "currentColor" : "#15803D"}
          fillOpacity={isMono ? 0.55 : 0.92}
        />
        {/* Central & South America */}
        <path
          d="M12.6 15.4L14.5 16.5L17.8 18.2L20.5 21L18.8 25.2L16.2 28L14.8 26.8L15.2 22.5L13.6 19L12.6 15.4Z"
          fill={isMono ? "currentColor" : "#84CC16"}
          fillOpacity={isMono ? 0.45 : 0.9}
        />
      </g>

      {/* Outer planetary ring */}
      <circle
        cx="16"
        cy="16"
        r="12"
        stroke={isMono ? "currentColor" : "#0A2540"}
        className={isMono ? undefined : "dark:stroke-[#F8FAFC]"}
        strokeWidth="1.7"
      />
    </svg>
  );
}

/**
 * Track 4: Sustainability — Two-tone venation leaf
 */
export function SustainabilityIcon({
  className = "w-6 h-6",
  variant = "brand",
  ...props
}: TrackIconProps) {
  const isMono = variant === "mono";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden={props["aria-label"] ? undefined : true}
      role={props["aria-label"] ? "img" : undefined}
      {...props}
    >
      {/* Left leaf blade — Forest Green */}
      <path
        d="M8.5 23.5C5.5 17 8.5 7.5 26 5.5C20 12 14.5 17.5 8.5 23.5Z"
        fill={isMono ? "currentColor" : "#15803D"}
        fillOpacity={isMono ? 0.65 : 1}
      />
      {/* Right leaf blade — Lime Green */}
      <path
        d="M8.5 23.5C15.5 26 25 22.5 26 5.5C20 12 14.5 17.5 8.5 23.5Z"
        fill={isMono ? "currentColor" : "#84CC16"}
        fillOpacity={isMono ? 0.35 : 1}
      />
      {/* Outer botanical contour */}
      <path
        d="M8.5 23.5C5.5 17 8.5 7.5 26 5.5C25 22.5 15.5 26 8.5 23.5Z"
        stroke={isMono ? "currentColor" : "#0A2540"}
        className={isMono ? undefined : "dark:stroke-[#F8FAFC]"}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Petiole stem & central midrib */}
      <path
        d="M5.5 26.5L23.5 8"
        stroke={isMono ? "currentColor" : "#0A2540"}
        className={isMono ? undefined : "dark:stroke-[#F8FAFC]"}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Precision lateral venation ribs */}
      <path
        d="M12.5 19.5V14.2M12.5 19.5H17.8M16.5 15.5V11M16.5 15.5H21M20 11.8V8.5M20 11.8H23"
        stroke={isMono ? "currentColor" : "#FFFFFF"}
        strokeOpacity={isMono ? 0.7 : 0.85}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Program 1: International Research Program — Precision optical microscope
 */
export function ResearchIcon({
  className = "w-6 h-6",
  variant = "brand",
  ...props
}: TrackIconProps) {
  const isMono = variant === "mono";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden={props["aria-label"] ? undefined : true}
      role={props["aria-label"] ? "img" : undefined}
      {...props}
    >
      {/* Optical barrel */}
      <path
        d="M14 5L18.5 3.5L21 11.2L16.5 12.7L14 5Z"
        fill={isMono ? "currentColor" : "#0066CC"}
        fillOpacity={isMono ? 0.3 : 0.18}
        stroke={isMono ? "currentColor" : "#0066CC"}
        className={isMono ? undefined : "dark:stroke-[#38BDF8]"}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Objective tip */}
      <path
        d="M17.5 12.4L18.5 15.5M14.8 4.7L14 2.5"
        stroke={isMono ? "currentColor" : "#0A2540"}
        className={isMono ? undefined : "dark:stroke-[#F8FAFC]"}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Curved C-arm */}
      <path
        d="M19.5 8.5C24.2 9.8 26.5 14.5 24.8 19.2C23.5 22.8 20.2 25 16.5 25.5"
        stroke={isMono ? "currentColor" : "#0A2540"}
        className={isMono ? undefined : "dark:stroke-[#F8FAFC]"}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Specimen stage */}
      <path
        d="M8.5 19.5H19.5"
        stroke={isMono ? "currentColor" : "#15803D"}
        className={isMono ? undefined : "dark:stroke-[#84CC16]"}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Specimen focal spark */}
      <circle
        cx="14"
        cy="17.2"
        r="1.6"
        fill={isMono ? "currentColor" : "#84CC16"}
      />
      {/* Base */}
      <path
        d="M6.5 27.5H25.5M11 27.5L13 24H21.5"
        stroke={isMono ? "currentColor" : "#0A2540"}
        className={isMono ? undefined : "dark:stroke-[#F8FAFC]"}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Program 2: Startup Innovation Challenge — Ascending launch rocket
 */
export function StartupIcon({
  className = "w-6 h-6",
  variant = "brand",
  ...props
}: TrackIconProps) {
  const isMono = variant === "mono";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden={props["aria-label"] ? undefined : true}
      role={props["aria-label"] ? "img" : undefined}
      {...props}
    >
      {/* Left & right stabilizer fins */}
      <path
        d="M11 16L6.5 19.5L8 23L12.5 21M16 21L12.5 25.5L9 24L11 19.5"
        fill={isMono ? "currentColor" : "#0066CC"}
        fillOpacity={isMono ? 0.25 : 0.2}
        stroke={isMono ? "currentColor" : "#0066CC"}
        className={isMono ? undefined : "dark:stroke-[#38BDF8]"}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Primary ascending fuselage */}
      <path
        d="M27 5C21.5 5.2 15.8 8 12.2 12.8L10.5 17.8L14.2 21.5L19.2 19.8C24 16.2 26.8 10.5 27 5Z"
        fill={isMono ? "currentColor" : "#0A2540"}
        fillOpacity={isMono ? 0.14 : 0.08}
        stroke={isMono ? "currentColor" : "#0A2540"}
        className={isMono ? undefined : "dark:stroke-[#F8FAFC]"}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Cabin viewport */}
      <circle
        cx="19.2"
        cy="12.8"
        r="2.3"
        fill={isMono ? "currentColor" : "#84CC16"}
        stroke={isMono ? "currentColor" : "#15803D"}
        strokeWidth="1.2"
      />
      {/* Propulsion thrust */}
      <path
        d="M8.5 23.5L5 27M11.5 25.5L9 28M6.5 20.5L4 23"
        stroke={isMono ? "currentColor" : "#84CC16"}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Program 3: Student Innovation Challenge — Academic mortarboard with innovation spark
 */
export function StudentIcon({
  className = "w-6 h-6",
  variant = "brand",
  ...props
}: TrackIconProps) {
  const isMono = variant === "mono";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden={props["aria-label"] ? undefined : true}
      role={props["aria-label"] ? "img" : undefined}
      {...props}
    >
      {/* Mortarboard top plane */}
      <path
        d="M16 5.5L3 11.8L16 18.1L29 11.8L16 5.5Z"
        fill={isMono ? "currentColor" : "#0A2540"}
        fillOpacity={isMono ? 0.15 : 0.1}
        stroke={isMono ? "currentColor" : "#0A2540"}
        className={isMono ? undefined : "dark:stroke-[#F8FAFC]"}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Scholarly crown */}
      <path
        d="M8.5 14.8V21.5C8.5 23.6 11.9 25.5 16 25.5C20.1 25.5 23.5 23.6 23.5 21.5V14.8"
        stroke={isMono ? "currentColor" : "#15803D"}
        className={isMono ? undefined : "dark:stroke-[#4ADE80]"}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Accent collar band */}
      <path
        d="M8.5 19.2C11 20.6 13.4 21.2 16 21.2C18.6 21.2 21 20.6 23.5 19.2"
        stroke={isMono ? "currentColor" : "#0066CC"}
        className={isMono ? undefined : "dark:stroke-[#38BDF8]"}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Tassel cord & Lime node */}
      <path
        d="M27.5 12.6V21"
        stroke={isMono ? "currentColor" : "#84CC16"}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle
        cx="27.5"
        cy="22.5"
        r="1.7"
        fill={isMono ? "currentColor" : "#84CC16"}
      />
    </svg>
  );
}

export const TRACK_ICON_MAP = {
  energy: EnergyIcon,
  engineering: EngineeringIcon,
  environment: EnvironmentIcon,
  sustainability: SustainabilityIcon,
} as const;

export const PROGRAM_ICON_MAP = {
  research: ResearchIcon,
  startup: StartupIcon,
  student: StudentIcon,
} as const;
