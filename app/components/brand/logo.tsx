import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Amblem v2 "Odak + hurma": kameranın dört odak köşesi bir hurmaya (persimmon) kilitleniyor; fotoğraf → yemek.
 * Kaynak: public/brand/mark.svg (açık zemin) ve mark-dark.svg (koyu zemin). Köşeler ve yaprak --ink ile temaya uyar,
 * hurma koyu temada mark-dark tonuna (#EE6440) açılır.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" aria-hidden className={cn("h-8 w-8 shrink-0", className)}>
      <g fill="none" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink">
        <path d="M60 168V106Q60 60 106 60H168" />
        <path d="M452 168V106Q452 60 406 60H344" />
        <path d="M452 344V406Q452 452 406 452H344" />
        <path d="M60 344V406Q60 452 106 452H168" />
      </g>
      <ellipse cx="256" cy="284" rx="112" ry="104" className="fill-[#E0512B] dark:fill-[#EE6440]" />
      <path d="M0 0C38 -31 38 -86.8 0 -124C-38 -86.8 -38 -31 0 0Z" transform="translate(262 186) rotate(40)" className="fill-ink" />
    </svg>
  );
}

/** Üst logo: mark + Manrope 600 wordmark (public/brand/logo-header.svg ile aynı oran). */
export default function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} aria-label="MunchLens" className={cn("inline-flex items-center gap-2 no-underline", className)}>
      <LogoMark />
      <b className="font-display text-[20px] font-semibold leading-none tracking-[-0.01em]">MunchLens</b>
    </Link>
  );
}
