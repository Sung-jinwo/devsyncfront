import { Skeleton } from "@/components/ui/feedback";

export default function DailiesLoading() {
  return (
    <div className="space-y-5">
      <div>
        <Skeleton className="mb-3 h-3 w-24" />
        <Skeleton className="mb-2 h-7 w-52" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="surface-card p-5">
              <Skeleton className="mb-4 h-4 w-2/5" />
              <Skeleton className="mb-2 h-3 w-full" />
              <Skeleton className="mb-2 h-3 w-5/6" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          ))}
        </div>
        <div className="space-y-4">
          <div className="surface-card p-5">
            <Skeleton className="mb-4 h-4 w-1/3" />
            <Skeleton className="mb-2 h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
          </div>
          <div className="surface-card p-5">
            <Skeleton className="mb-4 h-4 w-1/2" />
            <Skeleton className="mb-2 h-3 w-full" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>
      </div>
    </div>
  );
}
