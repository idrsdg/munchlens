"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/context";
import LanguageSwitcher from "@/components/language-switcher";
import Reveal from "@/components/motion/reveal";
import { usePress } from "@/components/motion/press";
import Logo from "@/components/brand/logo";
import SpecimenHero from "@/components/landing/specimen-hero";

// Specimen studio: sakin sıcak gri zemin, mürekkep yazı, tek vurgu. Yüzeyin TEK imzası açılıştaki 3B numune
// tepsisi (components/landing). Sade akış: açılış, 3 özellik, 3 adım, kapanış çağrısı, alt bilgi.

/** İnce çizgi ikonlar (24 px ızgara, 1,5 çizgi; vurgu parçası persimmon). */
const FEATURE_ICONS: ReactNode[] = [
  <><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z" /><circle className="stroke-persimmon" cx="12" cy="13" r="3.6" /></>,
  <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /><path className="stroke-persimmon" d="M8.5 14.5l2 2 4-4" /></>,
  <><path d="M4 20V4M4 20h16" /><path d="M8 16v-4M12 16V8M16 16v-6" /><path className="stroke-persimmon" d="M8 9l4-3 4 2 3-3" /></>,
];

function Wrap({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1280px] px-[18px] md:px-12", className)}>{children}</div>;
}

/** Bölüm başı: solda mono numara + etiket, sağda Fraunces başlık. */
function SecHead({ no, label, title }: { no: string; label: string; title: ReactNode }) {
  return (
    <Reveal className="mb-8 grid gap-3 md:mb-[52px] md:grid-cols-[240px_1fr] md:gap-10">
      <div className="ml-cap pt-0 md:pt-3"><b className="mr-2.5 font-semibold text-foreground">{no}</b>{label}</div>
      <div>
        <h2 className="ml-display text-[36px] leading-[1.04] md:text-[52px]">{title}</h2>
      </div>
    </Reveal>
  );
}

/** Başlığın son `n` sözcüğünü vurgu rengiyle yazar (çeviriden bağımsız). */
function accentTail(text: string, n: number) {
  const w = text.split(" ");
  return <>{w.slice(0, -n).join(" ")}{" "}<span className="text-persimmon">{w.slice(-n).join(" ")}</span></>;
}

function Trust({ items, className }: { items: string[]; className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-x-5 gap-y-2 font-mono text-[12px] font-medium text-ink-3", className)}>
      {items.map((s) => (
        <span key={s} className="inline-flex items-center gap-[7px]">
          <i aria-hidden className="inline-block h-1.5 w-2.5 -translate-y-0.5 -rotate-45 border-b-[1.5px] border-l-[1.5px] border-ink" />
          {s}
        </span>
      ))}
    </div>
  );
}

function Panel({ className, children, order = 0 }: { className?: string; children: ReactNode; order?: number }) {
  const press = usePress<HTMLDivElement>(0.3);
  return (
    <Reveal order={order} className="h-full">
      <div ref={press} className={cn("ml-panel ml-lift h-full", className)}>{children}</div>
    </Reveal>
  );
}

export default function LandingPage() {
  const t = useT();
  const L = t.landing;

  const features = [
    { title: L.feature1Title, desc: L.feature1Desc },
    { title: L.feature2Title, desc: L.feature2Desc },
    { title: L.feature3Title, desc: L.feature3Desc },
  ];
  const steps = [
    { title: L.step1Title, desc: L.step1Desc },
    { title: L.step2Title, desc: L.step2Desc },
    { title: L.step3Title, desc: L.step3Desc },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      {/* Navbar: dar ekranda yalnız dil + "Ücretsiz Başla" (Giriş hero'da) — düğme kesilmez. */}
      <header className="sticky top-0 z-50 bg-background/85 backdrop-blur-[10px]">
        <Wrap className="flex h-[60px] items-center gap-3 md:h-[72px] md:gap-7">
          <Logo />
          <nav className="ml-auto flex min-w-0 items-center gap-2 text-[14px] font-medium sm:gap-5 md:gap-6">
            <LanguageSwitcher compact />
            <Link href="/blog" className="hidden text-ink-2 hover:text-foreground sm:inline">Blog</Link>
            <Link href="/giris" className="hidden text-ink-2 hover:text-foreground sm:inline">{L.login}</Link>
            <Button asChild size="sm" className="shrink-0"><Link href="/giris">{L.signupFree}</Link></Button>
          </nav>
        </Wrap>
      </header>

      {/* Hero */}
      <section className="relative pb-6 pt-2 md:pt-7">
        <Wrap className="grid items-center gap-4 lg:min-h-[700px] lg:grid-cols-[minmax(0,0.74fr)_minmax(0,1.26fr)] lg:gap-7">
          <div>
            <span className="inline-flex items-center gap-2.5 font-mono text-[11.5px] font-medium uppercase tracking-[0.06em] text-ink-2">
              <i className="ml-dot" />{L.aiBadge}
            </span>
            <h1 className="ml-display mb-4 mt-4 text-[44px] leading-none md:mb-6 md:mt-[22px] md:text-[62px]">
              {(() => { const w = L.heroTitle.split(" "); return <>{w.slice(0, -3).join(" ")}<br /><span className="text-persimmon">{w.slice(-3).join(" ")}</span></>; })()}
            </h1>
            <p className="mb-6 max-w-[28em] text-[16px] leading-[1.6] text-ink-2 md:mb-8 md:text-[18px]">{L.heroDesc}</p>
            <div className="flex flex-wrap gap-2.5">
              <Button asChild size="lg"><Link href="/giris">{L.heroCtaPrimary} <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="outline"><Link href="/giris">{L.heroCtaSecondary}</Link></Button>
            </div>
            <Trust className="mt-[26px]" items={[L.trustFree, L.trustNoCard]} />
          </div>
          <SpecimenHero
            locale={t.dateLocale}
            labels={{
              plateTitle: L.trayPlateTitle, plateAlt: L.trayPlateAlt, analyzing: L.aiStepAnalyzing, ready: L.aiStepReady,
              total: L.trayTotal, p: L.macroAbbrP, c: L.macroAbbrC, f: L.macroAbbrF, foods: L.trayFoods,
            }}
          />
        </Wrap>
      </section>

      {/* 01 · Özellikler */}
      <section className="py-24 md:py-36">
        <Wrap>
          <SecHead no="01" label={L.featuresBadge} title={accentTail(L.featuresTitle, 2)} />
          <div className="grid gap-3 md:grid-cols-3 md:gap-5">
            {features.map((f, i) => (
              <Panel key={f.title} order={i} className="px-7 pb-8 pt-7">
                <span className="mb-8 grid h-11 w-11 place-items-center rounded-[12px] bg-background shadow-[inset_0_0_0_1px_var(--panel-edge)] md:mb-12">
                  <svg viewBox="0 0 24 24" aria-hidden className="h-[22px] w-[22px] fill-none stroke-ink [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]">{FEATURE_ICONS[i]}</svg>
                </span>
                <h3 className="mb-2 text-[26px] tracking-[-0.015em]">{f.title}</h3>
                <p className="text-ink-2">{f.desc}</p>
              </Panel>
            ))}
          </div>
        </Wrap>
      </section>

      {/* 02 · Nasıl çalışır */}
      <section className="py-24 md:py-36">
        <Wrap>
          <SecHead no="02" label={L.howBadge} title={L.howTitle} />
          <ol className="grid gap-10 md:grid-cols-3 md:gap-12">
            {steps.map((s, i) => (
              <Reveal key={s.title} order={i} as="li" className="border-t border-rule pt-6">
                <b className="font-mono text-[12px] font-semibold text-persimmon">{String(i + 1).padStart(2, "0")}</b>
                <h3 className="mb-2 mt-4 text-[26px] leading-[1.1] tracking-[-0.015em]">{s.title}</h3>
                <p className="text-ink-2">{s.desc}</p>
              </Reveal>
            ))}
          </ol>
        </Wrap>
      </section>

      {/* CTA */}
      <section className="py-24 text-center md:pb-36 md:pt-36">
        <Reveal>
          <Wrap>
            <h2 className="ml-display mb-[18px] text-[44px] leading-none md:text-[72px]">{accentTail(L.ctaTitle, 1)}</h2>
            <p className="mx-auto mb-8 max-w-[30em] text-[18px] text-ink-2">{L.ctaDesc}</p>
            <Button asChild size="lg" variant="accent"><Link href="/giris">{L.ctaSignup} <ArrowRight /></Link></Button>
          </Wrap>
        </Reveal>
      </section>

      <footer className="border-t border-rule py-[26px]">
        <Wrap className="flex flex-wrap items-center gap-3 text-[13.5px] text-ink-2 md:gap-6">
          <Logo />
          <span className="ml-num text-[12px]">{L.footerCopyright}</span>
          <span className="flex gap-[22px] md:ml-auto">
            <Link href="/blog" className="hover:text-foreground">Blog</Link>
            <Link href="/gizlilik" className="hover:text-foreground">{L.footerPrivacy}</Link>
            <Link href="/kosullar" className="hover:text-foreground">{L.footerTerms}</Link>
          </span>
        </Wrap>
      </footer>
    </div>
  );
}
