"use client";

import Link from "next/link";
import { Fragment } from "react";
import Logo from "@/components/brand/logo";
import LanguageSwitcher from "@/components/language-switcher";
import { useI18n } from "@/lib/i18n/context";
import { CONTACT_EMAIL, LEGAL_PATHS, legalDocs, legalUi, type LegalKind } from "@/lib/legal";

/** E-posta adresini metin içinde bağlantıya çevirir. */
function WithMail({ text }: { text: string }) {
  const parts = text.split(CONTACT_EMAIL);
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>
          {p}
          {i < parts.length - 1 && (
            <a href={`mailto:${CONTACT_EMAIL}`} className="underline decoration-persimmon underline-offset-4 hover:decoration-2">{CONTACT_EMAIL}</a>
          )}
        </Fragment>
      ))}
    </>
  );
}

/** Yasal metin sayfası: sade, okunur 680 px sütun. Dil, sitenin dil seçimine göre (Türkçe esas metin). */
export default function LegalPage({ kind }: { kind: LegalKind }) {
  const { locale } = useI18n();
  const doc = legalDocs[kind][locale] ?? legalDocs[kind].tr;
  const ui = legalUi[locale] ?? legalUi.tr;
  const other: LegalKind = kind === "privacy" ? "terms" : "privacy";

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-[60px] max-w-[1280px] items-center justify-between px-[18px] md:h-[72px] md:px-12">
        <Logo />
        <LanguageSwitcher compact />
      </header>

      <main className="mx-auto w-full max-w-[680px] px-[18px] pb-20 pt-8 md:pt-14">
        <span className="ml-cap inline-flex items-center gap-2.5"><span className="ml-dot" />{ui.label} · {doc.cap}</span>
        <h1 className="ml-display mt-4 text-[34px] leading-[1.06] md:text-[44px]">{doc.title}</h1>
        <p className="ml-num mt-3 text-[13px] text-ink-2">{doc.updated}</p>
        {ui.translationNote && (
          <p className="mt-5 rounded-[12px] bg-surface-2 px-4 py-3 text-[13.5px] text-ink-2 shadow-[inset_0_0_0_1px_var(--panel-edge)]">
            {ui.translationNote}
          </p>
        )}
        <p className="mt-6 text-[16.5px] leading-[1.7] text-ink-2">{doc.intro}</p>

        <div className="mt-10 space-y-9">
          {doc.sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-[19px] font-semibold leading-snug tracking-[-0.01em] text-foreground">{s.h}</h2>
              <div className="mt-3 space-y-3 text-[15.5px] leading-[1.7] text-ink-2">
                {s.body.map((b, i) =>
                  Array.isArray(b) ? (
                    <ul key={i} className="list-disc space-y-2 pl-5 marker:text-ink-3">
                      {b.map((li) => <li key={li}><WithMail text={li} /></li>)}
                    </ul>
                  ) : (
                    <p key={i}><WithMail text={b} /></p>
                  ),
                )}
              </div>
            </section>
          ))}
        </div>

        <nav className="mt-14 flex flex-wrap gap-x-6 gap-y-2 border-t border-rule pt-6 text-[14px] text-ink-2">
          <Link href={LEGAL_PATHS[other]} className="hover:text-foreground">{other === "privacy" ? ui.privacyLink : ui.termsLink}</Link>
          <Link href="/" className="hover:text-foreground">{ui.home}</Link>
        </nav>
      </main>
    </div>
  );
}
