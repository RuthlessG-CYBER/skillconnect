"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { ProfileSummary } from "@/lib/types";
import { Avatar, Button } from "@/components/site-ui";
import { Ellipsis } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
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
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    }
  }

  if (error && !p) return <div className="border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>;
  if (!p) return (
    <div className="mx-auto max-w-5xl space-y-4 py-4">
      <Skeleton className="h-4 w-28 rounded-xl" />
      <div className="py-6">
        <Skeleton className="h-3 w-32 rounded-xl" />
        <div className="mt-4 flex items-start gap-4">
          <Skeleton className="size-[72px] rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-7 w-48 rounded-xl" />
            <Skeleton className="h-4 w-36 rounded-xl" />
            <Skeleton className="h-4 w-24 rounded-xl" />
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <Skeleton className="h-4 w-full rounded-xl" />
          <Skeleton className="h-4 w-5/6 rounded-xl" />
        </div>
      </div>
      <div className="grid gap-x-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="border-t py-6 space-y-3">
            <Skeleton className="h-4 w-28 rounded-xl" />
            <Skeleton className="h-4 w-full rounded-xl" />
            <Skeleton className="h-4 w-2/3 rounded-xl" />
          </div>
        </div>
        <div className="border-t py-6 space-y-3">
          <Skeleton className="h-4 w-24 rounded-xl" />
          <Skeleton className="h-4 w-full rounded-xl" />
          <Skeleton className="h-4 w-3/4 rounded-xl" />
        </div>
      </div>
    </div>
  );

  const contacts = p.contacts.filter(c => c.visibility === "PUBLIC");
  const socials = p.socials.filter(s => s.visibility === "PUBLIC");
  const isOwner = p.userId === user?.id;
  const location = [p.city, p.country].filter(Boolean).join(", ");

  return (
    <div className="mx-auto max-w-5xl py-4">
      <Link href="/discover" className="text-sm font-semibold text-primary hover:underline">
        ← Back to discover
      </Link>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}

      <div className="py-6">
        <p className="text-sm font-semibold text-primary">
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
            <p className="text-sm font-semibold text-muted-foreground">Hourly rate</p>
            <p className="mt-1 text-2xl font-extrabold text-primary">
              {p.hourlyRate === null ? "Negotiable" : `₹${p.hourlyRate.toLocaleString("en-IN")}/hr`}
            </p>
            <p className="text-xs font-semibold capitalize text-muted-foreground">{p.availability.toLowerCase()}</p>
          </div>
        </div>
        {p.bio && <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-foreground/80">{p.bio}</p>}
        <p className="mt-2 text-xs text-muted-foreground">
          {p.experienceMonths} months experience
        </p>

        {isOwner && <Link className="mt-5 inline-block font-semibold text-primary" href="/edit-profile">Edit your profile →</Link>}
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
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="More profile actions" className="grid size-11 place-items-center border bg-white"><Ellipsis size={20} /></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => {setError(""); setReportOpen(true);}}>Report</DropdownMenuItem>
                <DropdownMenuItem className="text-destructive" onClick={() => act(async () => {
                  if (!window.confirm(`Block ${p.user.name}?`)) return;
                  await api("/blocks/" + p.userId, token, "PUT");
                  router.push("/discover");
                })}>Block</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      <div className={contacts.length || socials.length ? "mt-4 grid gap-x-6 xl:grid-cols-[minmax(0,1fr)_320px]" : "mt-4"}>
        <div className="space-y-4">
          <section className="border-t py-6">
            <h2 className="text-xl font-semibold tracking-tight">Expertise</h2>
            {!p.categories.length && !p.skills.length && !p.tools.length && <p className="mt-2 text-sm text-muted-foreground">No skills listed yet.</p>}
            <div className="mt-3 grid gap-1.5 text-sm text-foreground/80 sm:grid-cols-2">
              {p.categories.map((x) => <div key={x.categoryId}>• {x.category.name}</div>)}
              {p.skills.map((x) => <div key={x.skillId}>• {x.skill.name} — {x.proficiency.toLowerCase()}</div>)}
              {p.tools.map((x) => <div key={x.toolId}>• {x.tool.name} — {x.proficiency.toLowerCase()}</div>)}
            </div>
          </section>

          {p.portfolios.length > 0 && (
            <section className="border-t py-6">
              <p className="text-sm font-semibold text-muted-foreground">Portfolio</p>
              <h2 className="mt-2 font-bold text-foreground">Selected work</h2>
              <div className="mt-4 divide-y">
                {p.portfolios.map((x) => (
                  <div key={x.id} className="border-t py-4">
                    {!x.imageUrl && <div aria-hidden className="mb-3 aspect-[4/3] bg-[repeating-linear-gradient(45deg,var(--accent)_0_32px,var(--primary)_32px_64px)]" />}
                    {x.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={x.imageUrl} alt={x.title} className="mb-3 aspect-[4/3] w-full object-cover" />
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
            </section>
          )}
        </div>

        <div className="space-y-4">
          {(contacts.length > 0 || socials.length > 0) && (
            <section className="border-t py-6">
              <p className="text-sm font-semibold text-muted-foreground">Contact & social</p>
              <h2 className="mt-2 font-bold text-foreground">Get in touch</h2>
              <ul className="mt-3 space-y-2 text-sm wrap-anywhere">
                {contacts.map((c) => (
                  <li key={c.id} className="text-foreground/80">
                    <span className="font-semibold">{c.kind}:</span> {c.value}
                  </li>
                ))}
                {socials.map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">
                      {s.platform}: {s.url}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
            <DialogTitle>Report {p.user.name}</DialogTitle>
            {error && <p role="alert" className="text-destructive">{error}</p>}
            <label htmlFor="report-reason">Reason</label>
            <textarea id="report-reason"
              className="mt-3 w-full border border-input bg-background p-3 text-sm focus:border-primary focus:outline-none rounded-xl"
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
        </DialogContent>
      </Dialog>
    </div>
  );
}

