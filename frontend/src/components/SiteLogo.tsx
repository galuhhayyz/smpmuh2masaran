import React from "react";

interface SiteLogoProps {
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
}

export function SiteLogo({ size = "md", inverted = false }: SiteLogoProps) {
  const dim = size === "sm" ? 36 : size === "lg" ? 56 : 44;
  const ring = inverted
    ? "bg-white ring-[#facc15]/60 shadow-sm"
    : "bg-white ring-brand-800/15 shadow-xs";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full p-1 ring-2 ${ring}`}
      style={{ width: dim, height: dim }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo-muhammadiyah.png"
        alt="Logo Muhammadiyah"
        width={dim}
        height={dim}
        className="h-full w-full object-contain"
      />
    </span>
  );
}
