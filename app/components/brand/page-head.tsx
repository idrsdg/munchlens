import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Sayfa başı: mono büyük harf üst satır + Fraunces başlık; sağda isteğe bağlı eylemler. */
export default function PageHead({
  eyebrow, title, count, subtitle, actions, className,
}: { eyebrow?: ReactNode; title: ReactNode; count?: ReactNode; subtitle?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4 pb-6 pt-2 md:flex-row md:items-end md:justify-between", className)}>
      <div className="min-w-0">
        {eyebrow && <div className="ml-cap">{eyebrow}</div>}
        <h1 className="ml-display mt-2.5 text-[34px] leading-none md:text-[44px]">
          {title}
          {count != null && <span className="text-ink-3"> · {count}</span>}
        </h1>
        {subtitle && <p className="mt-3 max-w-[38em] text-[15px] text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
