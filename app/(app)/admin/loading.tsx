import { Skeleton } from "@/components/ui/feedback";

export default function AdminLoading() {
  return (
    <div className="space-y-5">
      <div>
        <Skeleton className="mb-3 h-3 w-24" />
        <Skeleton className="mb-2 h-7 w-56" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="surface-card divide-y divide-line">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 px-5 py-4">
            <Skeleton className="size-10 rounded-xl" />
            <div className="min-w-0 flex-1">
              <Skeleton className="mb-2 h-3 w-44" />
              <Skeleton className="h-2.5 w-60" />
            </div>
            <Skeleton className="h-8 w-36 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
