import { Skeleton } from "@/components/ui/misc";

/**
 * Placeholder shaped like a list page — header, toolbar, then rows. The
 * dashboard-shaped fallback in (app)/loading.tsx flashes four stat tiles and a
 * chart before a list appears, which reads as the wrong page loading.
 */
export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-11 w-28" />
        <Skeleton className="h-11 w-32" />
      </div>
      <Skeleton className="h-11 w-full" />
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex min-h-[64px] items-center gap-3 px-4 py-3">
            <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
            <Skeleton className="h-5 w-16 shrink-0 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
