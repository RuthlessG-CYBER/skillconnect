"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Brand from "@/components/brand";
import BackgroundTexture from "@/components/background-texture";
import { Eye, EyeOff, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AuthResponse } from "@/lib/types";
import { Button, Field } from "@/components/site-ui";


function LoginForm() {
  const params = useSearchParams();
  const query = params.get("q");
  const publishing = params.get("intent") === "publish";
  const destination = publishing ? "/edit-profile" : query ? "/discover?q=" + encodeURIComponent(query) : "/discover";
  const { signIn, token } = useAuth();
  const router = useRouter();
  const [register, setRegister] = useState(params.get("mode") === "register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [visible, setVisible] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [captcha, setCaptcha] = useState<{ id: string; image: string } | null>(null);
  const [code, setCode] = useState("");
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  function refreshCaptcha() {
    setCaptcha(null);
    setCode("");
    setFailed(false);
    setRevision(n => n + 1);
  }

  useEffect(() => {
    if (register || token) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    api<{ id: string; image: string }>("/captcha", null)
      .then(data => {
        if (!active) return;
        setCaptcha(data);
        timer = setTimeout(refreshCaptcha, 175000);
      })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; clearTimeout(timer); };
  }, [register, revision, token]);

  useEffect(() => {
    if (token) router.replace(destination);
  }, [token, router, destination]);

  if (token) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || (!register && (!captcha || code.length !== 6))) return;
    setBusy(true);
    setError("");
    try {
      const data = await api<AuthResponse>("/auth/" + (register ? "register" : "login"), null, "POST", {
        name,
        email,
        password,
        ...(!register && { captchaId: captcha?.id, captchaCode: code }),
      });
      await signIn(data);
      router.replace(destination);
    } catch (err) {
      if (!register) refreshCaptcha();
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-dvh bg-white grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <aside className="relative flex items-center justify-center overflow-hidden bg-primary p-6 text-white sm:p-10 lg:p-16">
        <BackgroundTexture />
        <div className="relative w-full max-w-lg">
          <Brand inverse />
          <p className="mt-6 text-3xl leading-tight font-extrabold tracking-tight lg:mt-16 lg:text-5xl">
            {register ? <>Show your skills.<br />Get discovered.</> : <>Find talent.<br />Share your skills.</>}
          </p>
          <p className="mt-5 hidden max-w-sm text-base leading-relaxed text-white/85 sm:block">Explore portfolios, publish your work and connect directly with clients and freelancers.</p>
        </div>
      </aside>
      <section className="flex flex-col p-6 sm:p-12">
        <div className="mx-auto my-auto w-full max-w-[420px] py-5">
          <h1 className="text-4xl font-bold tracking-tight">{register ? "Create an account" : "Welcome back"}</h1>
          <p className="mt-3 mb-7 text-muted-foreground">
            {publishing ? "Continue to your freelancer profile." : query ? <>Continue to results for “{query}”.</> : register ? "Find talent or share your work on SkillConnect." : "Sign in to your SkillConnect workspace."}
          </p>
          <div className="mb-6 grid grid-cols-2 border-b">
            {["Sign in", "Create account"].map((label, i) => (
              <button key={label} disabled={busy} type="button" aria-pressed={register === (i === 1)}
                className="h-11 border-b-2 border-transparent font-semibold text-muted-foreground aria-pressed:border-primary aria-pressed:text-primary"
                onClick={() => { if (register !== (i === 1)) refreshCaptcha(); setRegister(i === 1); setError(""); setVisible(false); }}>{label}</button>
            ))}
          </div>
            <form onSubmit={submit} className="space-y-1">
              {register && <Field label="Full name" value={name} onChange={setName} placeholder="Your full name" />}
              <Field label="Email address" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
              <label htmlFor="password" className="mb-2 block font-semibold">Password</label>
              <div className="relative">
                <Input id="password" type={visible ? "text" : "password"} value={password} autoComplete={register ? "new-password" : "current-password"}
                  onChange={e => setPassword(e.target.value)} placeholder="Enter your password" className="h-11 pr-12" />
                <button type="button" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}
                  className="absolute inset-y-0 right-0 grid size-11 place-items-center text-muted-foreground">
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {!register && (
                <div className="space-y-2 pt-4">
                  <label htmlFor="captcha" className="block font-semibold">Security code</label>
                  <div className="flex items-center gap-3">
                    <div className="flex h-16 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-md bg-muted">
                      {captcha ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={captcha.image} alt="Six-digit CAPTCHA" width={240} height={64} className="h-full w-full object-contain" />
                      ) : (
                        <span role="status" className="px-2 text-center text-sm text-muted-foreground">
                          {failed ? "Code unavailable. Try refreshing." : "Loading code…"}
                        </span>
                      )}
                    </div>
                    <button type="button" aria-label="Refresh security code" title="Refresh security code"
                      disabled={busy || (!captcha && !failed)} onClick={() => { refreshCaptcha(); setError(""); }}
                      className="grid size-11 shrink-0 place-items-center rounded-md border hover:bg-muted disabled:opacity-50">
                      <RefreshCw size={18} className={!captcha && !failed ? "motion-safe:animate-spin" : ""} />
                    </button>
                  </div>
                  <Input id="captcha" value={code} inputMode="numeric" autoComplete="off" maxLength={6}
                    placeholder="Enter the 6 digits above" className="h-11" disabled={!captcha || busy}
                    onChange={e => setCode(e.target.value.replace(/\D/g, ""))} />
                </div>
              )}

              {error && (
                <p role="alert" className="mt-2 border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm font-medium text-destructive">
                  {error}
                </p>
              )}

              <div className="pt-4">
                <Button
                  type="submit"
                  title={busy ? "Please wait…" : register ? "Create account" : "Sign in"}
                  disabled={busy || (!register && (!captcha || code.length !== 6))}
                  className="w-full"
                />
              </div>
            </form>
        </div>
        <Link href="/" className="text-sm text-muted-foreground">← Back to home</Link>
      </section>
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
