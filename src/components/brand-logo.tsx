"use client";

import { useId } from "react";

import { cn } from "@/lib/utils";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
}

export function BrandLogoMark({ className, size = 40 }: BrandLogoMarkProps) {
  const rawId = useId();
  const gradientId = `pab-logo-${rawId.replace(/:/g, "")}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="32"
          y1="2"
          x2="32"
          y2="62"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="55%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${gradientId})`} />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="14.25"
        stroke="#FFFFFF"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      <path
        d="M32 10 L50 16.5 V30 C50 41.2 42.3 49.6 32 54 C21.7 49.6 14 41.2 14 30 V16.5 Z"
        fill="#FFFFFF"
      />
      <path
        d="M32 19 C27.3 19 23.5 22.8 23.5 27.5 C23.5 33.4 30.2 41.2 31.4 42.6 C31.7 43 32.3 43 32.6 42.6 C33.8 41.2 40.5 33.4 40.5 27.5 C40.5 22.8 36.7 19 32 19 Z"
        fill="#1D4ED8"
      />
      <circle cx="32" cy="27.5" r="4.1" fill="#FFFFFF" />
      <circle cx="32" cy="27.5" r="2.5" fill="#16A34A" />
    </svg>
  );
}

interface BrandLogoProps {
  showSubtitle?: boolean;
  className?: string;
}

export function BrandLogo({ showSubtitle = true, className }: BrandLogoProps) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <BrandLogoMark className="h-10 w-10" />
      <span className="flex flex-col leading-tight">
        <span className="text-[17px] font-bold tracking-tight text-ink">
          Peta Aman Bandung
        </span>
        {showSubtitle && (
          <span className="text-[13px] text-ink-muted">
            Informasi kewaspadaan warga · 2026
          </span>
        )}
      </span>
    </span>
  );
}
