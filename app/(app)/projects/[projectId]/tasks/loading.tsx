import { Skeleton } from "@/components/ui/feedback";

export default function TasksLoading() {
  return (
    <div className="space-y-5">
      <div>
        <Skeleton className="mb-3 h-3 w-24" />
        <Skeleton className="mb-2 h-7 w-56" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-9 w-56 rounded-xl" />
        <Skeleton className="h-9 w-36 rounded-xl" />
        <Skeleton className="h-9 w-36 rounded-xl" />
      </div>
      <div className="grid gap-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, column) => (
          <div key={column} className="surface-card p-3">
            <Skeleton className="mb-3 h-3 w-24" />
            <div className="space-y-2">
              {Array.from({ length: 2 }).map((__, row) => (
                <div key={row} className="rounded-xl border border-line p-3">
                  <Skeleton className="mb-2 h-3 w-4/5" />
                  <Skeleton className="h-2.5 w-1/2" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
