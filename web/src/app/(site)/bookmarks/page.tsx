"use client";
/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { ProfileSummary } from "@/lib/types";
import RequireAuth from "@/components/auth-gate";
import { ProfileCard, ProfileCardSkeleton } from "@/components/site-ui";

function SavedInner() {
  const { token } = useAuth();
  const [rows, setRows] = useState<ProfileSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setRows(await api<ProfileSummary[]>("/bookmarks", token));
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="py-4">
      <div className="mb-6 border border-border bg-card/80 p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Saved</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Saved freelancers</h1>
        <p className="mt-2 text-sm text-muted-foreground">Profiles you bookmarked for later.</p>
      </div>
      {loading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => <ProfileCardSkeleton key={i} />)}
        </div>
      )}
      {!loading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((p) => <ProfileCard key={p.id} p={p} href={`/profiles/${p.id}`} />)}
        </div>
      )}
      {!loading && rows.length === 0 && (
        <div className="border border-dashed border-border bg-card/50 py-16 text-center">
          <p className="text-muted-foreground">Nothing saved yet.</p>
          <Link href="/discover" className="mt-2 inline-block font-semibold text-primary underline-offset-4 hover:underline">
            Discover talent
          </Link>
        </div>
      )}
    </div>
  );
}

export default function BookmarksPage() {
  return (
    <RequireAuth>
      <SavedInner />
    </RequireAuth>
  );
}
