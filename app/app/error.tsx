"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/brand/logo";
import { useT } from "@/lib/i18n/context";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-[60px] max-w-[1280px] items-center px-[18px] md:h-[72px] md:px-12">
        <Logo />
      </header>
      <div role="alert" className="mx-auto max-w-[560px] px-[18px] pb-16 pt-10 md:pt-20">
        <span className="ml-cap inline-flex items-center gap-2.5"><span className="ml-dot" />{t.errorPage.errorCap}</span>
        <h1 className="ml-display mt-4 text-[34px] leading-tight md:text-[44px]">{t.errorPage.title}</h1>
        <p className="mt-3 text-[15px] text-ink-2">{t.errorPage.globalDesc}</p>
        <div className="mt-8 flex flex-wrap gap-2.5">
          <Button size="lg" onClick={reset}>
            <RefreshCcw className="h-4 w-4" />
            {t.errorPage.retry}
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">
              <Home className="h-4 w-4" />
              {t.errorPage.home}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
