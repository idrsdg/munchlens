import type { Locale } from "@/lib/i18n";
import { privacy } from "./privacy";
import { terms } from "./terms";

export { privacy, terms };
export * from "./types";

export type LegalKind = "privacy" | "terms";
export const LEGAL_PATHS: Record<LegalKind, string> = { privacy: "/gizlilik", terms: "/kosullar" };
export const legalDocs = { privacy, terms };

/** Sayfa çevresindeki kısa metinler (çeviri notu, diğer metne bağlantı). */
export const legalUi: Record<Locale, { translationNote: string | null; privacyLink: string; termsLink: string; home: string; label: string }> = {
  tr: { translationNote: null, privacyLink: "Gizlilik Metni", termsLink: "Kullanım Koşulları", home: "Ana sayfa", label: "Yasal" },
  en: {
    translationNote: "This is a translation for convenience. The Turkish text is authoritative.",
    privacyLink: "Privacy Notice", termsLink: "Terms of Use", home: "Home", label: "Legal",
  },
  es: {
    translationNote: "Esta es una traducción de cortesía. El texto en turco es el que prevalece.",
    privacyLink: "Aviso de privacidad", termsLink: "Condiciones de uso", home: "Inicio", label: "Legal",
  },
  fr: {
    translationNote: "Ceci est une traduction fournie pour information. Le texte turc fait foi.",
    privacyLink: "Avis de confidentialité", termsLink: "Conditions d'utilisation", home: "Accueil", label: "Mentions légales",
  },
};
