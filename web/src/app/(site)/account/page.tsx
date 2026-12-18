"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useConfirmSignOut } from "@/components/sign-out-dialog";
import { Ban, BriefcaseBusiness, ChevronRight, Contact, LogOut, Shield, UserRound } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Block, User } from "@/lib/types";
import RequireAuth from "@/components/auth-gate";
import { Avatar } from "@/components/site-ui";
import { Button } from "@/components/ui/button";
import { SettingsLoading, SettingsPage, SettingsSection } from "@/components/settings-ui";

function AccountInner() {
  const { token } = useAuth();
  const confirmSignOut = useConfirmSignOut();
  const [me, setMe] = useState<User>();
  const [blocks, setBlocks] = useState<Block[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    Promise.all([
      api<User>("/me", token, "GET", undefined, controller.signal),
      api<Block[]>("/blocks", token, "GET", undefined, controller.signal).catch(() => null),
    ]).then(([user, blocked]) => {
      if (controller.signal.aborted) return;
      setMe(user);
      setBlocks(blocked);
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [token, attempt]);

  async function unblock(id: string) {
    setPending(id);
    setError("");
    try {
      await api("/blocks/" + id, token, "DELETE");
      setBlocks(b => b?.filter(x => x.blockedId !== id) ?? null);
    } catch {
      setError("Couldn’t unblock this user. Try again.");
    } finally {
      setPending("");
    }
  }

  const links = [
    { href: "/edit-profile", label: "Freelancer profile", icon: UserRound },
    { href: "/client-profile", label: "Company profile", icon: BriefcaseBusiness },
  ];
  if (me?.roles.includes("ADMIN")) links.push({ href: "/admin", label: "Moderation & reports", icon: Shield });

  return (
    <SettingsPage title="Account settings">
      {!me ? <SettingsLoading failed={failed} retry={() => { setFailed(false); setAttempt(n => n + 1); }} /> : (
        <>
          <SettingsSection icon={UserRound} title="Your account">
            <div className="flex items-center gap-4">
              <Avatar name={me.name} url={me.avatarUrl} size={64} />
              <div className="min-w-0 wrap-anywhere">
                <p className="text-lg font-semibold">{me.name}</p>
                <p className="text-sm text-muted-foreground capitalize">{me.roles.join(" · ").toLowerCase()}</p>
              </div>
            </div>
          </SettingsSection>
          <SettingsSection icon={Contact} title="Workspace" description="Manage your profiles and workspace access.">
            <div className="-my-3 divide-y">
              {links.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className="flex items-center gap-3 py-4 font-medium hover:underline">
                  <Icon size={17} />{label}<ChevronRight className="ml-auto" size={17} />
                </Link>
              ))}
            </div>
          </SettingsSection>
          <SettingsSection icon={Ban} title={blocks ? `Blocked users (${blocks.length})` : "Blocked users"}>
            {!blocks && (
              <p role="alert">Couldn’t load blocked users. <button className="underline" onClick={() => setAttempt(n => n + 1)}>Retry</button></p>
            )}
            {blocks?.length === 0 && <p className="text-muted-foreground">You haven’t blocked anyone.</p>}
            <div className="divide-y">
              {blocks?.map(({ blockedId, blocked }) => (
                <div key={blockedId} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Avatar name={blocked.name} url={blocked.avatarUrl} size={40} />
                  <span className="min-w-0 flex-1 font-medium wrap-anywhere">{blocked.name}</span>
                  <Button variant="outline" className="h-11 px-4" disabled={!!pending} onClick={() => unblock(blockedId)}>
                    {pending === blockedId ? "Unblocking…" : "Unblock"}
                  </Button>
                </div>
              ))}
            </div>
            {error && <p role="alert" className="mt-3">{error}</p>}
          </SettingsSection>
          <SettingsSection icon={LogOut} title="Session" description="Sign out on this device.">
            <Button className="h-11 px-5" onClick={confirmSignOut}><LogOut /> Sign out</Button>
          </SettingsSection>
        </>
      )}
    </SettingsPage>
  );
}

export default function AccountPage() {
  return <RequireAuth><AccountInner /></RequireAuth>;
}
