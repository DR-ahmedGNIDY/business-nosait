import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function hrefFor(pathname: string, params: Record<string, string>, page: number) {
  const sp = new URLSearchParams(params);
  sp.set("page", String(page));
  return `${pathname}?${sp.toString()}`;
}

/**
 * One numbered button per page overflows a phone screen as soon as there are
 * more than a handful of pages, so mobile gets a prev / position / next
 * control with 44px targets instead. The numbered list returns at `lg`.
 */
export function Pagination({
  pathname,
  params,
  page,
  pages,
}: {
  pathname: string;
  params: Record<string, string>;
  page: number;
  pages: number;
}) {
  if (pages <= 1) return null;

  const prev = Math.max(1, page - 1);
  const next = Math.min(pages, page + 1);

  return (
    <div className="mt-4">
      {/* Mobile */}
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <Link
          href={hrefFor(pathname, params, prev)}
          aria-disabled={page === 1}
          className={cn("flex-1", page === 1 && "pointer-events-none opacity-40")}
        >
          <Button variant="outline" className="h-11 w-full">
            <ChevronLeft className="h-4 w-4 rtl:hidden" />
            <ChevronRight className="hidden h-4 w-4 rtl:block" />
          </Button>
        </Link>
        <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
          {page} / {pages}
        </span>
        <Link
          href={hrefFor(pathname, params, next)}
          aria-disabled={page === pages}
          className={cn("flex-1", page === pages && "pointer-events-none opacity-40")}
        >
          <Button variant="outline" className="h-11 w-full">
            <ChevronRight className="h-4 w-4 rtl:hidden" />
            <ChevronLeft className="hidden h-4 w-4 rtl:block" />
          </Button>
        </Link>
      </div>

      {/* Desktop */}
      <div className="hidden items-center justify-center gap-1 lg:flex">
        {Array.from({ length: pages }).map((_, i) => {
          const p = i + 1;
          return (
            <Link key={p} href={hrefFor(pathname, params, p)}>
              <Button variant={p === page ? "default" : "outline"} size="sm">
                {p}
              </Button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
