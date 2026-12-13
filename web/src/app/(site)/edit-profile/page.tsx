"use client";
import { useEffect, useState, type ComponentType } from "react";
import { Briefcase, Globe, Image as ImageIcon, Link2, Mail, Save, Sparkles, UserRound, Wrench } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Metadata, ProfileSummary } from "@/lib/types";
import RequireAuth from "@/components/auth-gate";
import { Button, Card, Chips, Field } from "@/components/site-ui";
import { Skeleton } from "@/components/ui/skeleton";

type Expert = { id: string; proficiency: string };
type Item = Record<string, string>;
type Draft = {
  title: string;
  bio: string;
  avatarUrl: string;
  city: string;
  country: string;
  professionalType: string;
  experienceMonths: number | string;
  hourlyRate: number | string | null;
  availability: string;
  published: boolean;
  categoryIds: string[];
  skills: Expert[];
  tools: Expert[];
  contacts: Item[];
  socials: Item[];
  portfolios: Item[];
};

const empty: Draft = {
  title: "",
  bio: "",
  avatarUrl: "",
  city: "",
  country: "India",
  professionalType: "STUDENT",
  experienceMonths: 0,
  hourlyRate: null,
  availability: "AVAILABLE",
  published: false,
  categoryIds: [],
  skills: [],
  tools: [],
  contacts: [],
  socials: [],
  portfolios: [],
};

function SectionHead({
  icon: Icon,
  title,
  desc,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}) {
  return (
    <div className="mb-4 flex items-start gap-3 border-b border-border pb-4">
      <span className="inline-flex size-9 shrink-0 items-center justify-center border border-primary/20 bg-primary/10 text-primary">
        <Icon className="size-4" />
      </span>
      <div>
        <h2 className="text-base font-extrabold tracking-tight text-foreground">{title}</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

function EditorInner() {
  const { token } = useAuth();
  const [meta, setMeta] = useState<Metadata>({ categories: [], skills: [], tools: [] });
  const [p, setP] = useState<Draft>(empty);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!token) return;
    api<Metadata>("/metadata", token).then(setMeta).catch(() => {});
    api<ProfileSummary | null>("/profile/me", token)
      .then((d) => {
        if (d)
          setP({
            ...empty,
            ...d,
            categoryIds: d.categories.map((x) => x.categoryId),
            skills: d.skills.map((x) => ({ id: x.skillId, proficiency: x.proficiency })),
            tools: d.tools.map((x) => ({ id: x.toolId, proficiency: x.proficiency })),
            contacts: d.contacts,
            socials: d.socials,
            portfolios: d.portfolios,
          });
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [token]);

  const set = <K extends keyof Draft>(key: K, val: Draft[K]) => setP((old) => ({ ...old, [key]: val }));

  const toggle = (id: string) =>
    set("categoryIds", p.categoryIds.includes(id) ? p.categoryIds.filter((x) => x !== id) : [...p.categoryIds, id]);

  const toggleExpert = (key: "skills" | "tools", id: string) =>
    set(
      key,
      p[key].some((x) => x.id === id)
        ? p[key].filter((x) => x.id !== id)
        : [...p[key], { id, proficiency: "INTERMEDIATE" }],
    );

  const updateItem = (key: "contacts" | "socials" | "portfolios", i: number, k: string, v: string) =>
    set(key, p[key].map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  const add = (key: "contacts" | "socials" | "portfolios", obj: Item) => set(key, [...p[key], obj]);
  const remove = (key: "contacts" | "socials" | "portfolios", i: number) => set(key, p[key].filter((_, j) => j !== i));

  async function save(published: boolean) {
    setBusy(true);
    setMsg("");
    try {
      await api("/profile/me", token, "PUT", {
        ...p,
        published,
        experienceMonths: Number(p.experienceMonths || 0),
        hourlyRate: p.hourlyRate === "" || p.hourlyRate === null ? null : Number(p.hourlyRate),
      });
      set("published", published);
      setMsg(published ? "Profile published — you are discoverable." : "Draft saved privately.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  if (!loaded) return (
    <div className="mx-auto max-w-5xl py-4 space-y-4">
      <Skeleton className="h-4 w-24 rounded-none" />
      <Skeleton className="h-10 w-72 rounded-none" />
      <Skeleton className="h-4 w-96 max-w-full rounded-none" />
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="border border-border bg-card/90 p-5 space-y-3"><Skeleton className="h-5 w-40 rounded-none" /><Skeleton className="h-10 w-full rounded-none" /><Skeleton className="h-24 w-full rounded-none" /><Skeleton className="h-10 w-full rounded-none" /></div>
          <div className="border border-border bg-card/90 p-5 space-y-3"><Skeleton className="h-5 w-32 rounded-none" /><div className="flex gap-2 flex-wrap"><Skeleton className="h-8 w-20 rounded-none" /><Skeleton className="h-8 w-24 rounded-none" /><Skeleton className="h-8 w-16 rounded-none" /><Skeleton className="h-8 w-28 rounded-none" /></div></div>
        </div>
        <div className="border border-border bg-card/90 p-5 space-y-3"><Skeleton className="h-5 w-28 rounded-none" /><Skeleton className="h-10 w-full rounded-none" /><Skeleton className="h-10 w-full rounded-none" /></div>
      </div>
    </div>
  );

  const completion = [
    p.title,
    p.bio,
    p.city,
    p.categoryIds.length > 0,
    p.skills.length > 0 || p.tools.length > 0,
    p.contacts.length > 0 || p.socials.length > 0,
  ].filter(Boolean).length;
  const completionPct = Math.round((completion / 6) * 100);

  return (
    <div className="mx-auto max-w-5xl py-4">
      <div className="mb-6 border border-border bg-card/80 p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Profile editor</p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Build your freelancer profile</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Add the details clients care about — your role, skills, proof of work, and how to reach you.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center border px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] ${p.published ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-muted/50 text-muted-foreground"}`}>
              {p.published ? "Published" : "Draft / hidden"}
            </span>
            <span className="inline-flex items-center border border-border bg-background px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              {completionPct}% complete
            </span>
          </div>
        </div>
      </div>

      {msg && (
        <div className="mb-4 border border-primary/25 bg-primary/5 px-4 py-3 text-sm font-semibold text-primary">
          {msg}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="!my-0">
            <SectionHead icon={UserRound} title="Basic details" desc="This is what people see first on your profile." />
            <div className="grid gap-x-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Professional title" value={p.title} onChange={(v) => set("title", v)} placeholder="e.g. Frontend Developer / Video Editor" />
              </div>
              <div className="sm:col-span-2">
                <Field label="Biography" value={p.bio} onChange={(v) => set("bio", v)} multiline placeholder="Tell clients what you do, what you're good at, and what kind of work you want." />
              </div>
              <div className="sm:col-span-2">
                <Field label="Profile image URL (HTTPS)" value={p.avatarUrl} onChange={(v) => set("avatarUrl", v)} placeholder="https://..." />
              </div>
              <Field label="City" value={p.city} onChange={(v) => set("city", v)} placeholder="City" />
              <Field label="Country" value={p.country} onChange={(v) => set("country", v)} placeholder="Country" />
            </div>
          </Card>

          <Card className="!my-0">
            <SectionHead icon={Briefcase} title="Professional info" desc="Help clients understand your experience and availability." />
            <div className="grid gap-x-4 sm:grid-cols-2">
              <Field label="Experience (months)" type="number" value={String(p.experienceMonths ?? "")} onChange={(v) => set("experienceMonths", v as never)} placeholder="0" />
              <Field label="Hourly rate (INR, optional)" type="number" value={String(p.hourlyRate ?? "")} onChange={(v) => set("hourlyRate", v as never)} placeholder="e.g. 1500" />
            </div>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold text-muted-foreground">Professional type</p>
                <Chips items={["STUDENT", "FREELANCER", "PROFESSIONAL"]} selected={[p.professionalType]} onSelect={(v) => set("professionalType", v)} />
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold text-muted-foreground">Availability</p>
                <Chips items={["AVAILABLE", "BUSY", "UNAVAILABLE"]} selected={[p.availability]} onSelect={(v) => set("availability", v)} />
              </div>
            </div>
          </Card>

          <Card className="!my-0">
            <SectionHead icon={Sparkles} title="Categories" desc="Choose the areas you work in so people can find you." />
            <Chips items={meta.categories} selected={p.categoryIds} onSelect={toggle} />
            {p.categoryIds.length === 0 && <p className="mt-3 text-xs text-muted-foreground">No categories selected yet.</p>}
          </Card>

          {(
            [
              ["skills", "Skills", "Pick your core skills and set proficiency.", Sparkles],
              ["tools", "Software & technologies", "Add the tools you actually use.", Wrench],
            ] as ["skills" | "tools", string, string, ComponentType<{ className?: string }>][]
          ).map(([k, l, desc, Icon]) => (
            <Card key={k} className="!my-0">
              <SectionHead icon={Icon} title={l} desc={desc} />
              <Chips items={meta[k]} selected={p[k].map((x) => x.id)} onSelect={(id) => toggleExpert(k, id)} />
              {p[k].length > 0 ? (
                <div className="mt-4 space-y-3">
                  {p[k].map((x) => (
                    <div key={x.id} className="border border-border bg-background/60 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-foreground">{meta[k].find((a) => a.id === x.id)?.name || "Selected item"}</p>
                        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Proficiency</span>
                      </div>
                      <div className="mt-2">
                        <Chips
                          items={["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]}
                          selected={[x.proficiency]}
                          onSelect={(v) => set(k, p[k].map((y) => (y.id === x.id ? { ...y, proficiency: v } : y)))}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs text-muted-foreground">No {l.toLowerCase()} selected yet.</p>
              )}
            </Card>
          ))}

          <Card className="!my-0">
            <SectionHead icon={Mail} title="Contact details" desc="Add ways clients can reach you. Control visibility for each." />
            <div className="space-y-3">
              {p.contacts.map((c, i) => (
                <div key={i} className="border border-border bg-background/50 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">Contact {i + 1}</p>
                    <Button secondary title="Remove" onClick={() => remove("contacts", i)} />
                  </div>
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">Type</p>
                  <Chips items={["EMAIL", "PHONE", "WEBSITE"]} selected={[c.kind]} onSelect={(v) => updateItem("contacts", i, "kind", v)} />
                  <Field label="Contact value" value={c.value} onChange={(v) => updateItem("contacts", i, "value", v)} placeholder="email, phone, or URL" />
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">Visibility</p>
                  <Chips items={["PRIVATE", "AUTHENTICATED", "PUBLIC"]} selected={[c.visibility]} onSelect={(v) => updateItem("contacts", i, "visibility", v)} />
                </div>
              ))}
            </div>
            <Button secondary title="Add contact" onClick={() => add("contacts", { kind: "EMAIL", value: "", visibility: "PRIVATE" })} className="mt-4" />
          </Card>

          <Card className="!my-0">
            <SectionHead icon={Globe} title="Social media" desc="Link your public profiles and social presence." />
            <div className="space-y-3">
              {p.socials.map((c, i) => (
                <div key={i} className="border border-border bg-background/50 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">Social link {i + 1}</p>
                    <Button secondary title="Remove" onClick={() => remove("socials", i)} />
                  </div>
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">Platform</p>
                  <Chips
                    items={["Facebook", "X / Twitter", "Telegram", "Instagram", "LinkedIn", "GitHub", "YouTube", "WhatsApp", "Other"]}
                    selected={[c.platform]}
                    onSelect={(v) => updateItem("socials", i, "platform", v)}
                  />
                  <Field label="Profile URL" value={c.url} onChange={(v) => updateItem("socials", i, "url", v)} placeholder="https://..." />
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">Visibility</p>
                  <Chips items={["PRIVATE", "AUTHENTICATED", "PUBLIC"]} selected={[c.visibility]} onSelect={(v) => updateItem("socials", i, "visibility", v)} />
                </div>
              ))}
            </div>
            <Button secondary title="Add social link" onClick={() => add("socials", { platform: "LinkedIn", url: "", visibility: "PRIVATE" })} className="mt-4" />
          </Card>

          <Card className="!my-0">
            <SectionHead icon={ImageIcon} title="Portfolio" desc="Show real work. Add project links and screenshots." />
            <div className="space-y-3">
              {p.portfolios.map((c, i) => (
                <div key={i} className="border border-border bg-background/50 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">Project {i + 1}</p>
                    <Button secondary title="Remove" onClick={() => remove("portfolios", i)} />
                  </div>
                  <div className="grid gap-x-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Field label="Project title" value={c.title || ""} onChange={(v) => updateItem("portfolios", i, "title", v)} placeholder="Project name" />
                    </div>
                    <div className="sm:col-span-2">
                      <Field label="Description" value={c.description || ""} onChange={(v) => updateItem("portfolios", i, "description", v)} multiline placeholder="What did you build or contribute?" />
                    </div>
                    <Field label="Image URL" value={c.imageUrl || ""} onChange={(v) => updateItem("portfolios", i, "imageUrl", v)} placeholder="https://..." />
                    <Field label="Project URL" value={c.projectUrl || ""} onChange={(v) => updateItem("portfolios", i, "projectUrl", v)} placeholder="https://..." />
                  </div>
                </div>
              ))}
            </div>
            <Button secondary title="Add project" onClick={() => add("portfolios", { title: "", description: "", imageUrl: "", projectUrl: "" })} className="mt-4" />
          </Card>
        </div>

        <div className="space-y-4">
          <div className="border border-border bg-card/90 p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Publish status</p>
            <h3 className="mt-2 text-lg font-extrabold tracking-tight text-foreground">{p.published ? "Your profile is live" : "Your profile is hidden"}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {p.published
                ? "Clients can discover your profile in search."
                : "Save as draft while you work. Publish when you're ready."}
            </p>

            <div className="mt-4 border border-border bg-background/60 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-muted-foreground">Completeness</span>
                <span className="font-bold text-foreground">{completionPct}%</span>
              </div>
              <div className="mt-2 h-2 w-full bg-muted">
                <div className="h-full bg-primary transition-all" style={{ width: `${completionPct}%` }} />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                Add title, bio, location, categories, skills/tools, and contact info.
              </p>
            </div>

            <div className="mt-5 space-y-2">
              <Button title={busy ? "Saving..." : "Save and publish"} disabled={busy} onClick={() => save(true)} className="w-full" />
              <Button secondary title={busy ? "Saving..." : "Save as private draft"} disabled={busy} onClick={() => save(false)} className="w-full" />
            </div>

            <div className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
              <p className="flex items-center gap-2"><Save className="size-3.5 text-primary" /> Changes are saved when you click a save button.</p>
              <p className="mt-2 flex items-center gap-2"><Link2 className="size-3.5 text-primary" /> Use full HTTPS URLs for images and links.</p>
            </div>
          </div>

          <div className="border border-border bg-card/70 p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Quick tips</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>• Use a clear title like “UI/UX Designer”.</li>
              <li>• Add 5–10 relevant skills/tools.</li>
              <li>• Keep contact visibility private if needed.</li>
              <li>• Portfolio projects make your profile stronger.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EditProfilePage() {
  return (
    <RequireAuth>
      <EditorInner />
    </RequireAuth>
  );
}
