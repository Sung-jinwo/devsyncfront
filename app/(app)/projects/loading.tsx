import { Skeleton } from "@/components/ui/feedback";

export default function ProjectsLoading() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="mb-3 h-5 w-24" />
        <Skeleton className="mb-2 h-8 w-48" />
        <Skeleton className="h-4 w-full max-w-lg" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="surface-card p-4">
            <Skeleton className="mb-4 size-9 rounded-xl" />
            <Skeleton className="mb-2 h-4 w-2/3" />
            <Skeleton className="mb-4 h-3 w-full" />
            <div className="flex items-center gap-4">
              <Skeleton className="size-16 rounded-full" />
              <div className="flex-1">
                <Skeleton className="mb-2 h-2 w-full" />
                <Skeleton className="h-2 w-2/3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
