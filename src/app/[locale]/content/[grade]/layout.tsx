import { Metadata } from "next";

export async function generateMetadata({ params }: { params: { grade: string } }): Promise<Metadata> {
  const gradeNum = params.grade.replace(/[^0-9]/g, '') || params.grade;
  const gradeLabel = gradeNum ? `Class ${gradeNum}` : "Classroom";
  
  return {
    title: `${gradeLabel} NCERT Content`,
    description: `Browse the ${gradeLabel} NCERT syllabus by subject and search available lesson materials in English or Hindi.`,
  };
}

export default function GradeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
