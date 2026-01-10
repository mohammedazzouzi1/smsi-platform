"use client"

import React from "react"

type GalaxyBackgroundProps = {
  imageUrl?: string
  className?: string
  brightness?: number // 0..1 scaling
  saturation?: number // 0..2 scaling
}

/**
 * Fixed full-screen background with a purple wave SVG and optional image overlay.
 * Renders behind all content using negative z-index.
 */
export function GalaxyBackground({ imageUrl, className = "", brightness = 0.9, saturation = 1.1 }: GalaxyBackgroundProps) {
  return (
    <div aria-hidden className={`pointer-events-none fixed inset-0 -z-20 ${className}`}>
      {imageUrl ? (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            filter: `saturate(${saturation}) brightness(${brightness})`,
          }}
        />
      ) : null}

      {/* Dark base */}
      <div className="absolute inset-0 bg-[#0b0b12] opacity-90" />
      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.6),transparent_60%)]" />

      {/* Wave SVG */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" role="presentation">
        <defs>
          <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6D28D9" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#A855F7" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#EC4899" stopOpacity="0.9" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="24" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* Back soft wave */}
        <path d="M0,620 C240,520 420,540 720,600 C1020,660 1200,640 1440,560 L1440,900 L0,900 Z" fill="url(#waveGrad)" opacity="0.35" filter="url(#glow)" />
        {/* Main bright wave */}
        <path d="M0,560 C260,480 460,500 720,560 C980,620 1180,600 1440,520" stroke="url(#waveGrad)" strokeWidth="22" fill="none" filter="url(#glow)" />
        {/* Front soft wave */}
        <path d="M0,630 C280,560 480,570 720,620 C960,670 1160,650 1440,590 L1440,900 L0,900 Z" fill="url(#waveGrad)" opacity="0.22" filter="url(#glow)" />
      </svg>

      {/* Subtle star texture */}
      <div className="absolute inset-0 opacity-15 mix-blend-screen">
        <div className="h-full w-full bg-[radial-gradient(white_1px,transparent_1px)] [background-size:3px_3px]" />
      </div>
    </div>
  )
}
