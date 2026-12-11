"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/context";
import LanguageSwitcher from "@/components/language-switcher";
import Reveal from "@/components/motion/reveal";
import SpringNumber from "@/components/motion/spring-number";
import { usePress } from "@/components/motion/press";
import Logo from "@/components/brand/logo";
import SpecimenHero from "@/components/landing/specimen-hero";

// Specimen studio: sakin sıcak gri zemin, mürekkep yazı, tek vurgu. Yüzeyin TEK imzası açılıştaki 3B numune
// tepsisi (components/landing). Diğer her şey sakin: bölümler görününce bir kez yükselir, sayılar yayla sayar.

const STRIP_PHOTOS = [
  { src: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400&q=80", alt: "Healthy bowl" },
  { src: "https://images.unsplash.com/photo-1484980972926-edee96e0960d?auto=format&fit=crop&w=400&q=80", alt: "Healthy breakfast" },
  { src: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=400&q=80", alt: "Nutrition tracking" },
  { src: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=400&q=80", alt: "Meal prep" },
  { src: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=400&q=80", alt: "Healthy food" },
  { src: "https://images.unsplash.com/photo-1466637574441-749b8f19452f?auto=format&fit=crop&w=400&q=80", alt: "Cooking" },
];

/** İnce çizgi ikonlar (24 px ızgara, 1,5 çizgi; vurgu parçası persimmon). */
const FEATURE_ICONS: ReactNode[] = [
  <><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z" /><circle className="stroke-persimmon" cx="12" cy="13" r="3.6" /></>,
  <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /><path className="stroke-persimmon" d="M8.5 14.5l2 2 4-4" /></>,
  <><path d="M4 20V4M4 20h16" /><path d="M8 16v-4M12 16V8M16 16v-6" /><path className="stroke-persimmon" d="M8 9l4-3 4 2 3-3" /></>,
  <><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M8.5 10a4.5 4.5 0 0 1 7 0" /><path className="stroke-persimmon" d="M12 10.5l1.6-2" /></>,
  <><path d="M3 4h2.5l2.2 11h10.6L20 7H6.4" /><circle cx="9" cy="19" r="1.3" /><circle cx="17" cy="19" r="1.3" /><path className="stroke-persimmon" d="M10 10.5h6" /></>,
  <><path d="M4 7V5h3M17 5h3v2M20 17v2h-3M7 19H4v-2" /><path d="M8 8v8M11 8v8M14 8v8M16.5 8v8" /><path className="stroke-persimmon" d="M3 12h18" /></>,
];

function Wrap({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1280px] px-[18px] md:px-12", className)}>{children}</div>;
}

/** Bölüm başı: solda mono numara + etiket, sağda Fraunces başlık (+ alt metin). */
function SecHead({ no, label, title, sub }: { no: string; label: string; title: ReactNode; sub?: string }) {
  return (
    <Reveal className="mb-8 grid gap-3 md:mb-[52px] md:grid-cols-[240px_1fr] md:gap-10">
      <div className="ml-cap pt-0 md:pt-3"><b className="mr-2.5 font-semibold text-foreground">{no}</b>{label}</div>
      <div>
        <h2 className="ml-display text-[36px] leading-[1.04] md:text-[52px]">{title}</h2>
        {sub && <p className="mt-4 max-w-[34em] text-[17px] text-ink-2">{sub}</p>}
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
    { title: L.feature4Title, desc: L.feature4Desc },
    { title: L.feature5Title, desc: L.feature5Desc },
    { title: L.feature6Title, desc: L.feature6Desc },
  ];
  const habits = [
    { title: L.streak, desc: L.streakDesc, tag: L.streakBadge, on: 23 },
    { title: L.badges, desc: L.badgesDesc, tag: L.badgesBadge, on: 9 },
    { title: L.personalGoal, desc: L.personalGoalDesc, tag: L.personalGoalBadge, on: 15 },
  ];
  const readings = [
    { v: "387", l: L.readingKcal, c: "var(--ink)", w: 100 },
    { v: "12g", l: t.dashboard.protein, c: "var(--macro-p)", w: 21 },
    { v: "58g", l: t.dashboard.carbs, c: "var(--macro-c)", w: 100 },
    { v: "8g", l: t.dashboard.fat, c: "var(--macro-f)", w: 37 },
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
            <Trust className="mt-[26px]" items={[L.trustFree, L.trustNoCard, L.trustSetup]} />
            <div className="mt-6 flex max-w-[28em] items-baseline gap-2.5 border-t border-rule pt-5 text-[14px] text-ink-2 md:mt-[34px]">
              <b className="ml-num text-[24px] font-medium leading-none text-foreground">2.000+</b>
              <span>{L.socialProof}</span>
            </div>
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

      {/* İstatistikler (değerler sahibinin kararına kadar aynı; yalnız yerleşim): masaüstünde 4, ortada ve telefonda 2 sütun. */}
      <section>
        <Wrap>
          <div className="ml-panel grid grid-cols-2 overflow-hidden lg:grid-cols-4">
            {[
              { label: L.statUsers, to: 2000000, suffix: "+" },
              { label: L.statMeals, to: 50000000, suffix: "+" },
              { label: L.statLost, to: 500000, suffix: "+ kg" },
              { label: L.statSatisfaction, to: 98, suffix: "%" },
            ].map(({ label, to, suffix }, i) => (
              <div key={label} className={cn("min-w-0 px-[18px] py-5 md:px-7 md:py-7", i % 2 === 1 && "border-l border-rule-2", i >= 2 && "border-t border-rule-2 lg:border-t-0", i === 2 && "lg:border-l")}>
                <div className="ml-num whitespace-nowrap text-[22px] font-normal leading-none tracking-[-0.04em] sm:text-[28px] xl:text-[34px]">
                  <SpringNumber to={to} suffix={suffix} locale={t.dateLocale} />
                </div>
                <div className="ml-cap mt-3 text-ink-3">{label}</div>
              </div>
            ))}
          </div>
        </Wrap>
      </section>

      {/* 01 · Her öğün */}
      <section className="py-[72px] md:py-28">
        <Wrap>
          <SecHead no="01" label={L.stripLabel} title={accentTail(L.foodStripLabel, 2)} />
          <div className="-mx-[18px] flex snap-x gap-3 overflow-x-auto px-[18px] pb-2 scrollbar-none md:mx-0 md:grid md:grid-cols-6 md:px-0">
            {STRIP_PHOTOS.map((p, i) => (
              <Reveal key={p.src} order={i} className="ml-lift relative h-32 w-44 shrink-0 snap-start overflow-hidden rounded-[12px] shadow-[var(--sh-1)] md:h-36 md:w-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt={p.alt} className="h-full w-full object-cover" loading="lazy" />
                <span className="absolute left-2 top-2 rounded-full bg-card/90 px-2 py-1 font-mono text-[10px] font-semibold">No. {String(i + 1).padStart(2, "0")}</span>
              </Reveal>
            ))}
          </div>
        </Wrap>
      </section>

      {/* AI analizi */}
      <section className="py-[72px] md:py-28">
        <Wrap className="grid items-center gap-10 lg:grid-cols-2 lg:gap-[72px]">
          <Reveal>
            <span className="inline-flex items-center gap-2.5 font-mono text-[11.5px] font-medium uppercase tracking-[0.06em] text-ink-2"><i className="ml-dot" />{L.aiBadgeLabel}</span>
            <h2 className="ml-display mt-[18px] text-[36px] leading-[1.04] md:text-[52px]">{L.aiShowcaseTitle} <span className="text-persimmon">{L.aiShowcaseHighlight}</span></h2>
            <p className="mt-4 max-w-[34em] text-[17px] text-ink-2">{L.aiShowcaseDesc}</p>
            <div className="my-8 grid grid-cols-2 gap-px overflow-hidden rounded-[12px] border border-rule bg-rule">
              {[[L.aiFeature1Title, L.aiFeature1Desc], [L.aiFeature2Title, L.aiFeature2Desc], [L.aiFeature3Title, L.aiFeature3Desc], [L.aiFeature4Title, L.aiFeature4Desc]].map(([a, b]) => (
                <div key={a} className="bg-card p-[18px]">
                  <b className="block font-display text-[21px] font-normal leading-[1.1] tracking-[-0.015em] md:text-[23px]">{a}</b>
                  <span className="ml-cap text-ink-3">{b}</span>
                </div>
              ))}
            </div>
            <Button asChild><Link href="/giris">{L.aiShowcaseCTA} <ArrowRight /></Link></Button>
          </Reveal>
          <Panel className="p-[26px]">
            <div className="mb-[22px]">
              {[[`01  ${L.aiStepPhoto}`, "0,4 sn"], [`02  ${L.aiStepAnalyzing}`, "3,1 sn"], [`03  ${L.aiStepReady}`, "✓"]].map(([a, b]) => (
                <div key={a} className="flex justify-between border-b border-rule-2 py-[11px] font-mono text-[12px] text-ink-2">
                  <span className="whitespace-pre">{a}</span><b className="font-semibold text-foreground">{b}</b>
                </div>
              ))}
            </div>
            <div className="ml-cap text-ink-3">{L.sampleNo} 0387</div>
            <h4 className="mb-1 mt-1.5 font-display text-[28px] tracking-[-0.02em]">{L.aiDetectedFood}</h4>
            <div className="font-display text-[15px] italic text-ink-3">{L.aiDetectedLatin}</div>
            <div className="mt-[22px] grid grid-cols-4 gap-3.5">
              {readings.map((r) => (
                <div key={r.l} className="min-w-0">
                  <b className="ml-num block text-[22px] font-normal leading-none md:text-[26px]">{r.v}</b>
                  <span className="ml-cap block truncate text-[10.5px] text-ink-3">{r.l}</span>
                  <i className="mt-3 block h-[3px] rounded-full" style={{ background: `linear-gradient(90deg, ${r.c} ${r.w}%, var(--rule-2) ${r.w}%)` }} />
                </div>
              ))}
            </div>
          </Panel>
        </Wrap>
      </section>

      {/* 02 · Nasıl çalışır */}
      <section className="py-[72px] md:py-28">
        <Wrap>
          <SecHead no="02" label={L.howBadge} title={L.howTitle} sub={L.howSubtitle} />
          <div className="grid gap-3 md:grid-cols-3 md:gap-5">
            {[[L.step1Title, L.step1Desc], [L.step2Title, L.step2Desc], [L.step3Title, L.step3Desc]].map(([a, b], i) => (
              <Panel key={a} order={i} className="px-7 pb-8 pt-[30px]">
                <div className="flex justify-between font-mono text-[12px] text-ink-3"><b className="font-semibold text-persimmon">{String(i + 1).padStart(2, "0")}</b><span>{i + 1} / 3</span></div>
                <h3 className="mb-2.5 mt-[26px] text-[30px] leading-[1.1] md:mt-11">{a}</h3>
                <p className="text-ink-2">{b}</p>
              </Panel>
            ))}
          </div>
        </Wrap>
      </section>

      {/* 03 · Özellikler */}
      <section className="py-[72px] md:py-28">
        <Wrap>
          <SecHead no="03" label={L.featuresBadge} title={accentTail(L.featuresTitle, 2)} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-[18px]">
            {features.map((f, i) => (
              <Panel key={f.title} order={i} className="px-[26px] pb-[30px] pt-[26px]">
                <div className="mb-5 flex items-center justify-between md:mb-[34px]">
                  <span className="grid h-11 w-11 place-items-center rounded-[12px] bg-background shadow-[inset_0_0_0_1px_var(--panel-edge)]">
                    <svg viewBox="0 0 24 24" aria-hidden className="h-[22px] w-[22px] fill-none stroke-ink [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]">{FEATURE_ICONS[i]}</svg>
                  </span>
                  <span className="ml-cap text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mb-2.5 text-[24px] tracking-[-0.015em]">{f.title}</h3>
                <p className="text-[14.5px] text-ink-2">{f.desc}</p>
              </Panel>
            ))}
          </div>
        </Wrap>
      </section>

      {/* 04 · Seri ve rozetler */}
      <section className="py-[72px] md:py-28">
        <Wrap>
          <SecHead no="04" label={L.gamiBadge} title={accentTail(L.gamiTitle, 2)} sub={L.gamiSubtitle} />
          <div className="grid gap-3 md:grid-cols-3 md:gap-[18px]">
            {habits.map((h, i) => (
              <Panel key={h.title} order={i} className="p-7">
                <div aria-hidden className="mb-[26px] grid gap-1" style={{ gridTemplateColumns: "repeat(30, minmax(0, 1fr))" }}>
                  {Array.from({ length: 30 }, (_, k) => (
                    <i key={k} className={cn("block h-[18px] rounded-[3px]", k < h.on ? (k === h.on - 1 ? "bg-persimmon" : "bg-ink") : "bg-rule-2")} />
                  ))}
                </div>
                <h3 className="mb-2 text-[26px] tracking-[-0.015em]">{h.title}</h3>
                <p className="mb-4 text-ink-2">{h.desc}</p>
                <span className="inline-block rounded-full bg-foreground/[0.06] px-2.5 py-[7px] font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-ink-2">{h.tag}</span>
              </Panel>
            ))}
          </div>
        </Wrap>
      </section>

      {/* 05 · Yorumlar */}
      <section className="py-[72px] md:py-28">
        <Wrap>
          <SecHead no="05" label={L.testimonialBadge} title={L.testimonialTitle} />
          <div className="grid gap-3 md:grid-cols-3 md:gap-[18px]">
            {L.testimonials.map((tm, i) => (
              <Panel key={tm.name} order={i} className="flex flex-col p-7">
                <blockquote className="mb-[26px] flex-1 font-display text-[21px] leading-[1.42] tracking-[-0.01em]">“{tm.text}”</blockquote>
                <div className="flex items-center justify-between text-[14px]">
                  <span>
                    <b className="block font-semibold">{tm.name}</b>
                    <small className="font-mono text-[11px] text-ink-3" aria-label="5/5">★★★★★</small>
                  </span>
                  <span className="rounded-full bg-foreground/[0.06] px-2.5 py-[7px] font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-ink-2">{tm.goal}</span>
                </div>
              </Panel>
            ))}
          </div>
        </Wrap>
      </section>

      {/* CTA */}
      <section className="py-20 text-center md:pb-[110px] md:pt-[120px]">
        <Reveal>
          <Wrap>
            <h2 className="ml-display mb-[18px] text-[44px] leading-none md:text-[72px]">{accentTail(L.ctaTitle, 1)}</h2>
            <p className="mx-auto mb-8 max-w-[30em] text-[18px] text-ink-2">{L.ctaDesc}</p>
            <Button asChild size="lg" variant="accent"><Link href="/giris">{L.ctaSignup} <ArrowRight /></Link></Button>
            <Trust className="mt-[26px] justify-center" items={[L.ctaTrustNoCard, L.trustSetup]} />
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
