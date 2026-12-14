import { Link } from "@/i18n/routing"

// Board pairing must never create a browser login without a verified session.
export default function RealQRCode() {
  return <Link href="/login" className="font-bold underline">Sign in with a teacher account</Link>
}
