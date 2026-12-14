import Image from "next/image";

export default function BrandLogo({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  return <Image
    src={dark ? "/logo-horizontal-on-dark.png" : "/logo-horizontal.png"}
    alt="Teacher Sathi"
    width={dark ? 432 : 431}
    height={111}
    className={"h-auto max-w-full " + className}
    unoptimized
    loading="eager"
  />;
}
