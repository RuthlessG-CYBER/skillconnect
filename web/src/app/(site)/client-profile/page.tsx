"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import RequireAuth from "@/components/auth-gate";
import { Button, Card, Field } from "@/components/site-ui";
import { Skeleton } from "@/components/ui/skeleton";

type Client = { company: string; description: string; website: string };

function ClientInner() {
  const { token } = useAuth();
  const [c, setC] = useState<Client>({ company: "", description: "", website: "" });
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!token) return;
    api<Client | null>("/client/me", token)
      .then((d) => {
        if (d) setC({ company: d.company || "", description: d.description || "", website: d.website || "" });
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [token]);

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      await api("/client/me", token, "PUT", c);
      setMsg("Client profile saved.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  if (!loaded) return (
    <div className="mx-auto max-w-5xl py-4 space-y-4">
      <Skeleton className="h-4 w-24 rounded-none" />
      <Skeleton className="h-10 w-56 rounded-none" />
      <div className="border border-border bg-card/90 p-5 space-y-3"><Skeleton className="h-4 w-32 rounded-none" /><Skeleton className="h-10 w-full rounded-none" /><Skeleton className="h-24 w-full rounded-none" /><Skeleton className="h-10 w-full rounded-none" /></div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl py-4">
      <div className="mb-6 border border-border bg-card/80 p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Client profile</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Company profile</h1>
        <p className="mt-2 text-sm text-muted-foreground">Add your company details so freelancers know who they’re talking to.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card className="!my-0">
          <Field label="Company name" value={c.company} onChange={(v) => setC({ ...c, company: v })} placeholder="Your company name" />
          <Field label="About your company" value={c.description} onChange={(v) => setC({ ...c, description: v })} multiline placeholder="What does your company do?" />
          <Field label="Website (https://…)" value={c.website} onChange={(v) => setC({ ...c, website: v })} placeholder="https://..." />
          {msg && <p className="mt-2 border border-primary/20 bg-primary/5 px-3 py-2 text-sm font-semibold text-primary">{msg}</p>}
          <div className="mt-4">
            <Button title={busy ? "Saving..." : "Save client profile"} onClick={save} disabled={busy} />
          </div>
        </Card>
        <div className="border border-border bg-card/70 p-5 h-fit">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Tip</p>
          <p className="mt-3 text-sm text-muted-foreground">A clear company profile builds trust when you message freelancers.</p>
        </div>
      </div>
    </div>
  );
}

export default function ClientProfilePage() {
  return (
    <RequireAuth>
      <ClientInner />
    </RequireAuth>
  );
}
