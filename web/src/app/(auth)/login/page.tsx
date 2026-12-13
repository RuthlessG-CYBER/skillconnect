"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Shield, Sparkles, UserPlus } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AuthResponse } from "@/lib/types";
import { Button, Field } from "@/components/site-ui";
import ShapeGrid from "@/components/ShapeGrid";

function LoginForm() {
  const params = useSearchParams();
  const { signIn, token } = useAuth();
  const router = useRouter();
  const [register, setRegister] = useState(params.get("mode") === "register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (token) router.replace("/discover");
  }, [token, router]);

  if (token) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api<AuthResponse>("/auth/" + (register ? "register" : "login"), null, "POST", {
        name,
        email,
        password,
      });
      await signIn(data);
      router.replace("/discover");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen w-full">
      <div className="grid min-h-screen overflow-hidden bg-card lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative min-h-[320px] border-b border-border bg-[#3a1f26] lg:min-h-full lg:border-r lg:border-b-0">
          <div className="absolute inset-0">
            <ShapeGrid
              shape="square"
              cellSize={34}
              lineWidth={1.2}
              lineColor="#e7c2c8"
              hoverColor="#fff1f2"
              hoverFillColor="#d8a3ad"
              fillOpacity={0.18}
              speed={0.35}
              direction="diagonal"
              tiltX={0}
              tiltY={0}
              trail={0.6}
              glow={0.5}
              twinkle={0.25}
              fade={0.18}
              opacity={0.95}
              backgroundColor="#3a1f26"
              className="!h-full !w-full"
              style={{ height: "100%", width: "100%" }}
            />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(45,20,28,0.82),rgba(45,20,28,0.2)_45%,rgba(45,20,28,0.45))]" />
          <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-10">
            <div>
              <div className="inline-flex items-center gap-2 border border-white/20 bg-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/90">
                <Sparkles className="size-3.5" />
                SkillConnect
              </div>
              <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.22em] text-rose-100/80">
                {register ? "Join the marketplace" : "Welcome back"}
              </p>
              <h1 className="mt-3 max-w-lg text-4xl font-extrabold leading-[0.95] tracking-tight text-white sm:text-5xl">
                {register ? "Show your skills." : "Find the right talent."}
                <span className="mt-2 block text-rose-100/90">{register ? "Get discovered." : "Build your network."}</span>
              </h1>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-stone-100/85 sm:text-base">
                {register
                  ? "Create a profile, showcase your work, and connect with clients looking for exactly what you do."
                  : "Sign in to discover freelancers, manage your profile, and keep your conversations in one place."}
              </p>
            </div>

            <div className="mt-10 grid max-w-md grid-cols-2 gap-3">
              {[
                ["Public profiles", "Show skills & work"],
                ["Smart discovery", "Search by skill/tool"],
                ["Direct messages", "Connect privately"],
                ["Simple start", "Free to join"],
              ].map(([title, desc]) => (
                <div key={title} className="border border-white/15 bg-black/10 p-4 backdrop-blur-sm">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-rose-50">{title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/75">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center bg-background/75 p-5 sm:p-8 lg:p-10">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                {register ? "Create account" : "Sign in"}
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground">
                {register ? "Get started" : "Welcome back"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {register
                  ? "Create your SkillConnect account to publish a profile or hire talent."
                  : "Enter your details to access your SkillConnect account."}
              </p>
            </div>

            <div className="mb-6 grid grid-cols-2 border border-border bg-muted/30 p-1">
              <button
                type="button"
                onClick={() => { setRegister(false); setError(""); }}
                className={`px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] transition-colors ${
                  !register ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => { setRegister(true); setError(""); }}
                className={`px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] transition-colors ${
                  register ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Create account
              </button>
            </div>

            <form onSubmit={submit} className="space-y-1">
              {register && <Field label="Full name" value={name} onChange={setName} placeholder="Your full name" />}
              <Field label="Email address" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
              <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="Enter your password" />

              {error && (
                <p className="mt-2 border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm font-medium text-destructive">
                  {error}
                </p>
              )}

              <div className="pt-4">
                <Button
                  type="submit"
                  title={busy ? "Please wait…" : register ? "Create account" : "Sign in"}
                  disabled={busy}
                  className="w-full"
                />
              </div>
            </form>

            <div className="mt-6 space-y-4 border-t border-border pt-5">
              <div className="flex items-start gap-3 text-xs text-muted-foreground">
                {register ? <UserPlus className="mt-0.5 size-4 shrink-0 text-primary" /> : <Shield className="mt-0.5 size-4 shrink-0 text-primary" />}
                <p className="leading-relaxed">
                  {register
                    ? "By creating an account, you can publish your freelancer profile and start getting discovered."
                    : "Your account gives you access to messages, saved profiles, and profile management."}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 text-xs">
                <Link href="/" className="font-semibold uppercase tracking-[0.08em] text-muted-foreground hover:text-foreground">
                  Back to home
                </Link>
                <button
                  type="button"
                  onClick={() => { setRegister((v) => !v); setError(""); }}
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline underline-offset-4"
                >
                  {register ? "Already have an account?" : "Need an account?"}
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
