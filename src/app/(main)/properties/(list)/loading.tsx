import { PropertyCardSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function PropertiesLoading() {
  return (
    <div className="section min-h-screen bg-page" aria-busy="true" aria-label="Loading properties">
      <div className="container-app">
        <Skeleton className="mb-6 h-11 w-44" />
        <div className="mb-7 border-b border-line pb-6 md:mb-9 md:pb-7">
          <Skeleton className="h-11 w-80 max-w-full md:h-12" />
          <Skeleton className="mt-3 h-4 w-52" />
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-10 xl:gap-12">
          <div className="hidden space-y-5 lg:block">
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
          <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 xl:grid-cols-3 xl:gap-x-6 xl:gap-y-10">
            {Array.from({ length: 6 }).map((_, index) => (
              <PropertyCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
