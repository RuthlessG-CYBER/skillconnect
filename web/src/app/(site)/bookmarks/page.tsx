"use client";
/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Bookmark, SearchX } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Metadata, ProfileSummary } from "@/lib/types";
import RequireAuth from "@/components/auth-gate";
import { PageTitle, ProfileRow, ProfileRowSkeleton } from "@/components/site-ui";
import TalentFilters, { defaults, type Filters } from "@/components/talent-filters";

function unique(items: { id: string; name: string }[]) {
  return [...new Map(items.map(item => [item.id, item])).values()]
    .sort((a, b) => a.name.localeCompare(b.name));
}

function SavedInner() {
  const { token } = useAuth();
  const [rows, setRows] = useState<ProfileSummary[]>([]);
  const [filters, setFilters] = useState<Filters>(defaults);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const results = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setStatus("loading");
    api<ProfileSummary[]>("/bookmarks", token, "GET", undefined, controller.signal)
      .then(data => {
        if (controller.signal.aborted) return;
        setRows(data);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [token, attempt]);

  const meta = useMemo<Metadata>(() => ({
    categories: unique(rows.flatMap(p => p.categories.map(x => x.category))),
    skills: unique(rows.flatMap(p => p.skills.map(x => x.skill))),
    tools: unique(rows.flatMap(p => p.tools.map(x => x.tool))),
  }), [rows]);

  const terms = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = rows.filter(p => {
    if (filters.availability && p.availability !== filters.availability) return false;
    if (filters.maxRate && (p.hourlyRate === null || p.hourlyRate > Number(filters.maxRate))) return false;
    if (filters.category && !p.categories.some(x => x.categoryId === filters.category)) return false;
    if (filters.skill && !p.skills.some(x => x.skillId === filters.skill)) return false;
    if (filters.tool && !p.tools.some(x => x.toolId === filters.tool)) return false;
    if (!terms.length) return true;
    const text = [p.user.name, p.title, p.city, p.country, p.bio, ...p.categories.map(x => x.category.name),
      ...p.skills.map(x => x.skill.name), ...p.tools.map(x => x.tool.name)].join(" ").toLowerCase();
    return terms.every(term => text.includes(term));
  });

  function apply(next: Filters) {
    setFilters(next);
    if (results.current) results.current.scrollTop = 0;
  }

  return (
    <div className="flex h-full min-w-0 flex-col bg-white">
      <div className="grid max-h-[60%] shrink-0 grid-cols-[1fr_auto] items-center gap-3 overflow-y-auto border-b bg-muted px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 [&_h1]:text-xl sm:[&_h1]:text-[26px] [&_h1]:font-semibold">
          <PageTitle>Saved freelancers</PageTitle>
          {status === "ready" && (
            <span role="status" className="text-sm text-muted-foreground">
              <strong className="font-semibold text-foreground">{matches.length}</strong>
              {matches.length !== rows.length && ` of ${rows.length}`} {rows.length === 1 ? "profile" : "profiles"}
            </span>
          )}
        </div>
        {status === "ready" && rows.length > 0 && (
          <TalentFilters meta={meta} value={filters} onChange={apply} showSuggestions={false} />
        )}
      </div>
      <section ref={results} aria-label="Saved profiles" aria-busy={status === "loading"}
        className="min-h-0 flex-1 divide-y overflow-y-auto overscroll-contain px-4 sm:px-6 lg:px-8">
        {status === "loading" && [1, 2, 3, 4].map(i => <ProfileRowSkeleton key={i} />)}
        {status === "error" && (
          <p role="alert" className="py-12 text-center">
            Couldn’t load saved freelancers. <button className="font-semibold underline" onClick={() => setAttempt(n => n + 1)}>Retry</button>
          </p>
        )}
        {status === "ready" && matches.map(p => (
          <ProfileRow key={p.id} p={p} href={`/profiles/${p.id}`} saved
            onSaved={() => setRows(old => old.filter(row => row.id !== p.id))} />
        ))}
        {status === "ready" && !matches.length && (
          <div className="flex min-h-full flex-col items-center justify-center py-10 text-center">
            {rows.length ? (
              <>
                <SearchX className="mb-4 text-muted-foreground" size={32} />
                <h2 className="text-lg font-semibold">No saved freelancers match your filters</h2>
                <button className="mt-3 font-medium underline underline-offset-4" onClick={() => apply(defaults)}>Clear search and filters</button>
              </>
            ) : (
              <>
                <Bookmark className="mb-4" size={32} />
                <h2 className="text-xl font-semibold">No saved freelancers yet</h2>
                <p className="my-3 max-w-sm text-sm text-muted-foreground">Select the bookmark on a profile to save it here.</p>
                <Link href="/discover" className="mt-2 inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground">
                  Discover talent <ArrowUpRight size={16} />
                </Link>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default function BookmarksPage() {
  return <RequireAuth><SavedInner /></RequireAuth>;
}
