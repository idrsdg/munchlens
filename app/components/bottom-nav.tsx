"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CalendarDays, BookOpen, BarChart2, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/context";
import { SlidingPill } from "@/components/motion/sliding-pill";

export default function BottomNav({ activeHref }: { activeHref?: string }) {
  const pathname = usePathname();
  const t = useT();

  const NAV_ITEMS = [
    { href: "/dashboard", icon: LayoutDashboard, label: t.nav.dashboard },
    { href: "/plan",      icon: CalendarDays,    label: t.nav.plan      },
    { href: "/tarifler",  icon: BookOpen,        label: t.nav.recipes   },
    { href: "/analizler", icon: BarChart2,        label: t.nav.analysis  },
    { href: "/profil",    icon: User,             label: t.nav.profile   },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-20 border-t border-rule bg-card/92 backdrop-blur-[12px] safe-area-pb">
      {/* Seçili sekmenin arkasındaki yumuşak zemin yeni sekmeye yayla kayar. */}
      <div className="group/pill relative flex">
        <SlidingPill activeKey={activeHref ?? NAV_ITEMS.find(({ href }) => pathname.startsWith(href))?.href} className="rounded-full bg-foreground/[0.07]" />
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = activeHref ? activeHref === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex-1 flex flex-col items-center py-1.5 text-xs transition-colors",
                active ? "text-foreground" : "text-ink-2"
              )}
            >
              <span
                data-pill-key={href}
                className={cn(
                  "flex flex-col items-center gap-0.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium",
                  active && "bg-foreground/[0.07] group-data-[pill-ready]/pill:bg-transparent"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "text-persimmon")} />
                <span>{label}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
