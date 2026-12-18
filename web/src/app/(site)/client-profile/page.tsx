"use client";

import { useEffect, useState } from "react";
import { Building2, Globe, LoaderCircle, Save, TextAlignStart } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import RequireAuth from "@/components/auth-gate";
import { SettingsLoading, SettingsPage, SettingsSection } from "@/components/settings-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Client = { company: string; description: string; website: string };
const empty = { company: "", description: "", website: "" };

function ClientInner() {
  const { token } = useAuth();
  const [saved, setSaved] = useState<Client>();
  const [draft, setDraft] = useState<Client>(empty);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    api<Client | null>("/client/me", token, "GET", undefined, controller.signal)
      .then(data => {
        if (controller.signal.aborted) return;
        const values = { company: data?.company ?? "", description: data?.description ?? "", website: data?.website ?? "" };
        setSaved(values);
        setDraft(values);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [token, attempt]);

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      await api("/client/me", token, "PUT", draft);
      setSaved(draft);
      setMsg("Company profile saved.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  const changed = saved && (saved.company !== draft.company || saved.website !== draft.website || saved.description !== draft.description);
  return (
    <SettingsPage title="Company profile" actions={saved && (
      <>
        <span role="status" className="mr-auto text-sm wrap-anywhere">{msg}</span>
        <Button variant="outline" className="h-11 px-5" disabled={!changed || busy}
          onClick={() => { setDraft(saved); setMsg(""); }}>Discard</Button>
        <Button type="submit" form="company" className="h-11 px-5" disabled={!changed || busy}>
          {busy ? <LoaderCircle className="animate-spin" /> : <Save />} Save changes
        </Button>
      </>
    )}>
      {!saved ? <SettingsLoading failed={failed} retry={() => { setFailed(false); setAttempt(n => n + 1); }} /> : (
        <form id="company" onChange={() => setMsg("")} onSubmit={e => { e.preventDefault(); if (changed && !busy) save(); }}>
          <fieldset disabled={busy} className="min-w-0">
            <SettingsSection icon={Building2} title="Company name" description="Use the name freelancers will recognize.">
              <Input aria-label="Company name" className="h-12" value={draft.company} maxLength={200}
                onChange={e => setDraft({ ...draft, company: e.target.value })} placeholder="Your company name" />
            </SettingsSection>
            <SettingsSection icon={TextAlignStart} title="About your company" description="Describe your team, what you build and the projects you hire for.">
              <Textarea aria-label="About your company" className="min-h-44 resize-y p-3" value={draft.description} maxLength={3000}
                onChange={e => setDraft({ ...draft, description: e.target.value })} placeholder="What does your company do?" />
              <p className="mt-2 text-right text-xs text-muted-foreground">{draft.description.length} / 3000</p>
            </SettingsSection>
            <SettingsSection icon={Globe} title="Website" description="Include the full link to your company website.">
              <Input aria-label="Website" type="url" pattern="https?://.+" title="Enter a link starting with https:// or http://" maxLength={2000}
                className="h-12" value={draft.website} onChange={e => setDraft({ ...draft, website: e.target.value })} placeholder="https://example.com" />
            </SettingsSection>
          </fieldset>
        </form>
      )}
    </SettingsPage>
  );
}

export default function ClientProfilePage() {
  return <RequireAuth><ClientInner /></RequireAuth>;
}
