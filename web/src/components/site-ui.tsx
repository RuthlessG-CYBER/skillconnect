"use client";

import React from "react";
import Link from "next/link";
import { MapPin, ArrowUpRight } from "lucide-react";
import type { ProfileSummary } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button as ShadcnButton } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
      className={cn("rounded-none font-semibold tracking-wide uppercase text-[11px] px-5 min-h-10", className)}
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
      <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{label}</span>
      {multiline ? (
        <Textarea
          className="min-h-28 resize-y rounded-none border-border bg-background/80"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      ) : (
        <Input
          className="rounded-none border-border bg-background/80"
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
            onClick={() => onSelect(x.id)}
            className={cn(
              "border px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] transition-colors",
              on
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background/70 text-muted-foreground hover:border-foreground/40 hover:text-foreground"
            )}
          >
            {x.name}
          </button>
        );
      })}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("my-4 border border-border bg-card/90 p-5 shadow-[4px_4px_0_0_rgba(23,43,54,0.06)] backdrop-blur-sm", className)}>
      {children}
    </div>
  );
}

export function Avatar({ name, url, size = 48 }: { name?: string; url?: string; size?: number }) {
  const initials = (name || "S")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div
      style={{ width: size, height: size }}
      className="relative shrink-0 overflow-hidden border border-border bg-primary/10 text-primary"
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={name || "avatar"} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-extrabold" style={{ fontSize: Math.max(12, size * 0.34) }}>
          {initials}
        </div>
      )}
    </div>
  );
}

export function ProfileCard({ p, href }: { p: ProfileSummary; href: string }) {
  const location = [p.city, p.country].filter(Boolean).join(", ");
  const tags = (p.tools.length ? p.tools.map((x) => x.tool.name) : p.skills.map((x) => x.skill.name)).slice(0, 4);
  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden border border-border bg-card/90 shadow-[4px_4px_0_0_rgba(23,43,54,0.06)] transition-all hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_rgba(28,34,48,0.14)]"
    >
      <div className="flex items-start justify-between gap-3 border-b border-border bg-accent/35 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar name={p.user.name} url={p.avatarUrl} size={56} />
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">{p.professionalType.toLowerCase()}</p>
            <h3 className="mt-1 truncate text-base font-extrabold tracking-tight text-foreground">{p.user.name}</h3>
            <p className="truncate text-xs text-muted-foreground">{p.title || "Freelancer"}</p>
          </div>
        </div>
        <span className="inline-flex size-8 shrink-0 items-center justify-center border border-border bg-background text-muted-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowUpRight className="size-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" />
              {location}
            </span>
          )}
          <span className="capitalize">{p.availability.toLowerCase()}</span>
        </div>

        <div className="mt-3 flex min-h-[52px] flex-wrap content-start gap-2">
          {tags.length > 0 ? tags.map((t) => (
            <Badge key={t} variant="secondary" className="rounded-none border border-border bg-secondary px-2 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-secondary-foreground">
              {t}
            </Badge>
          )) : <span className="text-xs text-muted-foreground">No skills listed yet</span>}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Rate</span>
          <span className="text-sm font-extrabold text-foreground">
            {p.hourlyRate === null ? "Negotiable" : `₹${p.hourlyRate}/hr`}
          </span>
        </div>
      </div>
    </Link>
  );
}

export function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="my-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{children}</h1>;
}

export function PageSubtitle({ children }: { children: React.ReactNode }) {
  return <p className="mt-1 text-sm text-muted-foreground">{children}</p>;
}

export function ProfileCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden border border-border bg-card/90">
      <div className="flex items-start gap-3 border-b border-border bg-accent/20 p-4">
        <Skeleton className="size-14 rounded-none" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-16 rounded-none" />
          <Skeleton className="h-5 w-32 rounded-none" />
          <Skeleton className="h-3 w-24 rounded-none" />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <Skeleton className="h-3 w-28 rounded-none" />
        <div className="mt-3 flex gap-2">
          <Skeleton className="h-6 w-14 rounded-none" />
          <Skeleton className="h-6 w-16 rounded-none" />
          <Skeleton className="h-6 w-12 rounded-none" />
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
          <Skeleton className="h-3 w-10 rounded-none" />
          <Skeleton className="h-5 w-20 rounded-none" />
        </div>
      </div>
    </div>
  );
}

export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="my-4 border border-border bg-card/90 p-5 shadow-[4px_4px_0_0_rgba(23,43,54,0.06)]">
      <div className="space-y-3">
        <Skeleton className="h-5 w-40 rounded-none" />
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} className={cn("h-4 rounded-none", i === lines - 1 ? "w-2/3" : "w-full")} />
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-4 py-4">
      <Skeleton className="h-4 w-24 rounded-none" />
      <Skeleton className="h-10 w-64 rounded-none" />
      <CardSkeleton lines={4} />
      <CardSkeleton lines={3} />
    </div>
  );
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="space-y-4 py-6" aria-label={label} role="status">
      <Skeleton className="h-4 w-28 rounded-none" />
      <ProfileCardSkeleton />
      <ProfileCardSkeleton />
    </div>
  );
}
