"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/context";
import { SlidingPill } from "@/components/motion/sliding-pill";
import Logo from "@/components/brand/logo";
import LanguageSwitcher from "@/components/language-switcher";
import ThemeToggle from "@/components/theme-toggle";

/**
 * Uygulama üst çubuğu (eski yan menünün yerine; dosya adı korunur): logo, sayfa bağlantıları (seçili zemin yayla
 * kayar), dil, tema ve ücretsiz kullanıcıya fiyatsız "Üst Paket" bağlantısı. Geniş ekranda bağlantılar
 * görünür; dar ekranda alt menü (bottom-nav) devralır.
 */
export default function SideNav({ isPro = false, activeHref }: { isPro?: boolean; activeHref?: string }) {
  const pathname = usePathname();
  const t = useT();

  const NAV_ITEMS = [
    { href: "/dashboard", label: t.nav.dashboard },
    { href: "/plan", label: t.nav.plan },
    { href: "/tarifler", label: t.nav.recipes },
    { href: "/analizler", label: t.nav.analysis },
    { href: "/takip", label: t.nav.tracking },
    { href: "/alisveris", label: t.nav.shopping },
    { href: "/profil", label: t.nav.profile },
  ];
  const activeKey = activeHref ?? NAV_ITEMS.find(({ href }) => pathname.startsWith(href))?.href;

  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-background/85 backdrop-blur-[10px]">
      <div className="mx-auto flex h-[60px] max-w-[1280px] items-center gap-3 px-[18px] md:px-12 lg:h-[72px] lg:gap-6">
        <Logo href="/dashboard" />
        <nav aria-label={t.nav.dashboard} className="group/pill relative ml-3 hidden items-center gap-0.5 text-[14px] font-medium lg:flex">
          <SlidingPill activeKey={activeKey} className="rounded-full bg-foreground/[0.06]" />
          {NAV_ITEMS.map(({ href, label }) => {
            const active = activeKey === href;
            return (
              <Link
                key={href}
                href={href}
                data-pill-key={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap rounded-full px-3 py-2 transition-colors duration-200",
                  active
                    ? "bg-foreground/[0.06] text-foreground group-data-[pill-ready]/pill:bg-transparent"
                    : "text-ink-2 hover:text-foreground",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          {!isPro && (
            <Link
              href="/ust-paket"
              className="mr-1 hidden items-center gap-1.5 rounded-full border border-foreground/15 px-3 py-1.5 text-[13px] font-semibold text-foreground transition-colors hover:border-foreground sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5 text-persimmon" />
              {t.nav.upgrade}
            </Link>
          )}
          <LanguageSwitcher compact />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
