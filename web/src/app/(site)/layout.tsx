import { Suspense } from "react";
import Link from "next/link";
import Nav from "@/components/nav";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <Nav />
      </Suspense>
      <main className="mx-auto w-full max-w-none flex-1 px-4 py-4 sm:px-8">{children}</main>
      <footer className="mt-8 border-t border-white/10 bg-[linear-gradient(135deg,oklch(0.24_0.07_20)_0%,oklch(0.34_0.1_20)_100%)] text-white">
        <div className="mx-auto w-full max-w-none px-4 py-10 sm:px-8">
          <div className="grid gap-10 md:grid-cols-[1.3fr_0.7fr_0.7fr]">
            <div>
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 items-center justify-center bg-white text-sm font-extrabold text-slate-950">S</span>
                <div>
                  <p className="text-xl font-extrabold tracking-tight">SkillConnect</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-rose-50/70">Talent marketplace</p>
                </div>
              </div>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-stone-300/75">
                Find the right talent, showcase your skills, and connect directly — without the noise.
              </p>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-rose-50/70">Platform</p>
              <div className="mt-4 flex flex-col gap-3 text-sm">
                <Link href="/discover" className="text-stone-100/85 hover:text-white">Discover talent</Link>
                <Link href="/login?mode=register" className="text-stone-100/85 hover:text-white">Create account</Link>
                <Link href="/login" className="text-stone-100/85 hover:text-white">Sign in</Link>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-rose-50/70">Account</p>
              <div className="mt-4 flex flex-col gap-3 text-sm">
                <Link href="/edit-profile" className="text-stone-100/85 hover:text-white">Freelancer profile</Link>
                <Link href="/bookmarks" className="text-stone-100/85 hover:text-white">Saved profiles</Link>
                <Link href="/messages" className="text-stone-100/85 hover:text-white">Messages</Link>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-stone-400/70">© 2026 SkillConnect. All rights reserved.</p>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-50/85">Find talent. Share your skills.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
