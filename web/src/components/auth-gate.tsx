"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !token) router.replace("/login");
  }, [loading, token, router]);

  if (loading || !token) {
    return (
      <div className="space-y-4 py-8" aria-busy="true" aria-label="Loading">
        <div className="border border-border bg-card/90 p-5">
          <div className="flex items-center gap-4">
            <Skeleton className="size-14 rounded-none" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-40 rounded-none" />
              <Skeleton className="h-4 w-24 rounded-none" />
            </div>
          </div>
        </div>
        <div className="border border-border bg-card/90 p-5 space-y-3">
          <Skeleton className="h-4 w-32 rounded-none" />
          <Skeleton className="h-4 w-full rounded-none" />
          <Skeleton className="h-4 w-5/6 rounded-none" />
          <Skeleton className="h-4 w-2/3 rounded-none" />
        </div>
        <div className="border border-border bg-card/90 p-5 space-y-3">
          <Skeleton className="h-4 w-28 rounded-none" />
          <Skeleton className="h-10 w-full rounded-none" />
          <Skeleton className="h-10 w-full rounded-none" />
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
