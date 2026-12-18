"use client";
/* eslint-disable react-hooks/set-state-in-effect -- load the first page and saved profiles on mount */

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LoaderCircle, SearchX } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Metadata, ProfileSummary } from "@/lib/types";
import RequireAuth from "@/components/auth-gate";
import { PageTitle, ProfileRow, ProfileRowSkeleton } from "@/components/site-ui";
import { Button } from "@/components/ui/button";
import TalentFilters, { defaults, type Filters } from "@/components/talent-filters";

function DiscoverInner() {
  const { token } = useAuth();
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>({ ...defaults, q: params.get("q") ?? "" });
  const [meta, setMeta] = useState<Metadata>();
  const [metaError, setMetaError] = useState(false);
  const [rows, setRows] = useState<ProfileSummary[]>([]);
  const [saved, setSaved] = useState<string[] | null>(null);
  const [savedError, setSavedError] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState<number>();
  const [failedPage, setFailedPage] = useState<number>();
  const [busy, setBusy] = useState(true);
  const results = useRef<HTMLElement>(null);
  const request = useRef<AbortController | null>(null);

  const load = useCallback(async (n: number) => {
    if (!token) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setFailedPage(undefined);
    const parameters = new URLSearchParams({ q: filters.q, page: String(n) });
    for (const [key, value] of Object.entries(filters)) {
      if (value) parameters.set(key, value);
    }
    try {
      const data = await api<{ items: ProfileSummary[]; total: number }>(
        "/profiles?" + parameters, token, "GET", undefined, controller.signal,
      );
      if (controller.signal.aborted) return;
      if (n === 1 && results.current) results.current.scrollTop = 0;
      setRows(old => n === 1 ? data.items : [...old, ...data.items]);
      setPage(n);
      setTotal(data.total);
    } catch {
      if (!controller.signal.aborted) setFailedPage(n);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }, [token, filters]);

  useEffect(() => {
    load(1);
    return () => request.current?.abort();
  }, [load]);

  const loadSaved = useCallback(async () => {
    if (!token) return;
    setSavedError(false);
    try {
      const profiles = await api<ProfileSummary[]>("/bookmarks", token);
      setSaved(profiles.map(profile => profile.id));
    } catch {
      setSavedError(true);
    }
  }, [token]);

  const loadMeta = useCallback(async () => {
    if (!token) return;
    setMetaError(false);
    try {
      setMeta(await api<Metadata>("/metadata", token));
    } catch {
      setMetaError(true);
    }
  }, [token]);

  useEffect(() => { loadSaved(); loadMeta(); }, [loadSaved, loadMeta]);

  return (
    <div className="flex h-full min-w-0 flex-col bg-white">
      <div className="grid max-h-[60%] shrink-0 grid-cols-[1fr_auto] items-center gap-3 overflow-y-auto border-b bg-muted px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 [&_h1]:text-xl sm:[&_h1]:text-[26px] [&_h1]:font-semibold">
          <PageTitle>Discover talent</PageTitle>
          <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
            {busy && <LoaderCircle size={16} className="motion-safe:animate-spin" />}
            {total !== undefined && !failedPage && <span><strong className="font-semibold text-foreground">{total.toLocaleString("en-IN")}</strong> {total === 1 ? "profile" : "profiles"}</span>}
          </div>
        </div>

        <TalentFilters meta={meta} value={filters} onChange={setFilters} metaError={metaError} retry={loadMeta} />
      </div>
      <section ref={results} aria-label="Talent results" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 lg:px-8">
        {savedError && <p role="alert" className="my-4">Saved status unavailable. <button onClick={loadSaved} className="font-semibold underline">Retry</button></p>}
        {failedPage && <p role="alert" className="my-4">Couldn’t load profiles. <button className="font-semibold underline" onClick={() => load(failedPage)}>Try again</button></p>}
        <div aria-busy={busy} className="divide-y">
          {busy && !rows.length ? [1, 2, 3].map(i => <ProfileRowSkeleton key={i} />) : rows.map(p => (
            <ProfileRow key={p.id} p={p} href={`/profiles/${p.id}`} saved={saved?.includes(p.id)}
              onSaved={value => setSaved(ids => value ? [...(ids ?? []), p.id] : (ids ?? []).filter(id => id !== p.id))} />
          ))}
        </div>
        {total !== undefined && rows.length < total && !failedPage && (
          <div className="my-6 flex justify-center">
            <Button variant="outline" className="h-11 px-6" onClick={() => load(page + 1)} disabled={busy}>{busy ? "Loading…" : "Load more"}</Button>
          </div>
        )}
        {!failedPage && !busy && !rows.length && (
          <div className="py-16 text-center">
            <SearchX className="mx-auto mb-4 text-muted-foreground" size={32} />
            <h2 className="text-lg font-semibold">No profiles found for these filters.</h2>
            <button className="mt-3 font-medium underline underline-offset-4" onClick={() => setFilters(defaults)}>Clear search and filters</button>
          </div>
        )}
      </section>
    </div>
  );
}

export default function DiscoverPage() {
  return <RequireAuth><DiscoverInner /></RequireAuth>;
}
