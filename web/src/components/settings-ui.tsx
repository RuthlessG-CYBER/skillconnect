import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function SettingsPage({ title, scrollKey, status, navigation, actions, children }: {
  title: string;
  scrollKey?: string;
  status?: ReactNode;
  navigation?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full min-w-0 flex-col bg-white">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted px-4 py-4 sm:px-6 lg:px-8">
        <h1 className="text-xl font-semibold tracking-tight sm:text-[26px]">{title}</h1>
        {status}
      </div>
      {navigation}
      <div key={scrollKey} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 lg:px-8">
        {children}
      </div>
      {actions && (
        <div className="flex max-h-[40%] shrink-0 flex-wrap items-center justify-end gap-3 overflow-auto border-t px-4 py-3 sm:px-6 lg:px-8">
          {actions}
        </div>
      )}
    </div>
  );
}

export function SettingsSection({ icon: Icon, title, description, children }: {
  icon: LucideIcon;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-4 border-b py-6 last:border-0 md:grid-cols-[minmax(190px,30%)_minmax(0,1fr)] md:gap-8 md:py-8">
      <div>
        <h2 className="flex items-center gap-2.5 text-base font-semibold tracking-tight"><Icon size={18} />{title}</h2>
        {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground md:pl-7">{description}</p>}
      </div>
      <div className="min-w-0 max-w-3xl [&>label:first-child]:mt-0 [&>label:last-child]:mb-0">{children}</div>
    </section>
  );
}

export function SettingsLoading({ failed, retry }: { failed: boolean; retry: () => void }) {
  if (failed) return (
    <p role="alert" className="py-10 text-center">Couldn’t load your details. <button onClick={retry} className="font-semibold underline">Retry</button></p>
  );
  return (
    <div role="status" className="divide-y">
      <span className="sr-only">Loading details</span>
      {[1, 2, 3].map(n => (
        <div key={n} className="grid gap-4 py-8 md:grid-cols-[30%_1fr]">
          <Skeleton className="h-5 w-40" /><Skeleton className="h-12 max-w-3xl" />
        </div>
      ))}
    </div>
  );
}
