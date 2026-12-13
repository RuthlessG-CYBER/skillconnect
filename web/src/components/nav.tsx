"use client";
/* eslint-disable react-hooks/set-state-in-effect -- mounted flag on mount */

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, LogOut, User, Settings, MessageSquare, Bookmark, Compass, ChevronDown } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

const links = [
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/bookmarks", label: "Saved", icon: Bookmark },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/account", label: "Account", icon: Settings },
];

export default function Nav() {
  const { token, user, signOut, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSignOut = () => {
    signOut();
    router.push("/");
  };

  const initials = (user?.name || "S")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const authed = mounted && !loading && !!token;
  const showSkeleton = !mounted || loading;

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="h-0.5 w-full bg-[linear-gradient(90deg,oklch(0.32_0.1_20)_0%,oklch(0.58_0.14_35)_50%,oklch(0.32_0.1_20)_100%)]" />
      <div className="mx-auto flex w-full max-w-none items-center gap-3 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-3">
          {authed && (
            <Sheet>
              <SheetTrigger
                render={<Button variant="ghost" size="icon" className="md:hidden rounded-none border border-border/60 bg-background/60" aria-label="Open menu" />}
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 rounded-none p-0">
                <SheetHeader className="border-b border-border px-5 py-4">
                  <SheetTitle className="text-left">
                    <span className="inline-flex items-center gap-2">
                      <span className="inline-flex size-7 items-center justify-center bg-primary text-xs font-extrabold text-primary-foreground">S</span>
                      <span className="text-base font-extrabold tracking-tight text-foreground">Skill<span className="text-primary">Connect</span></span>
                    </span>
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-1 p-3">
                  {links.map((l) => {
                    const Icon = l.icon;
                    const active = pathname.startsWith(l.href);
                    return (
                      <SheetClose
                        key={l.href}
                        nativeButton={false}
                        render={<Link href={l.href} />}
                        className={`flex items-center gap-3 px-3 py-3 text-sm font-semibold transition-colors ${
                          active
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                        }`}
                      >
                        <Icon className="size-4" />
                        {l.label}
                      </SheetClose>
                    );
                  })}
                </nav>
                <div className="mt-auto border-t border-border p-4">
                  <div className="mb-4 flex items-center gap-3">
                    <Avatar className="size-10 rounded-none">
                      <AvatarFallback className="rounded-none bg-primary/10 text-primary text-xs font-bold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{user?.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user?.roles?.join(", ")}</p>
                    </div>
                  </div>
                  <SheetClose
                    render={<Button variant="outline" className="w-full justify-start rounded-none" />}
                    onClick={handleSignOut}
                  >
                    <LogOut className="size-4" />
                    Sign out
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
          )}

          <Link href={authed ? "/discover" : "/"} className="group flex items-center gap-2.5">
            <span className="inline-flex size-9 items-center justify-center bg-primary text-sm font-extrabold text-primary-foreground shadow-[3px_3px_0_0_rgba(23,43,54,0.12)] transition-transform group-hover:-translate-y-px">
              S
            </span>
            <div className="leading-none">
              <span className="block text-lg font-extrabold tracking-tight text-foreground">
                Skill<span className="text-primary">Connect</span>
              </span>
              <span className="hidden text-[9px] font-bold uppercase tracking-[0.18em] text-muted-foreground sm:block">
                Talent marketplace
              </span>
            </div>
          </Link>
        </div>

        <nav className="hidden flex-1 items-center gap-1 md:flex md:pl-4">
          {authed &&
            links.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`relative px-3 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {l.label}
                  {active && <span className="absolute inset-x-3 -bottom-[13px] h-0.5 bg-primary" />}
                </Link>
              );
            })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {showSkeleton ? (
            <Skeleton className="h-10 w-28 rounded-none" />
          ) : token ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="inline-flex h-10 items-center gap-2 border border-border/80 bg-background/70 px-2 pr-3 text-left transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                    aria-label="Open account menu"
                  />
                }
              >
                <Avatar className="size-7 rounded-none border border-primary/15">
                  <AvatarFallback className="rounded-none bg-primary/10 text-primary text-[11px] font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden min-w-0 sm:block">
                  <span className="block max-w-28 truncate text-sm font-semibold leading-tight text-foreground">{user?.name}</span>
                  <span className="block max-w-28 truncate text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Account</span>
                </span>
                <ChevronDown className="size-4 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 rounded-none border-border/80 p-1">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-3 py-2">
                    <p className="text-sm font-semibold text-foreground">{user?.name}</p>
                    <p className="text-xs font-normal text-muted-foreground">{user?.roles?.join(", ")}</p>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/account")} className="rounded-none px-3 py-2">
                  <User className="size-4" />
                  Account
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/edit-profile")} className="rounded-none px-3 py-2">
                  <Settings className="size-4" />
                  Edit profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="rounded-none px-3 py-2 text-destructive focus:text-destructive">
                  <LogOut className="size-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" render={<Link href="/login" />} className="hidden rounded-none sm:inline-flex">
                Sign in
              </Button>
              <Button render={<Link href="/login?mode=register" />} className="rounded-none">
                Get started
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
