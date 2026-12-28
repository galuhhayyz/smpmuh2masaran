import { CardGridSkeleton } from "@/components/Skeletons";

export default function LayananLoading() {
  return (
    <div>
      <div className="hero-pattern py-12 md:py-16">
        <div className="container-page space-y-3">
          <div className="h-5 w-40 rounded-full bg-white/15" />
          <div className="h-10 w-72 rounded-xl bg-white/20" />
          <div className="h-5 w-96 max-w-full rounded-lg bg-white/15" />
        </div>
      </div>
      <div className="container-page py-12 md:py-16">
        <div className="mb-8 flex gap-2">
          <div className="skeleton h-10 w-24 rounded-full" />
          <div className="skeleton h-10 w-28 rounded-full" />
          <div className="skeleton h-10 w-36 rounded-full" />
        </div>
        <CardGridSkeleton count={3} />
      </div>
    </div>
  );
}
