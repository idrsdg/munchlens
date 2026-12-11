"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/brand/logo";
import { useT } from "@/lib/i18n/context";

/** Üst paket bekleme sayfası: fiyat yok. Sakin tek kart; günlük hak "numune yuvaları" olarak (2 açık + 1 kilitli). */
export default function UpgradeSoon() {
  const t = useT();
  const router = useRouter();

  function back() {
    if (window.history.length > 1) router.back();
    else router.push("/");
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="mx-auto flex h-[60px] max-w-[1280px] items-center px-[18px] md:h-[72px] md:px-12">
        <Logo />
      </header>
      <div className="mx-auto max-w-[780px] px-[18px] pb-16 pt-6 md:px-12 md:pt-12">
        <div data-in className="ml-rise ml-panel px-5 pb-6 pt-7 md:px-10 md:pb-9 md:pt-10">
          <div className="ml-cap">{t.upgradeSoon.dailyCap} · 2</div>
          <h1 className="ml-display mt-3 text-[31px] leading-[1.06] md:text-[40px]">{t.upgradePage.title}</h1>
          <p className="mt-3 max-w-[32em] text-[15px] leading-relaxed text-ink-2 md:text-[17px]">{t.upgradePage.desc}</p>

          <div aria-hidden className="my-7 grid grid-cols-3 gap-2 md:my-8 md:gap-3">
            {[1, 2].map((n) => (
              <div key={n} className="flex min-h-[120px] flex-col gap-3 rounded-[12px] bg-background p-3 shadow-[inset_0_0_0_1px_var(--panel-edge)] md:min-h-[150px] md:p-3.5">
                <div className="ml-num flex justify-between text-[10px] font-semibold md:text-[11px]">
                  <span>No. 0{n}</span>
                </div>
                <span className="mt-auto ml-dot" />
                <div className="ml-num text-[9.5px] text-ink-2 md:text-[11px]">{t.upgradeSoon.slotFree}</div>
              </div>
            ))}
            <div className="flex min-h-[120px] flex-col gap-3 rounded-[12px] p-3 shadow-[inset_0_0_0_1px_var(--rule)] [background-image:repeating-linear-gradient(135deg,transparent_0_7px,rgb(21_24_29/0.035)_7px_8px)] md:min-h-[150px] md:p-3.5">
              <div className="ml-num text-[10px] font-semibold md:text-[11px]">No. 03</div>
              <span className="mt-auto grid h-[34px] w-[34px] place-items-center rounded-full bg-card shadow-[var(--sh-1)]">
                <Lock className="h-[15px] w-[15px]" />
              </span>
              <div className="ml-num text-[9.5px] text-ink-2 md:text-[11px]">{t.upgradeSoon.slotSoon}</div>
            </div>
          </div>

          <Button variant="outline" size="lg" onClick={back}>
            <ArrowLeft className="h-4 w-4" /> {t.upgradePage.back}
          </Button>
        </div>
      </div>
    </main>
  );
}
