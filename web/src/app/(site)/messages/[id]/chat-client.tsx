"use client";
/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */

import { Fragment, useContext, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Socket } from "socket.io-client";
import { api, BASE, clientId } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Message } from "@/lib/types";
import { InboxContext } from "../inbox-context";
import { ArrowLeft, ArrowUpRight, LoaderCircle } from "lucide-react";
import { Avatar } from "@/components/site-ui";
import { Skeleton } from "@/components/ui/skeleton";

function dateLabel(value: string) {
  const date = new Date(value);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return "Today";
  today.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
}

export default function ChatClient({ id, preview = false }: { id: string; preview?: boolean }) {
  const { token, user } = useAuth();
  const { active, refresh } = useContext(InboxContext);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState<Message | null>(null);
  const [sendError, setSendError] = useState("");
  const sending = pending !== null;
  const timeline = pending ? [...messages, pending] : messages;
  const [loaded, setLoaded] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const followLatest = useRef(true);
  const [hasEarlier, setHasEarlier] = useState(false);
  const [fetchingEarlier, setFetchingEarlier] = useState(false);
  const composer = useRef<HTMLTextAreaElement>(null);
  const retry = useRef<{ content: string; key: string } | null>(null);

  // Both the socket echo and the POST response can acknowledge the same send.
  const receive = useCallback((message: Message) => {
    setMessages(old => old.some(m => m.id === message.id) ? old : [...old, message]);
    if (message.senderId !== user?.id || !retry.current || message.clientId !== retry.current.key) return;
    setText(draft => draft.trim() === message.content ? "" : draft);
    retry.current = null;
    setPending(null);
    setSendError("");
  }, [user?.id]);

  const markRead = useCallback(() => {
    if (!token || document.visibilityState !== "visible") return;
    api(`/conversations/${id}/read`, token, "POST", {}).then(refresh).catch(() => {});
  }, [id, token, refresh]);

  const other = active?.members.find(m => m.userId !== user?.id)?.user;
  const otherName = other?.name || "Conversation";
  const ownPhoto = active?.members.find(m => m.userId === user?.id)?.user.avatarUrl;

  const load = useCallback(async () => {
    if (!token || !id) return;
    try {
      setError("");
      const msgs = await api<Message[]>(`/conversations/${id}/messages`, token);
      setHasEarlier(msgs.length === 50);
      setMessages(old => [...msgs, ...old.filter(m => !msgs.some(msg => msg.id === m.id))]);
      if (!preview) markRead();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load messages");
    } finally {
      setLoaded(true);
    }
  }, [id, token, preview, markRead]);

  async function earlier() {
    const history = historyRef.current;
    if (!history || fetchingEarlier || !messages[0]) return;
    setFetchingEarlier(true);
    setError("");
    try {
      const cursor = encodeURIComponent(messages[0].createdAt);
      const page = await api<Message[]>(`/conversations/${id}/messages?before=${cursor}`, token);
      setHasEarlier(page.length === 50);
      const height = history.scrollHeight;
      followLatest.current = false;
      setMessages(old => [...page, ...old]);
      requestAnimationFrame(() => { history.scrollTop += history.scrollHeight - height; });
    } catch {
      setError("Couldn’t load earlier messages. Try again.");
    } finally {
      setFetchingEarlier(false);
    }
  }

  useEffect(() => {
    if (!token) return;
    load();
    let cancelled = false;
    (async () => {
      const { io } = await import("socket.io-client");
      if (cancelled || !token) return;
      const socket: Socket = io(BASE, { auth: { token } });
      socketRef.current = socket;
      socket.on("message:new", (m: Message) => {
        refresh();
        if (m.conversationId === id) {
          receive(m);
          if (!preview || document.activeElement === composer.current) markRead();
        }
      });
    })();
    return () => {
      cancelled = true;
      socketRef.current?.disconnect();
    };
  }, [id, token, load, refresh, preview, markRead, receive]);

  useEffect(() => {
    const history = historyRef.current;
    if (history && followLatest.current) history.scrollTop = history.scrollHeight;
  }, [messages.length, pending, sendError]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const content = text.trim();
    if (!content || !token || !id || !user || sending) return;
    if (retry.current?.content !== content) retry.current = { content, key: clientId() };
    const key = retry.current.key;
    followLatest.current = true;
    setPending({
      id: key, clientId: key, conversationId: id, senderId: user.id,
      content, createdAt: new Date().toISOString(),
    });
    setSendError("");
    setText("");
    if (composer.current) composer.current.style.height = "";
    try {
      const message = await api<Message>(`/conversations/${id}/messages`, token, "POST",
        { clientId: key, content }, AbortSignal.timeout(30000));
      receive(message);
      refresh();
    } catch (err) {
      if (retry.current?.key !== key) return;
      setPending(null);
      setText(text);
      setSendError(err instanceof Error && err.name === "TimeoutError" ? "Request timed out." : err instanceof Error ? err.message : "Try again.");
    }
  }

  return (
    <div className="flex h-full flex-col px-4 sm:px-5 lg:px-6">
      <Link href="/messages" className="flex min-h-11 items-center gap-2 text-sm font-semibold text-primary md:hidden">
        <ArrowLeft size={17} />All conversations
      </Link>
      <div className="flex shrink-0 items-center gap-3 border-b py-4 sm:px-2">
        <Avatar name={otherName} url={other?.avatarUrl} size={40} />
        <div className="min-w-0">
          <h2 className="truncate font-medium">{otherName}</h2>
          {other?.title && <p className="truncate text-xs text-muted-foreground">{other.title}</p>}
        </div>
      </div>
      <div ref={historyRef} onScroll={e => {
        const el = e.currentTarget;
        followLatest.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
      }} role="log" aria-label="Message history" className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain py-6 sm:px-2 lg:py-8">
        {!loaded && [1, 2, 3].map(i => <Skeleton key={i} className="h-14 w-2/3" />)}
        {hasEarlier && <button type="button" disabled={fetchingEarlier} onClick={earlier}
          className="mx-auto block py-2 text-xs font-semibold underline underline-offset-4">
          {fetchingEarlier ? "Loading…" : "Load earlier messages"}
        </button>}
        {timeline.map((m, index) => {
          const mine = m.senderId === user?.id;
          const previous = timeline[index - 1];
          const newDay = !previous || dateLabel(previous.createdAt) !== dateLabel(m.createdAt);
          const grouped = !newDay && previous.senderId === m.senderId &&
            Date.parse(m.createdAt) - Date.parse(previous.createdAt) < 300000;
          return (
            <Fragment key={m.id}>
            {newDay && <div className="flex items-center gap-4 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
              {dateLabel(m.createdAt)}
            </div>}
            <div className={`flex flex-col gap-3 ${mine ? "items-end" : "items-start"}`}>
              {!grouped && <div className={`flex max-w-full items-center gap-2 ${mine ? "flex-row-reverse" : ""}`}>
                <Avatar name={mine ? user?.name : otherName} url={mine ? ownPhoto : other?.avatarUrl} size={40} />
                <strong className="truncate text-[13px] font-medium">{mine ? "You" : otherName}</strong>
                <time className="shrink-0 text-xs text-muted-foreground" dateTime={m.createdAt}>
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </time>
              </div>}
              <p title={new Date(m.createdAt).toLocaleString()} className={`max-w-[90%] rounded-[5px] px-4 py-3 text-[13px] leading-6 whitespace-pre-wrap wrap-anywhere sm:max-w-[75%] sm:px-5 sm:py-4 xl:max-w-[58%] ${mine ? "bg-[#ebebeb] text-black" : "bg-[#f6f6f6]"}`}>{m.content}</p>
              {m === pending && (
                <span role="status" className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <LoaderCircle aria-hidden size={14} className="motion-safe:animate-spin" /> Sending…
                </span>
              )}
            </div>
            </Fragment>
          );
        })}
        {!error && loaded && !timeline.length && !sendError && <p className="py-12 text-center text-muted-foreground">No messages yet. Say hello!</p>}
      </div>
      {error && <p role="alert" className="py-2 text-destructive">{error} {!messages.length && !text && <button onClick={load} className="font-semibold underline">Retry</button>}</p>}
      {sendError && (
        <div role="alert" className="flex items-center justify-between gap-3 py-2 text-sm">
          <span>Couldn’t send message. {sendError}</span>
          <button type="button" className="shrink-0 py-2 font-semibold underline" onClick={() => composer.current?.form?.requestSubmit()}>Retry</button>
        </div>
      )}
      <form onSubmit={send} className="flex shrink-0 items-center gap-3 border-t py-4 sm:py-5">
        <textarea ref={composer} rows={1} className="min-h-11 min-w-0 flex-1 resize-none px-2 py-3 leading-5"
          aria-label="Message" value={text} readOnly={sending} onFocus={markRead}
          onChange={e => {
            const field = e.currentTarget;
            setSendError("");
            setText(field.value);
            field.style.height = "auto";
            field.style.height = Math.min(124, field.scrollHeight) + "px";
          }}
          onKeyDown={e => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="Type a message…" maxLength={5000} />
        <button type="submit" disabled={!text.trim() || sending}
          className="flex h-12 items-center gap-2 rounded-[3px] bg-primary px-4 font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-[#303030] xl:px-8">
          <span>Send<span className="hidden lg:inline"> Message</span></span><ArrowUpRight size={18} />
        </button>
      </form>
    </div>
  );
}
