import React from "react";

export function CardSkeleton({ aspectClass = "aspect-[16/10]" }: { aspectClass?: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className={`skeleton w-full ${aspectClass}`} />
      <div className="space-y-3 p-5">
        <div className="skeleton h-4 w-28 rounded-full" />
        <div className="skeleton h-5 w-4/5 rounded-lg" />
        <div className="space-y-2">
          <div className="skeleton h-3.5 w-full rounded-md" />
          <div className="skeleton h-3.5 w-2/3 rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function CardGridSkeleton({
  count = 3,
  columnsClass = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
}: {
  count?: number;
  columnsClass?: string;
}) {
  return (
    <div className={`grid gap-6 ${columnsClass}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <CardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function ListRowSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4"
        >
          <div className="skeleton h-16 w-16 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2.5">
            <div className="skeleton h-4 w-1/2 rounded-md" />
            <div className="skeleton h-3.5 w-3/4 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}
