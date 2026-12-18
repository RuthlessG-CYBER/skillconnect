"use client";

import React from "react";
import Link from "next/link";
import { MapPin, ArrowUpRight, Bookmark, LoaderCircle } from "lucide-react";
import type { ProfileSummary } from "@/lib/types";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button as ShadcnButton } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

export function Button({
  title,
  onClick,
  secondary = false,
  disabled = false,
  type = "button",
  className = "",
}: {
  title: string;
  onClick?: () => void;
  secondary?: boolean;
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <ShadcnButton
      type={type}
      disabled={disabled}
      onClick={onClick}
      variant={secondary ? "outline" : "default"}
      className={cn("rounded-xl font-semibold text-sm px-5 min-h-11", className)}
    >
      {title}
    </ShadcnButton>
  );
}

export function Field({
  label,
  value,
  onChange,
  placeholder = "",
  multiline = false,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  type?: string;
}) {
  return (
    <label className="my-3 block space-y-1.5">
      <span className="block text-sm font-semibold text-foreground">{label}</span>
      {multiline ? (
        <Textarea
          className="min-h-28 resize-y rounded-xl border-input bg-card"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      ) : (
        <Input
          className="rounded-xl border-input bg-card min-h-11"
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </label>
  );
}

export function Chips({
  items,
  selected,
  onSelect,
}: {
  items: (string | { id: string; name: string })[];
  selected: string[];
  onSelect: (id: string) => void;
}) {
  return (
    <div className="my-2 flex flex-wrap gap-2">
      {items.map((item) => {
        const x = typeof item === "string" ? { id: item, name: item } : item;
        const on = selected.includes(x.id);
        return (
          <button
            key={x.id}
            type="button"
            aria-pressed={on}
            onClick={() => onSelect(x.id)}
            className={cn(
              "min-h-10 max-w-full wrap-anywhere rounded-md border px-3 py-2 text-sm font-medium transition-colors",
              on
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-white text-muted-foreground hover:border-foreground/40 hover:text-foreground"
            )}
          >
            {typeof item === "string" && /^[A-Z]+$/.test(item) ? item[0] + item.slice(1).toLowerCase() : x.name}
          </button>
        );
      })}
    </div>
  );
}

export function Avatar({ name, url, size = 48 }: { name?: string; url?: string; size?: number }) {
  const [failedUrl, setFailedUrl] = React.useState<string>();
  const initials = (name?.trim() || "S")
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div
      style={{ width: size, height: size }}
      className="relative shrink-0 overflow-hidden rounded-full bg-neutral-200 text-neutral-800"
    >
      {url && url !== failedUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} onError={() => setFailedUrl(url)} alt={name || "avatar"} loading="lazy" className="h-full w-full object-cover grayscale" />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-semibold" style={{ fontSize: Math.max(12, size * 0.34) }}>
          {initials}
        </div>
      )}
    </div>
  );
}

export function ProfileRow({ p, href, saved, onSaved }: {
  p: ProfileSummary;
  href: string;
  saved?: boolean;
  onSaved: (saved: boolean) => void;
}) {
  const { token, user } = useAuth();
  const [pending, setPending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  async function toggleSaved() {
    if (!token || pending || saved === undefined) return;
    setPending(true);
    setFailed(false);
    try {
      await api("/bookmarks/" + p.id, token, saved ? "DELETE" : "PUT");
      onSaved(!saved);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  const location = [p.city, p.country].filter(Boolean).join(", ");
  const tags = [...new Set([...p.skills.map(x => x.skill.name), ...p.tools.map(x => x.tool.name)])].slice(0, 4);
  return (
    <article className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 py-6 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-6">
      <Avatar name={p.user.name} url={p.avatarUrl} size={48} />
      <div className="min-w-0 wrap-anywhere max-sm:pr-9">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="text-lg font-semibold tracking-tight"><Link href={href} className="hover:text-primary after:absolute after:inset-0">{p.user.name}</Link></h2>
          <span className="text-sm text-muted-foreground capitalize">{p.professionalType.toLowerCase().replaceAll("_", " ")}</span>
        </div>
        <p className="font-medium">{p.title || "Freelancer"}</p>
        {location && <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin size={14} className="shrink-0" />{location}</p>}
        {p.bio && <p className="mt-3 line-clamp-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{p.bio}</p>}
        {tags.length > 0 && <p className="mt-2 text-sm font-medium text-secondary-foreground">{tags.join(" · ")}</p>}
      </div>
      <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 text-sm sm:col-span-1 sm:flex-col sm:items-end sm:justify-start">
        <strong className="text-base">{p.hourlyRate === null ? "Negotiable" : `₹${p.hourlyRate.toLocaleString("en-IN")}/hr`}</strong>
        <span className={p.availability === "AVAILABLE" ? "text-success capitalize" : "text-muted-foreground capitalize"}>
          {p.availability.toLowerCase().replaceAll("_", " ")}
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-primary sm:mt-2">View profile <ArrowUpRight size={16} /></span>
        {user?.id !== p.userId && saved !== undefined && (
          <button type="button" onClick={toggleSaved} disabled={pending}
            aria-pressed={saved} aria-label={saved ? "Remove " + p.user.name + " from saved" : "Save " + p.user.name}
            className="relative z-10 flex min-h-10 min-w-10 items-center justify-center gap-1.5 text-muted-foreground hover:text-primary aria-pressed:text-primary max-sm:absolute max-sm:top-5 max-sm:right-0">
            {pending ? <LoaderCircle size={18} className="animate-spin" /> : <Bookmark size={18} fill={saved ? "currentColor" : "none"} />}
            <span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span>
          </button>
        )}
      </div>
      {failed && <p role="alert" className="col-span-full text-sm text-destructive">Couldn’t update saved talent. Try again.</p>}
    </article>
  );
}

export function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{children}</h1>;
}

export function PageSubtitle({ children }: { children: React.ReactNode }) {
  return <p className="mt-1 text-sm text-muted-foreground">{children}</p>;
}

export function ProfileRowSkeleton() {
  return (
    <div className="flex gap-4 py-6">
      <Skeleton className="size-13 shrink-0 rounded-none" />
      <div className="flex-1 space-y-3">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
      </div>
      <Skeleton className="h-5 w-16" />
    </div>
  );
}

export function SectionSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="border-t py-5">
      <div className="space-y-3">
        <Skeleton className="h-5 w-40 rounded-xl" />
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} className={cn("h-4 rounded-xl", i === lines - 1 ? "w-2/3" : "w-full")} />
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-4 py-4">
      <Skeleton className="h-4 w-24 rounded-xl" />
      <Skeleton className="h-10 w-64 rounded-xl" />
      <SectionSkeleton lines={4} />
      <SectionSkeleton lines={3} />
    </div>
  );
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="space-y-4 py-6" aria-label={label} role="status">
      <Skeleton className="h-4 w-28 rounded-xl" />
      <ProfileRowSkeleton />
      <ProfileRowSkeleton />
    </div>
  );
}
