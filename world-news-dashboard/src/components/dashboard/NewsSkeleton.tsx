import React from 'react';
import { Skeleton } from '../ui/skeleton';

export function NewsSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading news articles">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="rounded-xl border border-border overflow-hidden">
          <Skeleton className="h-48 w-full rounded-none" />
          <div className="p-5 space-y-3">
            <div className="flex justify-between"><Skeleton className="h-5 w-20" /><Skeleton className="h-4 w-16" /></div>
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-9 w-full mt-4" />
          </div>
        </div>
      ))}
    </div>
  );
}
