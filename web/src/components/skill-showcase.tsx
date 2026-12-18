"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

const disciplines = [
  ["Product design", "Product designer"],
  ["Web development", "Developer"],
  ["Photography", "Photographer"],
  ["Video editing", "Video editor"],
];

export default function SkillShowcase({ signedIn }: { signedIn: boolean }) {
  const [index, setIndex] = useState(0);
  const [label, query] = disciplines[index];
  return (
    <section aria-label="Explore specialties" className="relative isolate aspect-square overflow-hidden bg-neutral-800 text-white sm:aspect-[5/4] lg:aspect-auto">
      <Image key={index} alt="" fill src={`/creative-${index}.webp`} unoptimized loading="eager"
        className="object-cover object-top grayscale motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-black/85 to-transparent p-6 pt-28 sm:p-10 sm:pt-36 lg:pr-[max(3rem,calc((100vw-1344px)/2))]">
        <div aria-live="polite">
          <p className="mb-2 flex items-center gap-3 font-mono text-xs">
            0{index + 1} <span className="h-px w-10 bg-white/70" /> 0{disciplines.length}
          </p>
          <Link className="inline-flex items-center gap-2 text-xl font-medium tracking-tight hover:underline sm:text-3xl"
            href={(signedIn ? "/discover" : "/login") + "?q=" + encodeURIComponent(query)}>
            {label} <ArrowUpRight size={21} />
          </Link>
        </div>
        <div className="flex shrink-0 gap-2">
          {[-1, 1].map(delta => (
            <button type="button" key={delta} aria-label={delta < 0 ? "Previous specialty" : "Next specialty"}
              onClick={() => setIndex(i => (i + delta + disciplines.length) % disciplines.length)}
              className="grid size-11 place-items-center rounded-full border border-white/70 transition-colors hover:bg-white hover:text-foreground">
              {delta < 0 ? <ArrowLeft size={19} /> : <ArrowRight size={19} />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
