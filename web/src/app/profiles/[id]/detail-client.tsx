"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { ProfileSummary } from "@/lib/types";
import { Avatar, Button, Card } from "@/components/site-ui";
import { Skeleton } from "@/components/ui/skeleton";

export default function DetailClient({ id }: { id: string }) {
  const { token, user } = useAuth();
  const router = useRouter();
  const [p, setP] = useState<ProfileSummary | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!token || !id) return;
    api<ProfileSummary>("/profiles/" + id, token)
      .then(setP)
      .catch((e) => setError(e.message));
    api<ProfileSummary[]>("/bookmarks", token)
      .then((d) => setSaved(d.some((x) => x.id === id)))
      .catch(() => {});
  }, [id, token]);

  async function act(fn: () => Promise<unknown>) {
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    }
  }

  if (error) return <div className="border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>;
  if (!p) return (
    <div className="mx-auto max-w-5xl space-y-4 py-4">
      <Skeleton className="h-4 w-28 rounded-none" />
      <div className="border border-border bg-card/80 p-5 sm:p-6">
        <Skeleton className="h-3 w-32 rounded-none" />
        <div className="mt-4 flex items-start gap-4">
          <Skeleton className="size-[72px] rounded-none" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-7 w-48 rounded-none" />
            <Skeleton className="h-4 w-36 rounded-none" />
            <Skeleton className="h-4 w-24 rounded-none" />
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <Skeleton className="h-4 w-full rounded-none" />
          <Skeleton className="h-4 w-5/6 rounded-none" />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="border border-border bg-card/90 p-5 space-y-3">
            <Skeleton className="h-4 w-28 rounded-none" />
            <Skeleton className="h-4 w-full rounded-none" />
            <Skeleton className="h-4 w-2/3 rounded-none" />
          </div>
        </div>
        <div className="border border-border bg-card/90 p-5 space-y-3">
          <Skeleton className="h-4 w-24 rounded-none" />
          <Skeleton className="h-4 w-full rounded-none" />
          <Skeleton className="h-4 w-3/4 rounded-none" />
        </div>
      </div>
    </div>
  );

  const isOwner = p.userId === user?.id;
  const location = [p.city, p.country].filter(Boolean).join(", ");

  return (
    <div className="mx-auto max-w-5xl py-4">
      <Link href="/discover" className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary hover:underline">
        ← Back to discover
      </Link>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}

      <div className="mt-4 border border-border bg-card/80 p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
          {p.professionalType.toLowerCase()} profile
        </p>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <Avatar name={p.user.name} url={p.avatarUrl} size={72} />
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{p.user.name}</h1>
              <p className="mt-1 text-base text-foreground/80">{p.title}</p>
              {location && <p className="mt-1 text-sm text-muted-foreground">{location}</p>}
            </div>
          </div>
          <div className="shrink-0 sm:text-right">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Hourly rate</p>
            <p className="mt-1 text-2xl font-extrabold text-primary">
              {p.hourlyRate === null ? "Negotiable" : `₹${p.hourlyRate}`}
            </p>
            <p className="text-xs font-semibold capitalize text-muted-foreground">{p.availability.toLowerCase()}</p>
          </div>
        </div>
        {p.bio && <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-foreground/80">{p.bio}</p>}
        <p className="mt-2 text-xs text-muted-foreground">
          {p.experienceMonths} months experience
        </p>

        {!isOwner && (
          <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
            <Button
              title="Message"
              onClick={() =>
                act(async () => {
                  const c = await api<{ id: string }>("/conversations", token, "POST", { userId: p.userId });
                  router.push(`/messages/${c.id}`);
                })
              }
            />
            <Button
              secondary
              title={saved ? "Saved ✓" : "Save"}
              onClick={() =>
                act(async () => {
                  await api("/bookmarks/" + p.id, token, saved ? "DELETE" : "PUT");
                  setSaved(!saved);
                })
              }
            />
            <Button
              secondary
              title="Block"
              onClick={() =>
                act(async () => {
                  await api("/blocks/" + p.userId, token, "PUT");
                  router.push("/discover");
                })
              }
            />
            <Button secondary title="Report" onClick={() => setReportOpen(true)} />
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="!my-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Expertise</p>
            <h2 className="mt-2 font-bold text-foreground">Skills, tools & categories</h2>
            <div className="mt-3 grid gap-1.5 text-sm text-foreground/80 sm:grid-cols-2">
              {p.categories.map((x) => <div key={x.categoryId}>• {x.category.name}</div>)}
              {p.skills.map((x) => <div key={x.skillId}>• {x.skill.name} — {x.proficiency.toLowerCase()}</div>)}
              {p.tools.map((x) => <div key={x.toolId}>• {x.tool.name} — {x.proficiency.toLowerCase()}</div>)}
            </div>
          </Card>

          {p.portfolios.length > 0 && (
            <Card className="!my-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Portfolio</p>
              <h2 className="mt-2 font-bold text-foreground">Selected work</h2>
              <div className="mt-4 space-y-4">
                {p.portfolios.map((x) => (
                  <div key={x.id} className="border border-border bg-background/50 p-4">
                    {x.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={x.imageUrl} alt={x.title} className="mb-3 max-h-56 w-full object-cover" />
                    )}
                    <div className="font-semibold text-foreground">{x.title}</div>
                    {x.description && <p className="mt-1 text-sm text-muted-foreground">{x.description}</p>}
                    {x.projectUrl && (
                      <a href={x.projectUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
                        Open project →
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          {(p.contacts.length > 0 || p.socials.length > 0) && (
            <Card className="!my-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Contact & social</p>
              <h2 className="mt-2 font-bold text-foreground">Get in touch</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {p.contacts.map((c) => (
                  <li key={c.id} className="text-foreground/80">
                    <span className="font-semibold">{c.kind}:</span> {c.value}
                  </li>
                ))}
                {p.socials.map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">
                      {s.platform}: {s.url}
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>

      {reportOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4" onClick={() => setReportOpen(false)}>
          <div className="w-full max-w-md border border-border bg-card p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-foreground">Report {p.user.name}</h2>
            <textarea
              className="mt-3 w-full border border-input bg-background p-3 text-sm focus:border-primary focus:outline-none rounded-none"
              rows={4}
              placeholder="Describe the issue…"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="mt-3 flex gap-2">
              <Button
                title="Submit report"
                disabled={reason.trim().length < 3}
                onClick={() =>
                  act(async () => {
                    await api("/reports", token, "POST", { reportedId: p.userId, reason: reason.trim() });
                    setReportOpen(false);
                    setReason("");
                    alert("Report submitted. Thanks!");
                  })
                }
              />
              <Button secondary title="Cancel" onClick={() => setReportOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

