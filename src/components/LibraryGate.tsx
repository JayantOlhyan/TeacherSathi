import {redirect} from "next/navigation";
import {hasLibrarySession} from "@/lib/librarySession";

export default async function LibraryGate({children}: {children: React.ReactNode}) {
  if (!await hasLibrarySession()) redirect("/login");
  return children;
}
