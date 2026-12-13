"use client";
/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, Search, X } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Metadata, ProfileSummary } from "@/lib/types";
import RequireAuth from "@/components/auth-gate";
import { Button, Chips, Field, PageTitle, ProfileCard, ProfileCardSkeleton } from "@/components/site-ui";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter, SheetClose } from "@/components/ui/sheet";
import { Button as ShadcnButton } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function FilterContent({
  meta, cat, setCat, tool, setTool, skill, setSkill, max, setMax, available, setAvailable, clearAll,
}: {
  meta: Metadata;
  cat: string; setCat: (v: string) => void;
  tool: string; setTool: (v: string) => void;
  skill: string; setSkill: (v: string) => void;
  max: string; setMax: (v: string) => void;
  available: boolean; setAvailable: (v: boolean) => void;
  clearAll: () => void;
}) {
  const activeCount = [cat, tool, skill, max, available ? "1" : ""].filter(Boolean).length;
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{activeCount} active filter{activeCount === 1 ? "" : "s"}</p>
        {activeCount > 0 && (
          <button onClick={clearAll} className="text-xs font-bold uppercase tracking-[0.08em] text-primary hover:underline">
            Clear all
          </button>
        )}
      </div>
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Category</p>
        <Chips items={meta.categories} selected={[cat]} onSelect={(id) => setCat(cat === id ? "" : id)} />
      </div>
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Software / technology</p>
        <Chips items={meta.tools} selected={[tool]} onSelect={(id) => setTool(tool === id ? "" : id)} />
      </div>
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Skill</p>
        <Chips items={meta.skills} selected={[skill]} onSelect={(id) => setSkill(skill === id ? "" : id)} />
      </div>
      <div className="max-w-xs">
        <Field label="Maximum hourly rate (INR)" value={max} onChange={setMax} type="number" placeholder="e.g. 1500" />
      </div>
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Availability</p>
        <Chips
          items={["Available only"]}
          selected={available ? ["Available only"] : []}
          onSelect={() => setAvailable(!available)}
        />
      </div>
    </div>
  );
}

function DiscoverInner() {
  const { token } = useAuth();
  const [meta, setMeta] = useState<Metadata>({ categories: [], skills: [], tools: [] });
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [tool, setTool] = useState("");
  const [skill, setSkill] = useState("");
  const [max, setMax] = useState("");
  const [available, setAvailable] = useState(false);
  const [rows, setRows] = useState<ProfileSummary[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [initial, setInitial] = useState(true);

  const activeCount = [cat, tool, skill, max, available ? "1" : ""].filter(Boolean).length;

  const load = useCallback(
    async (n = 1) => {
      if (!token) return;
      setBusy(true);
      try {
        const params = new URLSearchParams({ q, page: String(n) });
        if (cat) params.set("category", cat);
        if (tool) params.set("tool", tool);
        if (skill) params.set("skill", skill);
        if (max) params.set("maxRate", max);
        if (available) params.set("availability", "AVAILABLE");
        const d = await api<{ items: ProfileSummary[]; total: number }>("/profiles?" + params, token);
        setRows((old) => (n === 1 ? d.items : [...old, ...d.items]));
        setPage(n);
        setTotal(d.total);
      } catch (e) {
        console.error(e);
      } finally {
        setBusy(false);
        setInitial(false);
      }
    },
    [token, q, cat, tool, skill, max, available],
  );

  useEffect(() => {
    if (!token) return;
    api<Metadata>("/metadata", token).then(setMeta).catch(() => {});
  }, [token]);

  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initial load only
  }, []);

  const clearAll = () => { setCat(""); setTool(""); setSkill(""); setMax(""); setAvailable(false); };
  const filterProps = { meta, cat, setCat, tool, setTool, skill, setSkill, max, setMax, available, setAvailable, clearAll };

  const suggestions = ["Video editor", "React", "Figma", "UI design", "Python"];

  return (
    <div className="py-2">
      <div className="mb-6 flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Marketplace</p>
          <PageTitle>Discover talent</PageTitle>
          <p className="-mt-2 text-sm text-muted-foreground">Find the right person for your next project.</p>
        </div>
        <div className="border border-border bg-card/80 px-4 py-3 shadow-[4px_4px_0_0_rgba(23,43,54,0.06)]">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Results</p>
          {busy && initial ? <Skeleton className="mt-1 h-7 w-16 rounded-none" /> : <p className="text-2xl font-extrabold text-foreground">{total}</p>}
        </div>
      </div>

      <div className="border border-border bg-card/90 shadow-[4px_4px_0_0_rgba(23,43,54,0.06)]">
        <div className="border-b border-border px-4 py-3 sm:px-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-foreground">Search the marketplace</p>
          <p className="mt-1 text-xs text-muted-foreground">Search by name, skill, software, or role.</p>
        </div>

        <div className="p-4 sm:p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              load(1);
            }}
            className="flex flex-col gap-3 lg:flex-row lg:items-stretch"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder='Try "Video editor", "React", or "Figma"' 
                className="h-12 w-full border border-border bg-background/80 pl-11 pr-11 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center border border-transparent text-muted-foreground hover:border-border hover:bg-accent hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <Sheet>
                <SheetTrigger
                  render={<ShadcnButton type="button" variant="outline" className="h-12 gap-2 rounded-none border-border px-4 uppercase text-[11px] tracking-[0.08em] font-bold" />}
                >
                  <SlidersHorizontal className="size-4" />
                  Filters
                  {activeCount > 0 && (
                    <span className="inline-flex size-5 items-center justify-center bg-primary text-[10px] font-bold text-primary-foreground">
                      {activeCount}
                    </span>
                  )}
                </SheetTrigger>
                <SheetContent side="right" className="overflow-y-auto rounded-none sm:max-w-md">
                  <SheetHeader>
                    <SheetTitle className="uppercase tracking-[0.08em]">Filters</SheetTitle>
                  </SheetHeader>
                  <div className="px-4 pb-4">
                    <FilterContent {...filterProps} />
                  </div>
                  <SheetFooter>
                    <SheetClose render={<ShadcnButton className="w-full rounded-none uppercase text-[11px] tracking-[0.08em] font-bold" onClick={() => load(1)} />}>
                      <Search className="size-4" />
                      Show results
                    </SheetClose>
                  </SheetFooter>
                </SheetContent>
              </Sheet>

              <Button title={busy ? "Searching…" : "Search"} onClick={() => load(1)} disabled={busy} className="h-12 px-6" />
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Popular:</span>
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setQ(s);
                }}
                className={`border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  q.toLowerCase() === s.toLowerCase()
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background/70 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeCount > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Active:</span>
          {cat && <Badge variant="secondary" className="gap-1 rounded-none border border-border">{meta.categories.find(c=>c.id===cat)?.name || "Category"}<button onClick={()=>{setCat("");}} aria-label="Remove"><X className="size-3"/></button></Badge>}
          {tool && <Badge variant="secondary" className="gap-1 rounded-none border border-border">{meta.tools.find(c=>c.id===tool)?.name || "Tool"}<button onClick={()=>setTool("")} aria-label="Remove"><X className="size-3"/></button></Badge>}
          {skill && <Badge variant="secondary" className="gap-1 rounded-none border border-border">{meta.skills.find(c=>c.id===skill)?.name || "Skill"}<button onClick={()=>setSkill("")} aria-label="Remove"><X className="size-3"/></button></Badge>}
          {max && <Badge variant="secondary" className="gap-1 rounded-none border border-border">Max ₹{max}<button onClick={()=>setMax("")} aria-label="Remove"><X className="size-3"/></button></Badge>}
          {available && <Badge variant="secondary" className="gap-1 rounded-none border border-border">Available<button onClick={()=>setAvailable(false)} aria-label="Remove"><X className="size-3"/></button></Badge>}
        </div>
      )}

      <div className="mt-6">
        {busy && rows.length === 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => <ProfileCardSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((p) => <ProfileCard key={p.id} p={p} href={`/profiles/${p.id}`} />)}
          </div>
        )}
      </div>

      {rows.length < total && (
        <div className="my-6 flex justify-center">
          <Button secondary title={busy ? "Loading…" : "Load more"} onClick={() => load(page + 1)} disabled={busy} />
        </div>
      )}
      {rows.length === 0 && !busy && (
        <div className="border border-dashed border-border bg-card/50 py-16 text-center">
          <p className="font-medium text-foreground">No profiles found for these filters.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Try different filters, or{" "}
            <Link href="/edit-profile" className="font-semibold text-primary underline-offset-4 hover:underline">
              publish your own profile
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <RequireAuth>
      <DiscoverInner />
    </RequireAuth>
  );
}
