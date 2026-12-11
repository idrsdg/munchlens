"use client";

import Link from "next/link";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/brand/logo";
import { useT } from "@/lib/i18n/context";

export default function NotFound() {
  const t = useT();
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-[60px] max-w-[1280px] items-center px-[18px] md:h-[72px] md:px-12">
        <Logo />
      </header>
      <div className="mx-auto max-w-[560px] px-[18px] pb-16 pt-10 md:pt-20">
        <span className="ml-cap inline-flex items-center gap-2.5"><span className="ml-dot" />{t.errorPage.notFoundCap}</span>
        <p className="ml-num mt-5 text-[96px] leading-[0.9] tracking-[-0.06em]">404</p>
        <h1 className="ml-display mt-4 text-[34px] leading-tight md:text-[40px]">{t.errorPage.notFoundTitle}</h1>
        <p className="mt-3 text-[15px] text-ink-2">{t.errorPage.notFoundDesc}</p>
        <Button asChild size="lg" className="mt-8">
          <Link href="/">
            <Home className="h-4 w-4" />
            {t.errorPage.goHome}
          </Link>
        </Button>
      </div>
    </div>
  );
}
