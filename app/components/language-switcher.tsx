"use client";

import { useRef, useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n/context";
import { type Locale } from "@/lib/i18n";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import PressButton from "@/components/motion/press-button";

interface Props {
  compact?: boolean;
  dropUp?: boolean;
}

export default function LanguageSwitcher({ compact = false, dropUp = false }: Props) {
  const { locale, setLocale, locales } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const current = locales[locale];

  return (
    <div ref={ref} className="relative">
      <PressButton
        amount={0.6}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-1.5 rounded-[7px] bg-foreground/[0.05] px-2.5 py-[7px] font-mono text-[11.5px] font-medium text-ink-2 transition-colors hover:bg-foreground/[0.09] hover:text-foreground",
          open && "bg-foreground/[0.09] text-foreground"
        )}
      >
        {!compact && <span className="font-sans text-xs">{current.nativeName}</span>}
        {compact && <span className="uppercase">{locale}</span>}
        <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
      </PressButton>

      {open && (
        <div className={`ml-menu absolute right-0 z-50 min-w-[130px] rounded-[12px] border border-[var(--panel-edge)] bg-popover p-1 shadow-[var(--sh-2)] overflow-hidden ${dropUp ? "ml-menu-up bottom-full mb-1" : "top-full mt-1"}`}>
          {(Object.entries(locales) as [Locale, typeof locales[Locale]][]).map(([key, info]) => (
            <button
              key={key}
              type="button"
              onClick={() => { setLocale(key); setOpen(false); }}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-[13px] text-left transition-colors hover:bg-foreground/[0.05]",
                locale === key && "bg-foreground/[0.06] font-semibold"
              )}
            >
              <span className="w-6 font-mono text-[11px] uppercase text-ink-3">{key}</span>
              <span>{info.nativeName}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
