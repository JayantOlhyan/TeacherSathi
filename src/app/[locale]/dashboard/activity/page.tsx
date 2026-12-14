import { WorkspaceHeading } from "./WorkspaceHeading";
import LastPractice from "@/components/dashboard/LastPractice";
import { Link } from "@/i18n/routing";

export default function ActivityPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-12 text-gray-800">
      <WorkspaceHeading
        title={["My latest practice", "मेरा पिछला अभ्यास"]}
        description={["This editable summary is for personal practice only. It never affects student grades.", "यह सारांश केवल आपके अभ्यास के लिए है। इससे विद्यार्थियों के अंक प्रभावित नहीं होते।"]}
      />

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <LastPractice />
      </section>
      <Link className="inline-block font-bold text-green-800 underline" href="/content">Browse chapters</Link>
    </div>
  );
}
