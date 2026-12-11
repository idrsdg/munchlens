import Link from "next/link";
import { cn } from "@/lib/utils";

/** Mercek işareti: mürekkep daire, kemik halka, persimmon merkez, dört nişan çizgisi. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 26 26" aria-hidden className={cn("h-[26px] w-[26px] shrink-0", className)}>
      <circle cx="13" cy="13" r="12" className="fill-ink" />
      <circle cx="13" cy="13" r="6.2" fill="none" strokeWidth="1.4" className="stroke-background" />
      <circle cx="13" cy="13" r="2.2" className="fill-persimmon" />
      <path d="M13 3.6v3M13 19.4v3M3.6 13h3M19.4 13h3" strokeWidth="1.2" className="stroke-background" />
    </svg>
  );
}

export default function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} aria-label="MunchLens" className={cn("inline-flex items-center gap-2.5 no-underline", className)}>
      <LogoMark />
      <b className="font-display text-[21px] font-medium leading-none tracking-[-0.015em]">MunchLens</b>
    </Link>
  );
}
