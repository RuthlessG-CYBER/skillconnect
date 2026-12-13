"use client";

import DotGrid from "@/components/DotGrid";

/**
 * React Bits DotGrid used as a subtle page background texture.
 * https://reactbits.dev/backgrounds/dot-grid
 */
export default function BackgroundTexture() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,oklch(0.92_0.04_185/0.7),transparent_70%)]" />
      <DotGrid
        dotSize={4}
        gap={32}
        baseColor="#b7d6d3"
        activeColor="#0f766e"
        proximity={120}
        strength={0.8}
        bounce={0.45}
        tension={0.35}
        returnDuration={0.9}
        shockRadius={220}
        shockStrength={3}
        swell={0.5}
        stretch={0.35}
        glow={0.3}
        shape="square"
        fade={0.1}
        opacity={0.5}
        className="!h-full !w-full"
        style={{ height: "100%", width: "100%" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,oklch(0.985_0.004_180/0.35)_40%,oklch(0.985_0.004_180/0.75)_100%)]" />
    </div>
  );
}
