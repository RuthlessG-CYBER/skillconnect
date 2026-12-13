"use client";
/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MessageSquare } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Conversation, Message } from "@/lib/types";
import RequireAuth from "@/components/auth-gate";
import { Avatar } from "@/components/site-ui";
import { Skeleton } from "@/components/ui/skeleton";

function InboxInner() {
  const { token, user } = useAuth();
  const [rows, setRows] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setRows(await api<Conversation[]>("/conversations", token));
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load]);

  const other = (c: Conversation) => c.members.find((m) => m.userId !== user?.id)?.user.name || "Unknown";
  const preview = (c: Conversation) => {
    const m = c.messages?.[0] as Message | undefined;
    return m ? m.content.slice(0, 80) : "No messages yet";
  };
  const time = (c: Conversation) => {
    const d = c.updatedAt;
    return d ? new Date(d).toLocaleDateString([], { month: "short", day: "numeric" }) : "";
  };

  return (
    <div className="mx-auto max-w-5xl py-4">
      <div className="mb-6 border border-border bg-card/80 p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Inbox</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Messages</h1>
        <p className="mt-2 text-sm text-muted-foreground">Conversations with clients and freelancers.</p>
      </div>

      <div className="border border-border bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
          <div>
            <p className="text-sm font-bold text-foreground">All conversations</p>
            <p className="text-xs text-muted-foreground">Open a chat to reply or continue.</p>
          </div>
        </div>

        <div className="divide-y divide-border">
          {loading && [1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-4 sm:px-5">
              <Skeleton className="size-12 rounded-none" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-36 rounded-none" />
                <Skeleton className="h-3 w-3/4 rounded-none" />
              </div>
              <Skeleton className="h-3 w-12 rounded-none" />
            </div>
          ))}

          {!loading && rows.map((c) => (
            <Link
              key={c.id}
              href={`/messages/${c.id}`}
              className="group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-accent/30 sm:px-5"
            >
              <Avatar name={other(c)} size={48} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3">
                  <p className="truncate font-bold text-foreground">{other(c)}</p>
                  {time(c) && <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">{time(c)}</span>}
                </div>
                <p className="mt-1 truncate text-sm text-muted-foreground">{preview(c)}</p>
              </div>
              <span className="inline-flex size-9 shrink-0 items-center justify-center border border-border bg-background text-muted-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>
          ))}

          {!loading && rows.length === 0 && (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex size-14 items-center justify-center border border-primary/20 bg-primary/10 text-primary">
                <MessageSquare className="size-6" />
              </div>
              <p className="text-base font-bold text-foreground">No conversations yet</p>
              <p className="mt-2 text-sm text-muted-foreground">Open a freelancer profile and hit “Message” to start a conversation.</p>
              <Link href="/discover" className="mt-4 inline-flex border border-primary bg-primary px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-primary-foreground">
                Discover talent
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <RequireAuth>
      <InboxInner />
    </RequireAuth>
  );
}
