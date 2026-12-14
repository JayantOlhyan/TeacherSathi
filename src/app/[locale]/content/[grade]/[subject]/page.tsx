import { Library, type LibraryParams } from "../../Library";

export function generateMetadata({params}: {params: LibraryParams}) {
  const title = [params.grade,params.subject].join(" ").replaceAll("-", " ").replace(/\b\w/g,c=>c.toUpperCase());
  return {
    title: `${title} | NCERT chapters and teaching resources`,
    description: `Browse ${title} by chapter. Find available quizzes, video lessons and classroom activities for the NCERT syllabus.`,
    alternates:{canonical:`https://teacher-sathi.online/content/${params.grade}/${params.subject}`},
  };
}

export default function SubjectPage({params}: {params: LibraryParams}) {
  return <Library {...params}/>;
}
