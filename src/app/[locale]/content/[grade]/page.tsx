import { Library, type LibraryParams } from "../Library";

export default function ClassContentPage({params}: {params: LibraryParams}) {
  return <Library {...params}/>;
}
