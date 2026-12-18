"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { MessagesSquare, Search } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Conversation } from "@/lib/types";
import RequireAuth from "@/components/auth-gate";
import { Avatar } from "@/components/site-ui";
import { Skeleton } from "@/components/ui/skeleton";
import { InboxContext } from "./inbox-context";

function Inbox({ children }: { children: React.ReactNode }) {
  const { token, user } = useAuth();
  const { id } = useParams<{id?: string}>();
  const [query, setQuery] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [previewId, setPreviewId] = useState<string>();
  const [wide, setWide] = useState(false);
  const [rows, setRows] = useState<Conversation[]>();
  const [error, setError] = useState(false);

  const refresh = useCallback(() => {
    if (!token) return;
    api<Conversation[]>("/conversations", token).then(data => {
      setRows(data);
      setPreviewId(current => data.some(c => c.id === current) ? current : data[0]?.id);
      setError(false);
    }).catch(() => setError(true));
  }, [token]);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const sync = () => setWide(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const selectedId = id ?? (wide ? previewId : undefined);
  const isUnread = (c: Conversation) => {
    const latest = c.messages?.[0];
    const me = c.members.find(m => m.userId === user?.id);
    return !!me && !!latest && latest.senderId !== user?.id &&
      (!me.lastReadAt || Date.parse(latest.createdAt) > Date.parse(me.lastReadAt));
  };
  const unreadCount = rows?.filter(isUnread).length ?? 0;
  const member = (c: Conversation) => c.members.find(m => m.userId !== user?.id)?.user;
  const other = (c: Conversation) => member(c)?.name || "Unknown";
  const matches = rows?.filter(c => (!unreadOnly || isUnread(c)) &&
    [other(c), member(c)?.title, c.messages?.[0]?.content].some(value => value?.toLowerCase().includes(query.trim().toLowerCase())));
  const empty = rows?.length === 0 && !id;

  return (
    <div className="flex h-full flex-col">
      <div className={`grid min-h-0 flex-1 grid-cols-1 grid-rows-1 ${empty ? "" : "md:grid-cols-[minmax(250px,32%)_minmax(0,1fr)] lg:grid-cols-[minmax(276px,29%)_minmax(0,1fr)]"}`}>
        <section aria-label="Conversations" className={`min-h-0 flex-col bg-white p-4 xl:p-6 ${id ? "hidden md:flex" : "flex"}`}>
          {!empty && <div className="mb-4 flex items-center gap-5 border-b">
            {["All chats", "Unread"].map((label, i) => (
              <button type="button" key={label} aria-pressed={unreadOnly === (i === 1)}
                onClick={() => setUnreadOnly(i === 1)}
                className="flex min-h-11 items-center gap-2 border-b-2 border-transparent text-[13px] font-medium text-muted-foreground aria-pressed:border-black aria-pressed:text-black">
                {label}
                {i === 1 && unreadCount > 0 && <span className="min-w-5 rounded-full bg-black px-1 text-xs leading-5 text-white">{unreadCount}</span>}
              </button>
            ))}
          </div>}
          {!empty && <label className="mb-3 flex h-11 shrink-0 items-center gap-3 rounded-[4px] bg-muted px-3 text-muted-foreground focus-within:outline-2 focus-within:outline-ring">
            <Search size={18} />
            <input type="search" aria-label="Search conversations" placeholder="Search conversations" value={query}
              onChange={e => setQuery(e.target.value)} className="min-w-0 flex-1 text-foreground focus-visible:outline-none" />
          </label>}
          {error && <p role="alert" className="mb-4">Couldn’t refresh messages. <button onClick={refresh} className="font-semibold text-primary">Retry</button></p>}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {!error && !rows && [1, 2, 3, 4].map(i => (
              <div key={i} className="flex items-center gap-3 py-4"><Skeleton className="size-11" /><Skeleton className="h-4 w-1/2" /></div>
            ))}
            {matches?.map(c => (
              <Link key={c.id} href={`/messages/${c.id}`} aria-current={selectedId === c.id ? "page" : undefined}
                className="flex items-center gap-2.5 rounded-[4px] px-2 py-3.5 hover:bg-muted focus-visible:-outline-offset-2 aria-[current=page]:bg-[#eeeeee]">
                <Avatar name={other(c)} url={member(c)?.avatarUrl} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <p className="truncate text-[13px] font-medium">{other(c)}</p>
                    {c.updatedAt && <time dateTime={c.updatedAt} className="ml-auto shrink-0 text-[11px] text-muted-foreground">
                      {new Date(c.updatedAt).toDateString() === new Date().toDateString() ? new Date(c.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : new Date(c.updatedAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                    </time>}
                  </div>
                  <div className="flex items-center gap-2">
                    <p className={`min-w-0 flex-1 truncate text-xs leading-5 ${isUnread(c) ? "font-semibold" : "text-muted-foreground"}`}>
                      {c.messages?.[0]?.senderId === user?.id && "You: "}{c.messages?.[0]?.content || "No messages yet"}
                    </p>
                    {isUnread(c) && <span aria-label="Unread message" role="img" className="size-2 shrink-0 rounded-full bg-black" />}
                  </div>
                </div>
              </Link>
            ))}
            {!!rows?.length && !matches?.length && <p className="py-12 text-center text-muted-foreground">{unreadOnly && !query ? "You’re all caught up." : "No matching conversations."}</p>}
            {empty && !error && (
              <div className="py-12 text-center">
                <MessagesSquare className="mx-auto mb-4 text-primary" size={32} />
                <h2 className="text-lg font-semibold">No conversations yet</h2>
                <p className="my-3 text-muted-foreground">Choose Message on a freelancer’s profile to start a conversation.</p>
                <Link href="/discover" className="inline-block bg-primary px-5 py-3 font-semibold text-white">Discover talent</Link>
              </div>
            )}
          </div>
        </section>
        {!empty && <div className={`min-h-0 min-w-0 bg-white md:border-l ${id ? "" : "hidden md:block"}`}>
          <InboxContext.Provider value={{ active: rows?.find(c => c.id === selectedId), refresh }}>
            {children}
          </InboxContext.Provider>
        </div>}
      </div>
    </div>
  );
}

export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  return <RequireAuth><Inbox>{children}</Inbox></RequireAuth>;
}
