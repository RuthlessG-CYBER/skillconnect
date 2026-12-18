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
        <div className="border-t py-6">
          <div className="flex items-center gap-4">
            <Skeleton className="size-14 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-40 rounded-xl" />
              <Skeleton className="h-4 w-24 rounded-xl" />
            </div>
          </div>
        </div>
        <div className="border-t py-6 space-y-3">
          <Skeleton className="h-4 w-32 rounded-xl" />
          <Skeleton className="h-4 w-full rounded-xl" />
          <Skeleton className="h-4 w-5/6 rounded-xl" />
          <Skeleton className="h-4 w-2/3 rounded-xl" />
        </div>
        <div className="border-t py-6 space-y-3">
          <Skeleton className="h-4 w-28 rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
