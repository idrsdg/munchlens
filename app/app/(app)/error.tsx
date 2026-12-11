"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCcw, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/context";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-[1280px] px-[18px] py-10 md:px-12 md:py-16">
      <div role="alert" className="ml-panel max-w-[560px] p-6 md:p-8">
        <span className="ml-cap inline-flex items-center gap-2.5"><span className="ml-dot" />{t.errorPage.errorCap}</span>
        <h2 className="ml-display mt-3 text-[30px] leading-tight">{t.errorPage.title}</h2>
        <p className="mt-2 text-sm text-ink-2">{t.errorPage.appDesc}</p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Button onClick={reset}>
            <RefreshCcw className="h-4 w-4" />
            {t.errorPage.retry}
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <LayoutDashboard className="h-4 w-4" />
              {t.nav.dashboard}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
