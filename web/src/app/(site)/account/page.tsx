"use client";
/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Block, User } from "@/lib/types";
import RequireAuth from "@/components/auth-gate";
import { Avatar, Button, Card } from "@/components/site-ui";
import { Skeleton } from "@/components/ui/skeleton";

function AccountInner() {
  const { token, user, signOut } = useAuth();
  const router = useRouter();
  const [me, setMe] = useState<User | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const [m, b] = await Promise.all([
        api<User>("/me", token),
        api<Block[]>("/blocks", token).catch(() => [] as Block[]),
      ]);
      setMe(m);
      setBlocks(b);
      setIsAdmin(m.roles.includes("ADMIN"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  async function unblock(id: string) {
    try {
      await api("/blocks/" + id, token, "DELETE");
      setBlocks((b) => b.filter((x) => x.blockedId !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    }
  }

  const loading = !me && !error;

  return (
    <div className="mx-auto max-w-5xl py-4">
      <div className="mb-6 border border-border bg-card/80 p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Settings</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Account</h1>
        <p className="mt-2 text-sm text-muted-foreground">Manage your profile, session, and account preferences.</p>
      </div>

      {error && <p className="mb-4 border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border border-border bg-card/90 p-5"><div className="flex items-center gap-4"><Skeleton className="size-14 rounded-none" /><div className="space-y-2 flex-1"><Skeleton className="h-5 w-40 rounded-none" /><Skeleton className="h-4 w-24 rounded-none" /></div></div></div>
          <div className="border border-border bg-card/90 p-5 space-y-3"><Skeleton className="h-5 w-24 rounded-none" /><Skeleton className="h-10 w-48 rounded-none" /></div>
          <div className="border border-border bg-card/90 p-5 space-y-3 md:col-span-2"><Skeleton className="h-5 w-32 rounded-none" /><Skeleton className="h-10 w-full rounded-none" /></div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="!my-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Profile</p>
            <div className="mt-4 flex items-center gap-4">
              <Avatar name={me?.name || user?.name} size={56} />
              <div>
                <div className="text-lg font-bold text-foreground">{me?.name || user?.name}</div>
                <div className="text-sm text-muted-foreground">{(me?.roles || user?.roles || []).join(", ")}</div>
              </div>
            </div>
          </Card>

          <Card className="!my-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Profiles</p>
            <h2 className="mt-2 font-bold text-foreground">Manage your presence</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/edit-profile">
                <Button secondary title="Edit freelancer profile" />
              </Link>
              <Link href="/client-profile">
                <Button secondary title="Client company profile" />
              </Link>
            </div>
          </Card>

          {isAdmin && (
            <Card className="!my-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Admin</p>
              <h2 className="mt-2 font-bold text-foreground">Administration</h2>
              <p className="mt-1 text-sm text-muted-foreground">View and act on user reports.</p>
              <div className="mt-4">
                <Link href="/admin">
                  <Button secondary title="Moderation & reports" />
                </Link>
              </div>
            </Card>
          )}

          <Card className="!my-0 md:col-span-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Safety</p>
            <h2 className="mt-2 font-bold text-foreground">Blocked users ({blocks.length})</h2>
            <div className="mt-4 space-y-2">
              {blocks.length === 0 && <p className="text-sm text-muted-foreground">No blocked users.</p>}
              {blocks.map((b) => (
                <div key={b.blockedId} className="flex items-center gap-3 border border-border bg-background/50 p-3">
                  <Avatar name={b.blocked.name} size={32} />
                  <span className="flex-1 font-semibold text-foreground">{b.blocked.name}</span>
                  <Button secondary title="Unblock" onClick={() => unblock(b.blockedId)} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="!my-0 md:col-span-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Session</p>
            <h2 className="mt-2 font-bold text-foreground">Sign out</h2>
            <p className="mt-1 text-sm text-muted-foreground">Sign out of your account on this device.</p>
            <div className="mt-4">
              <Button
                title="Sign out"
                onClick={() => {
                  signOut();
                  router.push("/");
                }}
              />
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <RequireAuth>
      <AccountInner />
    </RequireAuth>
  );
}
