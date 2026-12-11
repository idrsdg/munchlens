"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import PressButton from "@/components/motion/press-button";
import { useT } from "@/lib/i18n/context";

export default function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const t = useT();

  return (
    <PressButton
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className={cn(
        "rounded-full p-2 transition-colors",
        "text-ink-2 hover:text-foreground hover:bg-foreground/[0.06]",
        className
      )}
      aria-label={t.nav.theme}
    >
      <Sun className="h-[18px] w-[18px] dark:hidden" />
      <Moon className="h-[18px] w-[18px] hidden dark:block" />
    </PressButton>
  );
}
