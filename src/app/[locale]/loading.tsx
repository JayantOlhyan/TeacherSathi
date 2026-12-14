import DelayedSkeleton from "@/components/DelayedSkeleton";

export default function Loading() {
  return <DelayedSkeleton delay={250}>
    <div aria-hidden className="mx-auto min-h-[65vh] w-[90%] max-w-6xl space-y-6 py-16">
      <div className="h-10 w-2/3 max-w-md rounded-lg bg-[#dce6d9]"/>
      <div className="h-5 w-1/2 rounded bg-[#e4e9df]"/>
      <div className="h-56 rounded-2xl bg-[#edf0e7]"/>
    </div>
  </DelayedSkeleton>;
}
