import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex max-w-2xl flex-col gap-4" aria-busy="true" aria-label="Učitavanje">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-80" />
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
