import React from "react";

interface SiteLogoProps {
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
}

export function SiteLogo({ size = "md", inverted = false }: SiteLogoProps) {
  const dim = size === "sm" ? 36 : size === "lg" ? 48 : 42;
  const bg = inverted ? "bg-white/15 ring-white/25" : "bg-brand-700 ring-brand-800/10";
  const sunColor = inverted ? "#F5D888" : "#F5D888";
  const rayColor = inverted ? "#FFFFFF" : "#FFFFFF";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl ring-1 ${bg}`}
      style={{ width: dim, height: dim }}
      aria-hidden="true"
    >
      {/* Lambang geometris portal sekolah; penempatan SVG resmi Muhammadiyah dijelaskan di dokumentasi */}
      <svg
        viewBox="0 0 40 40"
        className={size === "sm" ? "h-6 w-6" : size === "lg" ? "h-8 w-8" : "h-7 w-7"}
        fill="none"
      >
        <g stroke={rayColor} strokeWidth="2" strokeLinecap="round">
          <line x1="20" y1="4" x2="20" y2="9" />
          <line x1="20" y1="31" x2="20" y2="36" />
          <line x1="4" y1="20" x2="9" y2="20" />
          <line x1="31" y1="20" x2="36" y2="20" />
          <line x1="8.7" y1="8.7" x2="12.2" y2="12.2" />
          <line x1="27.8" y1="27.8" x2="31.3" y2="31.3" />
          <line x1="31.3" y1="8.7" x2="27.8" y2="12.2" />
          <line x1="12.2" y1="27.8" x2="8.7" y2="31.3" />
        </g>
        <circle cx="20" cy="20" r="8" fill={sunColor} />
        <circle cx="20" cy="20" r="4.5" fill={inverted ? "#063220" : "#0B5D3B"} />
      </svg>
    </span>
  );
}
