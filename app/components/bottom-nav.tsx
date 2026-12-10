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
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border safe-area-pb z-20">
      {/* Seçili sekmenin arkasındaki yumuşak zemin yeni sekmeye yayla kayar. */}
      <div className="group/pill relative flex">
        <SlidingPill activeKey={activeHref ?? NAV_ITEMS.find(({ href }) => pathname.startsWith(href))?.href} className="rounded-2xl bg-primary/10" />
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = activeHref ? activeHref === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex-1 flex flex-col items-center py-1.5 text-xs transition-colors",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              <span
                data-pill-key={href}
                className={cn(
                  "flex flex-col items-center gap-0.5 whitespace-nowrap rounded-2xl px-2 py-1.5",
                  active && "bg-primary/10 group-data-[pill-ready]/pill:bg-transparent"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "fill-orange-100 dark:fill-orange-950")} />
                <span>{label}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
