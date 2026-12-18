"use client";
/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Report } from "@/lib/types";
import RequireAuth from "@/components/auth-gate";
import { Button } from "@/components/site-ui";
import { Skeleton } from "@/components/ui/skeleton";

const STATUSES = ["PENDING", "RESOLVED", "REJECTED"];

function AdminInner() {
  const { token } = useAuth();
  const [rows, setRows] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setRows(await api<Report[]>("/admin/reports", token));
      setForbidden(false);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      if (msg.includes("Admin")) setForbidden(true);
      else setError(msg);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id: string, status: string) {
    try {
      await api(`/admin/reports/${id}`, token, "PATCH", { status });
      setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    }
  }

  async function suspend(userId: string) {
    if (!window.confirm("Suspend this user’s account?")) return;
    try {
      await api(`/admin/users/${userId}`, token, "PATCH", { active: false });
      alert("User suspended.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    }
  }

  if (forbidden) return <p role="alert" className="py-6">Only administrators can view reports.</p>;

  return (
    <div className="mx-auto max-w-5xl py-4">
      <div className="mb-8">
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Moderation</h1>
        <p className="mt-2 text-sm text-muted-foreground">Review reports and take action on users.</p>
      </div>
      {error && <p className="mb-4 border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border-t py-6 space-y-3">
              <Skeleton className="h-3 w-48 rounded-xl" />
              <Skeleton className="h-4 w-full rounded-xl" />
              <div className="flex gap-2"><Skeleton className="h-8 w-20 rounded-xl" /><Skeleton className="h-8 w-20 rounded-xl" /><Skeleton className="h-8 w-20 rounded-xl" /></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((r) => (
            <section key={r.id} className="border-t py-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted-foreground">
                    {new Date(r.createdAt).toLocaleString()} · reported user{" "}
                    <code className="text-xs">{r.reportedId.slice(0, 8)}…</code>
                  </p>
                  <p className="mt-1 text-sm text-foreground">{r.reason}</p>
                </div>
                <span
                  className={`border px-2.5 py-1 text-sm font-semibold ${
                    r.status === "PENDING"
                      ? "bg-warning/15 text-foreground"
                      : r.status === "RESOLVED"
                        ? "bg-success/10 text-success"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {r.status.charAt(0) + r.status.slice(1).toLowerCase()}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {STATUSES.map((s) => (
                  <Button
                    key={s}
                    secondary={r.status !== s}
                    title={s.charAt(0) + s.slice(1).toLowerCase()}
                    onClick={() => setStatus(r.id, s)}
                    className="!px-3 !py-1.5 !text-xs"
                  />
                ))}
                <Button
                  secondary
                  title="Suspend reported user"
                  onClick={() => suspend(r.reportedId)}
                  className="text-destructive sm:ml-auto"
                />
              </div>
            </section>
          ))}
          {!error && rows.length === 0 && <p className="text-muted-foreground">No reports.</p>}
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <RequireAuth>
      <AdminInner />
    </RequireAuth>
  );
}
