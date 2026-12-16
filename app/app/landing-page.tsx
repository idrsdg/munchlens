"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/context";
import LanguageSwitcher from "@/components/language-switcher";
import Reveal from "@/components/motion/reveal";
import Logo from "@/components/brand/logo";
import PhotoHero from "@/components/landing/photo-hero";

// Pastel mutfak: her bölüm kendi pastel zemininde (şeftali açılış, tereyağı özellikler, nane adımlar), koyu kakao
// metin, domates vurgu. Başlıklar Fraunces, gövde Nunito (.ml-landing kapsamı; uygulamanın geri kalanı aynı tema).
// Açılış: başlık + çağrı üstte ortalı, altında fotoğraftan veriye akış (components/landing/photo-hero); akışın tamamı
// (işaretli fotoğraf + kalori kartı) ilk ekranda görünür, masaüstünde yatay.
// Özellikler bento ızgara, adımlar yatay zaman çizgisi, kapanış kakao bloğu. Sol yazı / sağ görsel bölünmesi yok.
// Fotoğraflar: public/photos/KAYNAKLAR.md.

/** Her özelliğe bir gerçek, üstten çekilmiş yemek fotoğrafı (süs; alt metin boş). */
const FEATURE_PHOTOS = ["/photos/tabak-tahta.webp", "/photos/kahvalti-tabagi.webp", "/photos/yesil-kase.webp"];

function Wrap({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1180px] px-5 md:px-10", className)}>{children}</div>;
}

/** Ortalı bölüm başı: küçük hap etiket + Fraunces başlık. */
function SecHead({ label, title }: { label: string; title: ReactNode }) {
  return (
    <Reveal className="mx-auto mb-10 max-w-[640px] text-center md:mb-14">
      <span className="ml-lp-pill">{label}</span>
      <h2 className="ml-lp-display mt-4 text-[34px] leading-[1.08] md:text-[50px]">{title}</h2>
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
    <div data-layout="centered-flow" className="ml-landing min-h-screen overflow-x-hidden">
      {/* Navbar: dar ekranda yalnız dil + "Ücretsiz Başla" — düğme kesilmez. */}
      <header className="sticky top-0 z-50 bg-[color-mix(in_srgb,var(--lp-peach)_88%,transparent)] backdrop-blur-[10px]">
        <Wrap className="flex h-[60px] items-center gap-3 md:h-[72px] md:gap-7">
          <Logo />
          <nav className="ml-auto flex min-w-0 items-center gap-2 text-[14.5px] font-bold sm:gap-5 md:gap-6">
            <LanguageSwitcher compact />
            <Link href="/blog" className="hidden text-[var(--lp-cocoa-2)] hover:text-[var(--lp-cocoa)] sm:inline">Blog</Link>
            <Link href="/giris" className="hidden text-[var(--lp-cocoa-2)] hover:text-[var(--lp-cocoa)] sm:inline">{L.login}</Link>
            <Button asChild size="sm" className="ml-lp-btn shrink-0"><Link href="/giris">{L.signupFree}</Link></Button>
          </nav>
        </Wrap>
      </header>

      {/* Hero: ortalı başlık + çağrı, altında fotoğraf → AI → veri kartı akışı. Tamamı ilk ekranda (1280x720'de bile):
          başlık tek satır, boşluklar sıkı; masaüstünde akış yatay, mobilde kart fotoğrafa biner. */}
      <section className="ml-lp-hero relative pb-14 pt-5 md:pb-20 md:pt-4 [@media(min-width:768px)_and_(min-height:840px)]:pt-7">
        <Wrap className="flex flex-col items-center text-center">
          <span className="ml-lp-pill"><i className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--lp-tomato)]" />{L.aiBadge}</span>
          <h1 className="ml-serif ml-hero-title mt-3 max-w-[16ch] font-semibold leading-[1.04] text-[var(--lp-cocoa)] md:max-w-[24ch]">
            {(() => { const w = L.heroTitle.split(" "); return <>{w.slice(0, -3).join(" ")} <em className="text-[var(--lp-tomato-ink)]">{w.slice(-3).join(" ")}</em></>; })()}
          </h1>
          <p className="mt-2.5 max-w-[34em] text-[15.5px] font-semibold leading-[1.5] text-[var(--lp-cocoa-2)] md:text-[17px]">{L.heroDesc}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 md:mt-5">
            <Button asChild size="lg" className="ml-lp-btn h-12 px-5 md:px-7"><Link href="/giris">{L.heroCtaPrimary} <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline" className="ml-lp-ghost h-12 px-5 md:px-7"><Link href="/giris">{L.heroCtaSecondary}</Link></Button>
            <p className="flex w-full justify-center gap-x-4 text-[12.5px] font-bold text-[var(--lp-cocoa-2)] md:ml-2 md:w-auto md:flex-col md:items-start md:gap-0 md:text-left">
              <span>✓ {L.trustFree}</span><span>✓ {L.trustNoCard}</span>
            </p>
          </div>
          <PhotoHero
            className="mt-6 md:mt-5 [@media(min-width:768px)_and_(min-height:840px)]:mt-8"
            locale={t.dateLocale}
            labels={{
              title: L.plateTitle, alt: L.plateAlt, done: L.plateDone, sample: L.sample, sampleNote: L.sampleNote,
              total: L.plateTotal, analyzing: L.aiStepAnalyzing, p: L.macroAbbrP, c: L.macroAbbrC, f: L.macroAbbrF, items: L.plateItems,
            }}
          />
        </Wrap>
      </section>

      {/* Özellikler: bento ızgara (büyük karo + iki küçük), metin fotoğrafın üstünde */}
      <section className="bg-[var(--lp-butter)] py-24 md:py-32">
        <Wrap>
          <SecHead label={L.featuresBadge} title={L.featuresTitle} />
          <div className="grid gap-4 md:h-[560px] md:grid-cols-3 md:grid-rows-2 md:gap-5">
            {features.map((f, i) => (
              <Reveal key={f.title} order={i} className={cn("h-full", i === 0 && "md:col-span-2 md:row-span-2")}>
                <article className={cn("ml-bento ml-lift", i === 0 ? "min-h-[360px]" : "min-h-[240px]")}>
                  <img src={FEATURE_PHOTOS[i]} alt="" width={760} height={507} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                  <div className="relative mt-auto p-6 md:p-7">
                    <h3 className={cn("ml-lp-display leading-[1.1]", i === 0 ? "text-[30px] md:text-[40px]" : "text-[24px]")}>{f.title}</h3>
                    <p className="mt-2 text-[15.5px] font-semibold">{f.desc}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Wrap>
      </section>

      {/* Nasıl çalışır: yatay zaman çizgisi (mobilde dikey), her adım ortalı */}
      <section className="bg-[var(--lp-mint)] py-24 md:py-32">
        <Wrap>
          <SecHead label={L.howBadge} title={L.howTitle} />
          <ol className="ml-steps relative grid gap-12 md:grid-cols-3 md:gap-8">
            {steps.map((s, i) => (
              <Reveal key={s.title} order={i} as="li" className="relative flex flex-col items-center text-center">
                <b className="ml-lp-display relative z-[1] grid h-[72px] w-[72px] place-items-center rounded-full border-[3px] border-[var(--lp-cocoa)] bg-[var(--lp-cream)] text-[30px]">{i + 1}</b>
                <h3 className="ml-lp-display mt-5 text-[24px] leading-[1.15]">{s.title}</h3>
                <p className="mt-2 max-w-[22em] font-semibold text-[var(--lp-cocoa-2)]">{s.desc}</p>
              </Reveal>
            ))}
          </ol>
        </Wrap>
      </section>

      {/* Kapanış çağrısı: kakao blok */}
      <section className="bg-[var(--lp-peach)] px-3 py-16 md:px-6 md:py-24">
        <Reveal>
          <div className="ml-lp-cta mx-auto max-w-[1100px] rounded-[36px] px-6 py-16 text-center md:rounded-[48px] md:py-24">
            <h2 className="ml-lp-display mx-auto max-w-[14ch] text-[40px] leading-[1.04] md:text-[64px]">{L.ctaTitle}</h2>
            <p className="mx-auto mb-9 mt-5 max-w-[28em] text-[17px] font-semibold md:text-[19px]">{L.ctaDesc}</p>
            <Button asChild size="lg" className="ml-lp-btn-light"><Link href="/giris">{L.ctaSignup} <ArrowRight /></Link></Button>
          </div>
        </Reveal>
      </section>

      <footer className="bg-[var(--lp-peach)] pb-8">
        <Wrap className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-[var(--lp-rule)] pt-7 text-[14px] font-semibold text-[var(--lp-cocoa-2)]">
          <Logo />
          <span className="ml-num text-[13px]">{L.footerCopyright}</span>
          <span className="flex gap-[22px]">
            <Link href="/blog" className="hover:text-[var(--lp-cocoa)]">Blog</Link>
            <Link href="/gizlilik" className="hover:text-[var(--lp-cocoa)]">{L.footerPrivacy}</Link>
            <Link href="/kosullar" className="hover:text-[var(--lp-cocoa)]">{L.footerTerms}</Link>
          </span>
        </Wrap>
      </footer>
    </div>
  );
}
