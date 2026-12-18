"use client";

import DotGrid from "@/components/DotGrid";

/**
 * React Bits DotGrid used as a subtle page background texture.
 * https://reactbits.dev/backgrounds/dot-grid
 */
export default function BackgroundTexture() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
      <DotGrid
        dotSize={3}
        gap={32}
        baseColor="#ffffff"
        activeColor="#ffffff"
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
        opacity={0.25}
        className="!h-full !w-full"
        style={{ height: "100%", width: "100%" }}
      />
    </div>
  );
}
