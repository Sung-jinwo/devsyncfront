import { Skeleton } from "@/components/ui/feedback";

export default function TaskDetailLoading() {
  return (
    <div className="space-y-5">
      <div>
        <Skeleton className="mb-3 h-3 w-28" />
        <Skeleton className="mb-2 h-7 w-2/3" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <div className="surface-card p-5">
            <Skeleton className="mb-4 h-4 w-32" />
            <Skeleton className="mb-2 h-3 w-full" />
            <Skeleton className="mb-2 h-3 w-5/6" />
            <Skeleton className="h-3 w-2/3" />
          </div>
          <div className="surface-card p-5">
            <Skeleton className="mb-4 h-4 w-28" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
          </div>
        </div>
        <div className="surface-card p-5">
          <Skeleton className="mb-4 h-4 w-36" />
          <Skeleton className="mb-3 h-9 w-full rounded-xl" />
          <Skeleton className="h-9 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
