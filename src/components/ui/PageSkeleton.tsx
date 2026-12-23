import React from "react";

interface PageSkeletonProps {
  variant?: "dashboard" | "table" | "cards";
}

export const PageSkeleton: React.FC<PageSkeletonProps> = ({ variant = "cards" }) => {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading content">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-64 bg-carbon-800 rounded-lg" />
          <div className="h-3.5 w-80 max-w-full bg-carbon-850 rounded-md" />
        </div>
        <div className="h-9 w-36 bg-carbon-800 rounded-xl" />
      </div>

      {variant === "dashboard" && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-32 rounded-2xl bg-carbon-850 border border-hairline p-5 space-y-4"
              >
                <div className="h-3 w-28 bg-carbon-800 rounded" />
                <div className="h-7 w-24 bg-carbon-800 rounded" />
                <div className="h-2.5 w-36 bg-carbon-900 rounded" />
              </div>
            ))}
          </div>
          <div className="h-56 rounded-2xl bg-carbon-850 border border-hairline" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-64 rounded-2xl bg-carbon-850 border border-hairline" />
            <div className="h-64 rounded-2xl bg-carbon-850 border border-hairline" />
          </div>
        </>
      )}

      {variant === "table" && (
        <>
          <div className="h-14 rounded-2xl bg-carbon-850 border border-hairline" />
          <div className="rounded-2xl bg-carbon-850 border border-hairline overflow-hidden">
            <div className="h-10 bg-carbon-900/70 border-b border-hairline" />
            <div className="divide-y divide-hairline">
              {[1, 2, 3, 4, 5].map((row) => (
                <div key={row} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-carbon-800" />
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-32 bg-carbon-800 rounded" />
                      <div className="h-2.5 w-24 bg-carbon-900 rounded" />
                    </div>
                  </div>
                  <div className="hidden sm:block h-3 w-24 bg-carbon-800 rounded" />
                  <div className="hidden md:block h-5 w-20 bg-carbon-800 rounded-full" />
                  <div className="h-7 w-20 bg-carbon-800 rounded-lg" />
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {variant === "cards" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((card) => (
            <div
              key={card}
              className="h-52 rounded-2xl bg-carbon-850 border border-hairline p-6 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-carbon-800" />
                <div className="space-y-2">
                  <div className="h-4 w-40 bg-carbon-800 rounded" />
                  <div className="h-3 w-28 bg-carbon-900 rounded" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="h-14 rounded-xl bg-carbon-900" />
                <div className="h-14 rounded-xl bg-carbon-900" />
              </div>
              <div className="h-8 rounded-xl bg-carbon-900" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
