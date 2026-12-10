import type { Metadata } from "next";
import UpgradeSoon from "./upgrade-soon";

export const metadata: Metadata = { robots: { index: false } };

/** Üst paket bekleme sayfası: fiyat yok, yalnız "yakında" bilgisi. */
export default function UstPaketPage() {
  return <UpgradeSoon />;
}
