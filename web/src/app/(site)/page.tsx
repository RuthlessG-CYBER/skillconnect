"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CodeXml, PenTool, Video, Search, Megaphone, Feather, Camera } from "lucide-react";
import { useAuth } from "@/lib/auth";
import Brand from "@/components/brand";
import SkillShowcase from "@/components/skill-showcase";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const categories = [
  ["Design", PenTool],
  ["Development", CodeXml],
  ["Video editing", Video],
  ["Marketing", Megaphone],
  ["Writing", Feather],
  ["Photography", Camera],
] as const;

export default function Home() {
  const { token } = useAuth();
  const router = useRouter();
  const [hiring, setHiring] = useState(true);
  const publish = token ? "/edit-profile" : "/login?mode=register&intent=publish";
  const steps = hiring ? [
    ["Search for a skill", "Look for the tools or experience your project needs."],
    ["Build a shortlist", "Compare portfolios, hourly rates and availability. Save the people you’d like to talk to."],
    ["Start a conversation", "Send a message to agree on scope, timing and budget."],
  ] : [
    ["Introduce yourself", "Add your specialty, location and hourly rate to your profile."],
    ["Show your work", "Share projects and list the skills and tools you used."],
    ["Publish your profile", "Set your availability and reply to clients in Messages."],
  ];
  const search = (q: string) => (token ? "/discover" : "/login") + "?q=" + encodeURIComponent(q.trim());
  return (
    <div className="min-h-dvh bg-white">
      <header id="top" className="border-b">
        <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between gap-2 px-4 sm:h-20 sm:px-12">
          <Brand />
          <nav aria-label="Main" className="hidden items-center gap-9 font-medium md:flex [&_a:hover]:underline">
            <Link href="#skills">Browse skills</Link>
            <Link href="#how">How it works</Link>
            <Link href={publish}>Find work</Link>
          </nav>
          <div className="flex items-center gap-3 text-sm font-medium sm:gap-6">
            {!token && <Link className="whitespace-nowrap hover:underline" href="/login">Sign in</Link>}
            <Button nativeButton={false} className="h-10 px-3 sm:h-11 sm:px-5" render={<Link href={token ? "/discover" : "/login?mode=register"} />}>
              {token ? "Workspace" : "Sign up"} <ArrowUpRight className="hidden sm:block" />
            </Button>
          </div>
        </div>
      </header>
      <main>
        <section className="grid lg:min-h-[clamp(540px,44vw,720px)] lg:grid-cols-[52%_48%]">
          <div className="flex flex-col justify-center px-5 py-12 sm:px-12 sm:py-16 lg:pr-[5vw] lg:pl-[max(3rem,calc((100vw-1344px)/2))]">
            <p className="mb-6 flex items-center gap-3 text-xs font-medium tracking-[0.15em] uppercase">
              <span className="h-px w-9 bg-current" /> Freelance marketplace
            </p>
            <h1 className="text-[clamp(2.75rem,11vw,5rem)] leading-[1.02] font-semibold tracking-[-0.065em] lg:text-[clamp(3.5rem,5.95vw,6rem)]">
              Find the right<br /><em className="font-serif font-normal tracking-[-0.055em]">freelancer.</em>
            </h1>
            <p className="mt-5 max-w-[28rem] text-base leading-relaxed text-muted-foreground sm:text-lg">
              Compare portfolios and rates, then message the people you’d like to work with.
            </p>
            <form role="search" className="mt-8 flex max-w-xl items-center gap-3 rounded-lg border border-neutral-400 p-1.5 pl-4 focus-within:ring-2 focus-within:ring-black" onSubmit={e => {
              e.preventDefault();
              router.push(search(String(new FormData(e.currentTarget).get("q") || "")));
            }}>
              <Search className="shrink-0 text-muted-foreground" size={20} />
              <input name="q" aria-label="Search talent" maxLength={150} placeholder="What skill do you need?" className="h-11 min-w-0 flex-1 text-base focus-visible:!outline-none" />
              <Button type="submit" className="h-12 px-4 sm:px-7">Search</Button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
              <span className="text-muted-foreground">Popular</span>
              {["UI design", "React", "Video editor"].map(q => <Link className="py-1 font-medium underline decoration-neutral-400 underline-offset-4 hover:decoration-black" href={search(q)} key={q}>{q}</Link>)}
            </div>
          </div>
          <SkillShowcase signedIn={!!token} />
        </section>
        <section id="skills" className="border-y bg-muted">
          <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-12 sm:py-12">
            <div className="mb-7 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Browse by skill</h2>
              <Link className="flex items-center gap-1 text-sm font-medium hover:underline" href={search("")}>All talent <ArrowUpRight size={17} /></Link>
            </div>
            <div className="grid grid-cols-2 gap-x-5 sm:grid-cols-3 lg:grid-cols-6 lg:gap-0 lg:divide-x lg:divide-neutral-300">
              {categories.map(([title, Icon]) => (
                <Link key={title} href={search(title)} className="group flex items-center gap-2 border-t py-4 font-medium sm:gap-3 lg:justify-center lg:border-0 lg:py-2 lg:first:justify-start lg:last:justify-end xl:text-base">
                  <Icon size={21} strokeWidth={1.6} /><span className="underline-offset-4 group-hover:underline">{title}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section id="how" className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 sm:px-12 lg:grid-cols-[0.85fr_1.15fr] lg:py-24">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
            <div className="mt-7 flex gap-6">
              {["I’m hiring", "I’m freelancing"].map((title, i) => (
                <button key={title} aria-pressed={hiring === (i === 0)} onClick={() => setHiring(i === 0)}
                  className="border-b-2 border-transparent pb-2 font-semibold text-muted-foreground aria-pressed:border-primary aria-pressed:text-primary">{title}</button>
              ))}
            </div>
          </div>
          <div aria-live="polite">
            <ol className="divide-y">
              {steps.map(([title, body], i) => (
                <li key={title} className="flex gap-6 py-6 first:pt-0">
                  <span className="text-lg font-semibold text-primary">0{i + 1}</span>
                  <div><h3 className="text-xl font-semibold tracking-tight">{title}</h3>
                    <p className="mt-2 leading-relaxed text-muted-foreground">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link className="inline-flex items-center gap-2 font-semibold text-primary hover:underline" href={hiring ? search("") : publish}>
              {hiring ? "Explore talent" : "Build your profile"} <ArrowUpRight size={18} />
            </Link>
          </div>
        </section>
      </main>
      <footer className="bg-foreground text-white">
        <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-12">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-[2fr_1fr_1fr]">
            <div className="col-span-2 sm:col-span-1"><Brand inverse /><p className="mt-4 max-w-xs text-white/80">Find freelancers by skill, share your portfolio and start a conversation.</p></div>
            <nav aria-label="Hiring" className="flex flex-col gap-3 text-sm text-white/85">
              <h3 className="font-semibold text-white">For clients</h3>
              <Link href={search("")}>Find talent</Link>
              <Link href="#skills">Browse skills</Link>
              <Link href="/bookmarks">Saved talent</Link>
            </nav>
            <nav aria-label="Freelancing" className="flex flex-col gap-3 text-sm text-white/85">
              <h3 className="font-semibold text-white">For freelancers</h3>
              <Link href={publish}>{token ? "Edit profile" : "Create a profile"}</Link>
              <Link href="/messages">Messages</Link>
              <Link href="#how">How it works</Link>
            </nav>
          </div>
          <div className="mt-10 flex justify-between border-t border-white/20 pt-6 text-sm text-white/75">
            <span>© 2026 SkillConnect</span><a href="#top">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
