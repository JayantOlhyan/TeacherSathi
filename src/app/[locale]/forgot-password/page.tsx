import TeacherAuthForm from "@/components/auth/TeacherAuthForm";

export default function Page() {
  return (
    <div className="grid min-h-[75vh] place-items-center bg-[#f7f9f4] px-4 py-12">
      <TeacherAuthForm mode="forgot-password" />
    </div>
  );
}
