import { Skeleton } from "@/components/ui/feedback";

export default function ProjectLoading() {
  return (
    <div className="space-y-5">
      <div>
        <Skeleton className="mb-3 h-3 w-32" />
        <Skeleton className="mb-2 h-7 w-64" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="surface-card p-5">
          <Skeleton className="mb-4 h-4 w-40" />
          <div className="flex items-center gap-5">
            <Skeleton className="size-32 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-2.5 w-full" />
              <Skeleton className="h-2.5 w-5/6" />
              <Skeleton className="h-2.5 w-2/3" />
            </div>
          </div>
        </div>
        <div className="surface-card p-5">
          <Skeleton className="mb-4 h-4 w-32" />
          <Skeleton className="mb-2 h-3 w-full" />
          <Skeleton className="mb-2 h-3 w-5/6" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      </div>
    </div>
  );
}
