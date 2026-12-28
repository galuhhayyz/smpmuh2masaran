import { CardGridSkeleton } from "@/components/Skeletons";

export default function TentangLoading() {
  return (
    <div>
      <div className="hero-pattern py-12 md:py-16">
        <div className="container-page space-y-3">
          <div className="h-5 w-40 rounded-full bg-white/15" />
          <div className="h-10 w-64 rounded-xl bg-white/20" />
          <div className="h-5 w-96 max-w-full rounded-lg bg-white/15" />
        </div>
      </div>
      <div className="container-page py-12 md:py-16">
        <CardGridSkeleton count={3} />
      </div>
    </div>
  );
}
