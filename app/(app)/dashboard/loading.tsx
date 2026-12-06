import { Skeleton, SkeletonCard } from "@/components/ui/feedback";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="mb-3 h-5 w-24" />
        <Skeleton className="mb-2 h-8 w-64" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonCard key={index} lines={2} />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="surface-card divide-y divide-line">
          <div className="px-5 py-4">
            <Skeleton className="h-4 w-40" />
          </div>
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="px-5 py-4">
              <Skeleton className="mb-2 h-4 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
        <div className="space-y-4">
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </div>
      </div>
    </div>
  );
}
