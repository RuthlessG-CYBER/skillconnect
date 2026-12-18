"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bookmark, BriefcaseBusiness, Compass, LogOut, Mail, Menu, MessagesSquare, Search, Settings, Shield, UserRound } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/site-ui";
import { SignOutDialog, useConfirmSignOut } from "./sign-out-dialog";
import Brand from "./brand";

const groups = [
  ["Marketplace", [
    ["/discover", "Discover talent", Compass],
    ["/bookmarks", "Saved freelancers", Bookmark],
    ["/messages", "Messages", MessagesSquare],
  ]],
  ["My account", [
    ["/edit-profile", "Freelancer profile", UserRound],
    ["/client-profile", "Company profile", BriefcaseBusiness],
    ["/account", "Account settings", Settings],
  ]],
  ["Administration", [["/admin", "Moderation & reports", Shield]]],
] as const;

function Navigation({ mobile = false }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const confirmSignOut = useConfirmSignOut();
  return (
    <>
      <nav aria-label="Workspace" className="space-y-10 pt-6 pb-0 pr-4">
        {groups.map(([title, links]) => {
          if (title === "Administration" && !user?.roles.includes("ADMIN")) return null;
          return (
            <div key={title}>
              <p className="mb-3 px-6 text-xs font-medium text-muted-foreground">{title}</p>
              {links.map(([href, label, Icon]) => {
                const active = pathname.startsWith(href) || (href === "/discover" && pathname.startsWith("/profiles/"));
                const link = <Link key={href} href={href} aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-r-[3px] pl-6 pr-1 font-medium ${active ? "bg-[#202020] text-white" : "hover:bg-muted"}`}>
                  <Icon size={18} strokeWidth={1.6} />{label}
                </Link>;
                return mobile ? <SheetClose key={href} nativeButton={false} render={link} /> : link;
              })}
            </div>
          );
        })}
      </nav>
      <button className="flex min-h-11 items-center gap-3 px-6 font-medium hover:text-primary"
        onClick={confirmSignOut}>
        <LogOut size={18} /> Sign out
      </button>
    </>
  );
}

export default function Nav({ children }: { children: React.ReactNode }) {
  return <SignOutDialog><Workspace>{children}</Workspace></SignOutDialog>;
}

function Workspace({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();
  const confirmSignOut = useConfirmSignOut();
  const router = useRouter();
  if (pathname === "/") return children;
  const talentList = pathname === "/discover" || pathname === "/bookmarks";
  const fullHeight = talentList || ["/edit-profile", "/client-profile", "/account"].includes(pathname) || pathname.startsWith("/messages");
  return (
    <div className={`bg-white ${fullHeight ? "grid h-dvh grid-cols-1 grid-rows-[auto_minmax(0,1fr)]" : "min-h-dvh"} ${collapsed ? "" : "lg:pl-[max(220px,15.625vw)]"}`}>
      {!collapsed && <aside className="fixed inset-y-0 left-0 hidden w-[max(220px,15.625vw)] flex-col overflow-auto bg-white lg:flex">
        <div className="flex h-[72px] shrink-0 items-center px-6"><Brand /></div>
        <Navigation />
      </aside>}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 bg-white px-4 sm:gap-4 sm:px-6 lg:h-[72px] lg:-ml-3 lg:pl-0 lg:pr-6">
        <Button variant="ghost" size="icon" aria-label="Toggle sidebar" aria-expanded={!collapsed}
          className="hidden size-11 lg:flex" onClick={() => setCollapsed(!collapsed)}><Menu /></Button>
        <Sheet>
          <SheetTrigger render={<Button className="size-11 lg:hidden" variant="ghost" size="icon" aria-label="Open menu" />}><Menu /></SheetTrigger>
          <SheetContent side="left" className="w-72 gap-0 overflow-auto bg-white p-0">
            <SheetTitle className="px-6 pt-6">SkillConnect</SheetTitle>
            <Navigation mobile />
          </SheetContent>
        </Sheet>
        <div className="lg:hidden"><Brand /></div>
        {collapsed && <div className="hidden lg:block"><Brand /></div>}
        {!talentList && <form role="search" className="hidden h-11 min-w-0 max-w-[460px] flex-1 items-center rounded-md border md:flex"
          onSubmit={e => {
            e.preventDefault();
            const query = String(new FormData(e.currentTarget).get("q") ?? "").trim();
            router.push("/discover?q=" + encodeURIComponent(query));
          }}>
          <input name="q" aria-label="Search talent" className="h-full min-w-0 flex-1 px-4" placeholder="What service are you looking for today?" />
          <button aria-label="Search" className="grid size-11 place-items-center"><Search size={18} /></button>
        </form>}
        <div className="ml-auto flex items-center">
          <Link aria-label="Messages" href="/messages" className="hidden size-11 place-items-center hover:text-primary sm:grid"><Mail size={19} /></Link>
          <Link aria-label="Saved freelancers" href="/bookmarks" className="hidden size-11 place-items-center hover:text-primary sm:grid"><Bookmark size={19} /></Link>
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="Account menu" className="ml-2 grid size-11 place-items-center"><Avatar name={user?.name} size={40} /></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <p className="truncate px-3 py-2 font-semibold">{user?.name}</p>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/account")}><Settings />Account settings</DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/edit-profile")}><UserRound />Edit profile</DropdownMenuItem>
              <DropdownMenuItem onClick={confirmSignOut}><LogOut />Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main className={fullHeight
        ? "min-h-0 overflow-hidden border-t lg:border-l"
        : "workspace min-h-[calc(100dvh-9rem)] bg-background p-4 sm:p-6 lg:mr-6 lg:rounded-[4px] lg:p-8"
      }>
        {children}
      </main>
      {!fullHeight && <footer className="flex h-[72px] items-center justify-between px-5 text-xs text-muted-foreground sm:px-10 lg:mr-6">
        <span>© 2026 SkillConnect<span className="hidden sm:inline">. All rights reserved.</span></span>
        <div className="flex gap-3"><span className="border px-3 py-1">INR ₹</span><span className="border px-3 py-1">English</span></div>
      </footer>}
    </div>
  );
}
