import localFont from "next/font/local";

/**
 * Yazı tipleri (OFL, fontsource kesitleri; lisanslar app/fonts/*-OFL.txt): Fraunces yalnız açılış başlığı, Manrope
 * diğer her şey (sayılar dahil, tablo rakamlarıyla). Her aile iki kesit: latin + latin-ext (Türkçe ğ/ş/İ latin-ext'te). Kesitler ayrı
 * yüzler olarak tanımlanır; unicode-range sayesinde tarayıcı yalnız gereken dosyayı indirir ve eksik harfi
 * yığındaki sonraki aileden (ext) alır. Bu yüzden latin kesitinde yedek (fallback) aile üretilmez — aksi hâlde
 * sistem yazı tipi ext'ten önce devreye girerdi.
 */
// next/font seçenekleri derleme anında okunur: değerler sabit metin olarak yazılmalı (değişken olmaz).

export const frauncesLatin = localFont({
  src: [
    { path: "./fonts/fraunces-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/fraunces-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/fraunces-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/fraunces-latin-500-italic.woff2", weight: "500", style: "italic" },
    { path: "./fonts/fraunces-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/fraunces-latin-600-italic.woff2", weight: "600", style: "italic" },
  ],
  variable: "--font-fraunces-l",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const frauncesExt = localFont({
  src: [
    { path: "./fonts/fraunces-latin-ext-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/fraunces-latin-ext-400-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/fraunces-latin-ext-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/fraunces-latin-ext-500-italic.woff2", weight: "500", style: "italic" },
    { path: "./fonts/fraunces-latin-ext-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/fraunces-latin-ext-600-italic.woff2", weight: "600", style: "italic" },
  ],
  variable: "--font-fraunces-x",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

export const manropeLatin = localFont({
  src: [
    { path: "./fonts/manrope-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/manrope-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/manrope-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/manrope-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-manrope-l",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const manropeExt = localFont({
  src: [
    { path: "./fonts/manrope-latin-ext-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/manrope-latin-ext-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/manrope-latin-ext-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/manrope-latin-ext-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-manrope-x",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

// Nunito: yalnız açılış sayfasının gövde yazısı (yuvarlak, sıcak; .ml-landing kapsamında). Lisans: fonts/nunito-OFL.txt.
export const nunitoLatin = localFont({
  src: [
    { path: "./fonts/nunito-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/nunito-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/nunito-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "./fonts/nunito-latin-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-nunito-l",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const nunitoExt = localFont({
  src: [
    { path: "./fonts/nunito-latin-ext-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/nunito-latin-ext-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/nunito-latin-ext-700-normal.woff2", weight: "700", style: "normal" },
    { path: "./fonts/nunito-latin-ext-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-nunito-x",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

export const fontVariables = [frauncesLatin, frauncesExt, manropeLatin, manropeExt, nunitoLatin, nunitoExt]
  .map((f) => f.variable)
  .join(" ");
