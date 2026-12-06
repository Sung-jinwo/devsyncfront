import { Skeleton } from "@/components/ui/feedback";

export default function AssistantLoading() {
  return (
    <div className="space-y-5">
      <div>
        <Skeleton className="mb-3 h-3 w-24" />
        <Skeleton className="mb-2 h-7 w-56" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="surface-card p-5">
          <Skeleton className="mb-4 h-4 w-40" />
          <div className="space-y-2">
            <Skeleton className="h-9 w-full rounded-xl" />
            <Skeleton className="h-9 w-3/5 rounded-xl" />
          </div>
          <Skeleton className="mt-6 h-20 w-full rounded-xl" />
        </div>
        <div className="surface-card p-5">
          <Skeleton className="mb-4 h-4 w-32" />
          <Skeleton className="mb-3 h-9 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
