import type { Metadata } from "next";
import LegalPage from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Kullanım Koşulları — MunchLens",
  description: "MunchLens kullanım koşulları: ücretsiz plan, günlük sınır, tıbbi tavsiye olmadığı, kabul edilebilir kullanım.",
};

export default function KosullarPage() {
  return <LegalPage kind="terms" />;
}
