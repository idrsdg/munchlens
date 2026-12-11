import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Amblem: tabak kenarı makro halka olarak (mürekkep / gri / persimmon üç parça),
 * merkezde kilitli mercek nişanı. Kaynak: public/brand/mark.svg; mürekkep parçalar koyu temada --ink ile açılır.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" aria-hidden className={cn("h-8 w-8 shrink-0", className)}>
      <g fill="none" strokeLinecap="butt" strokeWidth="46">
        <path d="M90.01 167.74A188 188 0 0 1 421.99 344.26" className="stroke-ink" />
        <path d="M408.1 366.5A188 188 0 0 1 120.76 386.6" stroke="#8c939b" />
        <path d="M103.9 366.5A188 188 0 0 1 79.34 191.7" stroke="#e0512b" />
      </g>
      <circle cx="256" cy="256" r="82" fill="none" strokeWidth="18" className="stroke-ink" />
      <g fill="none" strokeWidth="12" strokeLinecap="round" className="stroke-ink">
        <path d="M318.83 151.43A122 122 0 0 1 360.57 193.17" />
        <path d="M360.57 318.83A122 122 0 0 1 318.83 360.57" />
        <path d="M193.17 360.57A122 122 0 0 1 151.43 318.83" />
        <path d="M151.43 193.17A122 122 0 0 1 193.17 151.43" />
      </g>
      <circle cx="256" cy="256" r="40" fill="#e0512b" />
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
