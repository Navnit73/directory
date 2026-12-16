import Link from "next/link";
import { SITE } from "@/lib/site";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-ink">
      <span aria-hidden className="grid size-5 place-items-center rounded-sm bg-ink">
        <span className="size-2 bg-ember" />
      </span>
      {SITE.name}
    </Link>
  );
}
