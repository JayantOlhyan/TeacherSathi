import LastPractice from "@/components/dashboard/LastPractice";
import { Link } from "@/i18n/routing";

export default function ActivityPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-12 text-gray-800">
      <h1 className="text-3xl font-extrabold">My latest practice</h1>
      <p>Personal practice only. This editable summary is never used for grading or student assessment.</p>
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <LastPractice />
      </section>
      <Link className="inline-block font-bold text-green-800 underline" href="/content">Browse chapters</Link>
    </div>
  );
}
