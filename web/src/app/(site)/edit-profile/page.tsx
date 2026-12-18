"use client";
import { useEffect, useState } from "react";
import { Briefcase, Globe, Image as ImageIcon, Mail, Sparkles, UserRound, Wrench } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Metadata, ProfileSummary } from "@/lib/types";
import RequireAuth from "@/components/auth-gate";
import { Avatar, Button, Chips, Field } from "@/components/site-ui";
import { SettingsLoading, SettingsPage, SettingsSection } from "@/components/settings-ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

function EditorInner() {
  const { token, user } = useAuth();
  const [queries, setQueries] = useState({ skills: "", tools: "" });
  const [meta, setMeta] = useState<Metadata>({ categories: [], skills: [], tools: [] });
  const [p, setP] = useState<Draft>(empty);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [tab, setTab] = useState("Details");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    Promise.all([
      api<Metadata>("/metadata", token, "GET", undefined, controller.signal),
      api<ProfileSummary | null>("/profile/me", token, "GET", undefined, controller.signal),
    ]).then(([metadata, d]) => {
      if (controller.signal.aborted) return;
      setMeta(metadata);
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
      setLoaded(true);
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [token, attempt]);

  const set = <K extends keyof Draft>(key: K, val: Draft[K]) => {
    setMsg("");
    setP(old => ({ ...old, [key]: val }));
  };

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
    if (p.title.trim().length < 2) {
      setTab("Details");
      setMsg("Enter a professional title of at least two characters.");
      return;
    }
    if (published && (!p.categoryIds.length || (!p.skills.length && !p.tools.length))) {
      setTab("Expertise");
      setMsg("Select a category and at least one skill or tool to publish.");
      return;
    }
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
      setMsg(published ? "Profile published." : "Draft saved privately.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  if (!loaded) return (
    <SettingsPage title="Freelancer profile">
      <SettingsLoading failed={failed} retry={() => { setFailed(false); setAttempt(n => n + 1); }} />
    </SettingsPage>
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
    <Tabs value={tab} onValueChange={value => setTab(String(value))} className="h-full">
      <SettingsPage title="Freelancer profile" scrollKey={tab} status={
        <div className="flex items-center gap-3 text-xs sm:text-sm">
          <span className="font-medium">{p.published ? "Published" : "Private draft"}</span>
          <div role="progressbar" aria-label="Profile completeness" aria-valuenow={completionPct} className="hidden h-1.5 w-24 bg-neutral-200 sm:block">
            <div className="h-full bg-primary" style={{ width: completionPct + "%" }} />
          </div>
          <span className="text-muted-foreground">{completionPct}% complete</span>
        </div>
      } navigation={
        <div className="shrink-0 border-b px-2 sm:px-6 lg:px-8">
          <TabsList aria-label="Profile sections" variant="line" className="w-full gap-0 p-0 group-data-horizontal/tabs:h-12 sm:w-fit sm:gap-5">
            {["Details", "Expertise", "Portfolio", "Contact"].map(label => (
              <TabsTrigger key={label} value={label} className="px-1 text-xs group-data-horizontal/tabs:after:bottom-0 sm:px-2 sm:text-sm">{label}</TabsTrigger>
            ))}
          </TabsList>
        </div>
      } actions={
        <>
          <span role="status" className="mr-auto text-sm wrap-anywhere">{msg}</span>
          <Button secondary title={p.published ? "Save & hide" : "Save draft"} disabled={busy} onClick={() => save(false)} className="px-3" />
          <Button title={busy ? "Saving…" : p.published ? "Save changes" : "Publish profile"} disabled={busy} onClick={() => save(true)} className="px-4" />
        </>
      }>
        <fieldset className="min-w-0" disabled={busy}>
          <TabsContent value="Details">
            <SettingsSection icon={UserRound} title="Basic details" description="Introduce yourself to potential clients.">
              <div className="flex items-center gap-4">
                <Avatar name={user?.name} url={p.avatarUrl || undefined} size={64} />
                <div className="min-w-0 flex-1">
                  <Field label="Profile image URL (HTTPS)" value={p.avatarUrl} onChange={v => set("avatarUrl", v)} placeholder="https://…" />
                </div>
              </div>
              <div className="grid gap-x-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="Professional title" value={p.title} onChange={(v) => set("title", v)} placeholder="e.g. Frontend Developer / Video Editor" />
                </div>
                <div className="sm:col-span-2">
                  <Field label="Biography" value={p.bio} onChange={(v) => set("bio", v)} multiline placeholder="Tell clients what you do, what you're good at, and what kind of work you want." />
                </div>
                <Field label="City" value={p.city} onChange={(v) => set("city", v)} placeholder="City" />
                <Field label="Country" value={p.country} onChange={(v) => set("country", v)} placeholder="Country" />
              </div>
            </SettingsSection>

            <SettingsSection icon={Briefcase} title="Professional info" description="Help clients understand your experience and availability.">
              <div className="grid gap-x-4 sm:grid-cols-2">
                <Field label="Experience (months)" type="number" value={String(p.experienceMonths ?? "")} onChange={(v) => set("experienceMonths", v)} placeholder="0" />
                <Field label="Hourly rate (INR, optional)" type="number" value={String(p.hourlyRate ?? "")} onChange={(v) => set("hourlyRate", v)} placeholder="e.g. 1500" />
              </div>
              <div className="mt-2 grid gap-4 xl:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">Professional type</p>
                  <Chips items={["STUDENT", "FREELANCER", "PROFESSIONAL"]} selected={[p.professionalType]} onSelect={(v) => set("professionalType", v)} />
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">Availability</p>
                  <Chips items={["AVAILABLE", "BUSY", "UNAVAILABLE"]} selected={[p.availability]} onSelect={(v) => set("availability", v)} />
                </div>
              </div>
            </SettingsSection>
          </TabsContent>
          <TabsContent value="Expertise">
            <SettingsSection icon={Sparkles} title="Categories" description="Choose the areas you work in so people can find you.">
              <Chips items={meta.categories} selected={p.categoryIds} onSelect={toggle} />
              {p.categoryIds.length === 0 && <p className="mt-3 text-xs text-muted-foreground">No categories selected yet.</p>}
            </SettingsSection>

            {(
              [
                ["skills", "Skills", "Pick your core skills and set proficiency.", Sparkles],
                ["tools", "Software & technologies", "Select the tools you use for work.", Wrench],
              ] as const
            ).map(([k, l, desc, Icon]) => (
              <SettingsSection key={k} icon={Icon} title={l} description={desc}>
                <input type="search" aria-label={`Search ${l}`} placeholder={`Search ${l.toLowerCase()}`}
                  className="mb-2 h-11 w-full rounded-md border border-input bg-white px-3" value={queries[k]}
                  onChange={e => setQueries({ ...queries, [k]: e.target.value })} />
                <Chips items={meta[k].filter(item => item.name.toLowerCase().includes(queries[k].trim().toLowerCase()))} selected={p[k].map((x) => x.id)} onSelect={(id) => toggleExpert(k, id)} />
                {p[k].length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {p[k].map((x) => (
                      <div key={x.id} className="border-t py-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-foreground">{meta[k].find((a) => a.id === x.id)?.name || "Selected item"}</p>
                          <span className="text-sm font-semibold text-muted-foreground">Proficiency</span>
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
              </SettingsSection>
            ))}
          </TabsContent>
          <TabsContent value="Portfolio">
            <SettingsSection icon={ImageIcon} title="Portfolio" description="Show real work. Add project links and screenshots.">
              <div className="space-y-3">
                {p.portfolios.map((c, i) => (
                  <div key={i} className="border-t py-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-xs font-bold text-muted-foreground">Project {i + 1}</p>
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
            </SettingsSection>
          </TabsContent>
          <TabsContent value="Contact">
            <SettingsSection icon={Mail} title="Contact details" description="Add ways clients can reach you. Control visibility for each.">
              <div className="space-y-3">
                {p.contacts.map((c, i) => (
                  <div key={i} className="border-t py-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-xs font-bold text-muted-foreground">Contact {i + 1}</p>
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
            </SettingsSection>

            <SettingsSection icon={Globe} title="Social media" description="Link your public profiles and social presence.">
              <div className="space-y-3">
                {p.socials.map((c, i) => (
                  <div key={i} className="border-t py-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-xs font-bold text-muted-foreground">Social link {i + 1}</p>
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
            </SettingsSection>
          </TabsContent>
        </fieldset>
      </SettingsPage>
    </Tabs>
  );
}

export default function EditProfilePage() {
  return (
    <RequireAuth>
      <EditorInner />
    </RequireAuth>
  );
}
