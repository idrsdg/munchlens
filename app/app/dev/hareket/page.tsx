import Link from "next/link";
import { notFound } from "next/navigation";

const PAGES = ["acilis", "ust-paket", "giris", "onboarding", "dashboard", "fotograf", "tarama", "plan", "tarifler", "tarif-detay", "analizler", "takip", "alisveris", "profil"];

/** YALNIZ GELİŞTİRME: hareket önizlemesi dizini. Üretimde 404. */
export default function DevPreviewIndex() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto max-w-md space-y-2 p-8">
      <h1 className="text-lg font-bold">Hareket önizlemesi (yalnız geliştirme)</h1>
      <ul className="space-y-1 text-sm">
        {PAGES.map((p) => <li key={p}><Link className="text-primary underline" href={`/dev/hareket/${p}`}>{p}</Link></li>)}
      </ul>
      <p className="text-xs text-muted-foreground">tarama?auto=1 → örnek fotoğraf + analiz (sahte yanıt, gerçek yapay zekâ çağrısı yok).</p>
    </main>
  );
}
