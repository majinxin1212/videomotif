import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";
import { localePath } from "@/lib/i18n";

export function Logo() {
  return (
    <Link
      className="inline-flex items-center gap-2.5 text-[17px] min-[360px]:text-[20px] tracking-tight font-bold text-foreground"
      href={localePath("/")}
    >
      <Image
        src="/videomotif-icon.svg"
        alt=""
        width={34}
        height={34}
        unoptimized
      />
      <span translate="no" className="notranslate">
        {site.name}
      </span>
    </Link>
  );
}
