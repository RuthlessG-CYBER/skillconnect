import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  Code2,
  MessageSquare,
  Palette,
  PenTool,
  Search,
  Shield,
  Sparkles,
  Star,
  Users,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const stats = [
  { value: "500+", label: "Skills listed" },
  { value: "100%", label: "Free to join" },
  { value: "Direct", label: "Client–talent chat" },
];

const features = [
  {
    icon: BadgeCheck,
    title: "Publish your profile",
    body: "Showcase your skills, tools, rates, portfolio and contact links. Publish when you're ready to be discovered.",
  },
  {
    icon: Search,
    title: "Get discovered fast",
    body: "Clients search by skill, tool, category, budget and availability to find the right person for the job.",
  },
  {
    icon: MessageSquare,
    title: "Message directly",
    body: "Start a private conversation from any profile. No middlemen, no noise — just direct connection.",
  },
];

const categories = [
  { icon: Code2, name: "Development", desc: "Web, apps & software" },
  { icon: Palette, name: "Design", desc: "UI, brand & visuals" },
  { icon: PenTool, name: "Writing", desc: "Copy, blogs & content" },
  { icon: Video, name: "Video & Media", desc: "Editing & motion" },
  { icon: Briefcase, name: "Business", desc: "Strategy & support" },
  { icon: Sparkles, name: "And more", desc: "Any skill you have" },
];

const steps = [
  {
    num: "01",
    title: "Create your account",
    body: "Sign up in seconds. It’s free and takes less than a minute.",
  },
  {
    num: "02",
    title: "Build your profile",
    body: "Add your skills, portfolio, rates and availability so clients know what you offer.",
  },
  {
    num: "03",
    title: "Connect & grow",
    body: "Get discovered by people looking for your skills and start conversations directly.",
  },
];

export default function Home() {
  return (
    <div className="space-y-12 py-4 sm:space-y-16 sm:py-8">
      {/* HERO */}
      <section className="grid gap-0 overflow-hidden border border-primary/20 bg-card shadow-[8px_8px_0_0_rgba(35,20,24,0.08)] lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative overflow-hidden bg-[linear-gradient(135deg,oklch(0.28_0.09_20)_0%,oklch(0.4_0.14_20)_45%,oklch(0.52_0.12_35)_100%)] px-6 py-12 text-white sm:px-10 sm:py-16 lg:px-12 lg:py-20">
          <div className="pointer-events-none absolute -top-24 -right-24 size-72 bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 size-56 bg-rose-200/10 blur-3xl" />
          <div className="relative z-10">
            <Badge className="mb-6 border-white/20 bg-white/10 text-white hover:bg-white/10">
              <Sparkles className="mr-1 size-3.5" />
              The talent marketplace, simplified
            </Badge>

            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-rose-100/80">
              SkillConnect platform
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-5xl lg:text-6xl">
              Find talent.
              <span className="mt-2 block text-rose-100/90">Share your skills.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-primary-foreground/90 sm:text-lg">
              A marketplace where students, freelancers and professionals publish their expertise
              — and clients discover the right person for the job.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="bg-[#f6f0e6] text-[#3a1f26] hover:bg-white"
                render={<Link href="/login?mode=register" />}
              >
                Create free account
                <ArrowRight className="size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
                render={<Link href="/discover" />}
              >
                Explore talent
                <ArrowUpRight className="size-4" />
              </Button>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-primary-foreground/85">
              <span className="flex items-center gap-2"><span className="size-1.5 bg-rose-100" />Free to join</span>
              <span className="flex items-center gap-2"><span className="size-1.5 bg-rose-100" />Public profiles</span>
              <span className="flex items-center gap-2"><span className="size-1.5 bg-rose-100" />Direct messaging</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between bg-background/70 p-6 sm:p-8 lg:p-10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Why SkillConnect</p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Built for real talent and real opportunities.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
              Whether you’re hiring or showcasing your craft, SkillConnect makes it simple to find,
              trust, and connect with the right people.
            </p>
          </div>

          <div className="mt-8 grid gap-3">
            {[
              { icon: Users, title: "For clients", body: "Discover skilled people by what they actually do." },
              { icon: Star, title: "For freelancers", body: "Build a public profile and get found for your expertise." },
              { icon: Shield, title: "Simple & direct", body: "No clutter. Just profiles, discovery, and messaging." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-4 border border-border/70 bg-card/80 p-4">
                  <div className="inline-flex size-10 shrink-0 items-center justify-center bg-primary/10 text-primary ring-1 ring-primary/15">
                    <Icon className="size-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">{item.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-border pt-6">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-xl font-extrabold tracking-tight text-primary sm:text-2xl">{s.value}</p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section>
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">How it works</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Everything you need to connect.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A simple flow designed to help talent get seen and clients find the right match.
            </p>
          </div>
          <Link href="/discover" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline underline-offset-4">
            Browse talent <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.title} className="group border-border/70 bg-card/80 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                <CardContent className="p-6">
                  <div className="mb-5 inline-flex size-12 items-center justify-center bg-primary/10 text-primary ring-1 ring-primary/15">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-foreground">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* CATEGORIES + STEPS */}
      <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="border border-border/70 bg-card/80 p-6 backdrop-blur-sm sm:p-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Explore categories</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Skills for every kind of work.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            From developers and designers to writers and creators — SkillConnect is built for diverse talent.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {categories.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.name} className="flex items-center gap-3 border border-border/70 bg-background/60 p-4">
                  <div className="inline-flex size-10 shrink-0 items-center justify-center bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border border-primary/20 bg-[linear-gradient(135deg,oklch(0.28_0.09_20)_0%,oklch(0.4_0.14_20)_45%,oklch(0.52_0.12_35)_100%)] p-6 text-white sm:p-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-rose-100/80">Get started</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Your next opportunity starts here.
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-rose-50/85">
            Create a profile, show what you can do, and make it easy for the right people to find you.
          </p>

          <div className="mt-8 space-y-4">
            {steps.map((step) => (
              <div key={step.num} className="flex gap-4 border border-white/15 bg-white/5 p-4 backdrop-blur-sm">
                <div className="flex size-10 shrink-0 items-center justify-center border border-white/20 bg-white/10 text-sm font-extrabold text-rose-50">
                  {step.num}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{step.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-rose-50/80">{step.body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Button
              size="lg"
              className="bg-[#f6f0e6] text-[#3a1f26] hover:bg-white"
              render={<Link href="/login?mode=register" />}
            >
              Create your profile
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="border border-border/70 bg-card/80 p-6 backdrop-blur-sm sm:p-8 lg:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Ready to start?</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Turn your skills into opportunities.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Join SkillConnect to showcase your talent or find the right person for your next project.
              Simple, direct, and built to help people connect.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" render={<Link href="/login?mode=register" />}>
              Get started free
              <ArrowRight className="size-4" />
            </Button>
            <Button size="lg" variant="outline" render={<Link href="/login" />}>
              Sign in
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
