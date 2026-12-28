import { CardGridSkeleton } from "@/components/Skeletons";

export default function HomeLoading() {
  return (
    <div>
      <section className="hero-pattern py-16 md:py-24">
        <div className="container-page grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="h-6 w-52 rounded-full bg-white/15" />
            <div className="h-12 w-4/5 rounded-xl bg-white/20" />
            <div className="h-6 w-2/3 rounded-lg bg-white/15" />
            <div className="flex gap-3 pt-4">
              <div className="h-12 w-40 rounded-xl bg-accent-400/50" />
              <div className="h-12 w-36 rounded-xl bg-white/15" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[16/10] w-full rounded-3xl bg-white/15" />
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <CardGridSkeleton count={3} />
      </section>
    </div>
  );
}
