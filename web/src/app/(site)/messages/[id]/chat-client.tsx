"use client";
/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Socket } from "socket.io-client";
import { api, BASE, clientId } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Conversation, Message } from "@/lib/types";
import RequireAuth from "@/components/auth-gate";
import { Avatar } from "@/components/site-ui";
import { Skeleton } from "@/components/ui/skeleton";

export default function ChatClient({ id }: { id: string }) {
  return (
    <RequireAuth>
      <ChatInner id={id} />
    </RequireAuth>
  );
}

function ChatInner({ id }: { id: string }) {
  const { token, user, loading } = useAuth();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const otherName = conversation?.members.find((m) => m.userId !== user?.id)?.user.name || "Conversation";

  const load = useCallback(async () => {
    if (!token || !id) return;
    try {
      const msgs = await api<Message[]>(`/conversations/${id}/messages`, token);
      setMessages(msgs);
      await api(`/conversations/${id}/read`, token, "POST", {}).catch(() => {});
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load messages");
    } finally {
      setLoaded(true);
    }
  }, [id, token]);

  useEffect(() => {
    if (!token) return;
    api<Conversation[]>("/conversations", token)
      .then((rows) => setConversation(rows.find((c) => c.id === id) || null))
      .catch(() => {});
    load();
    let cancelled = false;
    (async () => {
      const { io } = await import("socket.io-client");
      if (cancelled || !token) return;
      const socket: Socket = io(BASE, { auth: { token } });
      socketRef.current = socket;
      socket.on("message:new", (m: Message) => {
        if (m.conversationId === id) {
          setMessages((old) => (old.some((x) => x.id === m.id) ? old : [...old, m]));
          api(`/conversations/${id}/read`, token, "POST", {}).catch(() => {});
        }
      });
    })();
    return () => {
      cancelled = true;
      socketRef.current?.disconnect();
    };
  }, [id, token, load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const content = text.trim();
    if (!content || !token || !id || sending) return;
    setSending(true);
    setError("");
    try {
      const m = await api<Message>(`/conversations/${id}/messages`, token, "POST", {
        clientId: clientId(),
        content,
      });
      setMessages((old) => (old.some((x) => x.id === m.id) ? old : [...old, m]));
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Send failed");
    } finally {
      setSending(false);
    }
  }

  if (loading) return null;

  return (
    <div className="mx-auto flex h-[calc(100vh-9rem)] max-w-5xl flex-col py-4">
      <div className="mb-4 flex items-center gap-3 border border-border bg-card/80 p-4">
        <Avatar name={otherName} size={44} />
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Conversation</p>
          <div className="truncate text-lg font-extrabold tracking-tight text-foreground">{otherName}</div>
        </div>
        <Link href="/messages" className="shrink-0 text-[11px] font-bold uppercase tracking-[0.12em] text-primary hover:underline">
          All conversations
        </Link>
      </div>

      {error && <p className="mb-3 border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm font-semibold text-destructive">{error}</p>}

      <div className="flex flex-1 flex-col overflow-hidden border border-border bg-card/90 shadow-[4px_4px_0_0_rgba(23,43,54,0.06)]">
        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
        {!loaded && messages.length === 0 && (
          <div className="space-y-3">
            <div className="flex justify-start"><Skeleton className="h-14 w-2/3 rounded-none" /></div>
            <div className="flex justify-end"><Skeleton className="h-14 w-1/2 rounded-none" /></div>
            <div className="flex justify-start"><Skeleton className="h-10 w-1/3 rounded-none" /></div>
            <div className="flex justify-end"><Skeleton className="h-16 w-2/3 rounded-none" /></div>
          </div>
        )}
        {messages.map((m) => {
          const mine = m.senderId === user?.id;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] px-4 py-3 text-sm border ${
                  mine ? "bg-primary text-primary-foreground border-primary" : "border-border bg-card text-foreground"
                }`}
              >
                <div className="whitespace-pre-wrap">{m.content}</div>
                <div className={`mt-1 text-right text-[10px] ${mine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            </div>
          );
        })}
        {loaded && messages.length === 0 && (
          <div className="border border-dashed border-border bg-card/50 py-16 text-center text-muted-foreground">No messages yet. Say hello!</div>
        )}
        <div ref={bottomRef} />
      </div>

        <form onSubmit={send} className="flex gap-2 border-t border-border p-3 sm:p-4">
        <input
          className="flex-1 border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none rounded-none"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
          maxLength={5000}
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="border border-primary bg-primary px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          Send
        </button>
        </form>
      </div>
    </div>
  );
}

