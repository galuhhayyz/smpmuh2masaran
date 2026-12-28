import { ListRowSkeleton } from "@/components/Skeletons";

export default function AgendaLoading() {
  return (
    <div>
      <div className="hero-pattern py-12 md:py-16">
        <div className="container-page space-y-3">
          <div className="h-5 w-36 rounded-full bg-white/15" />
          <div className="h-10 w-56 rounded-xl bg-white/20" />
          <div className="h-5 w-80 max-w-full rounded-lg bg-white/15" />
        </div>
      </div>
      <div className="container-page py-12 md:py-16">
        <div className="skeleton mb-8 h-16 w-full rounded-2xl" />
        <ListRowSkeleton count={4} />
      </div>
    </div>
  );
}
