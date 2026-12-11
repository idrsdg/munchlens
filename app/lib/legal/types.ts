/** Yasal metin yapısı: bölüm başlığı + paragraflar; dizi olan öğe madde listesi olarak çizilir. */
export type LegalBlock = string | string[];
export interface LegalSection {
  h: string;
  body: LegalBlock[];
}
export interface LegalDoc {
  title: string;
  cap: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export const CONTROLLER = "Mountlayer";
export const CONTACT_EMAIL = "info@mountlayer.com";
