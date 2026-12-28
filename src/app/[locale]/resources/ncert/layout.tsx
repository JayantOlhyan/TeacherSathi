import { Metadata } from "next";

export const metadata: Metadata = {
  title: "NCERT Teaching Resources for Classes 6–10",
  description: "Access complete NCERT textbook solutions, chapter study guides, and bilingual teaching aids designed to support government school classrooms in India.",
};

export default function NcertLayout({ children }: { children: React.ReactNode }) {
  return children;
}
