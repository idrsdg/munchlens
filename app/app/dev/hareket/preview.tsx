"use client";

/**
 * YALNIZ GELİŞTİRME: gerçek sayfa bileşenlerini örnek veriyle çizer (hareket dilinin ekran görüntüsüyle
 * doğrulanması için). `fetch` yalnız /api/* için örnek yanıt döner; başka hiçbir istek değişmez. Üretimde
 * bu yol 404 verir (page.tsx) ve proxy yalnız geliştirmede açar (auth.config.ts).
 */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import AppShell from "@/components/app-shell";
import DashboardClient from "@/app/(app)/dashboard/dashboard-client";
import PlanPage from "@/app/(app)/plan/page";
import TariflerPage from "@/app/(app)/tarifler/page";
import TarifDetayPage from "@/app/(app)/tarifler/[id]/page";
import AnalizlerPage from "@/app/(app)/analizler/page";
import TakipPage from "@/app/(app)/takip/page";
import AlisverisPage from "@/app/(app)/alisveris/page";
import ProfilClient from "@/app/(app)/profil/profil-client";
import FotografPage from "@/app/(app)/fotograf/page";
import FotografYukle from "@/components/fotograf-yukle/fotograf-yukle";
import UpgradeSoon from "@/app/ust-paket/upgrade-soon";
import GirisPage from "@/app/(auth)/giris/page";
import OnboardingClient from "@/app/onboarding/onboarding-client";
import LandingPage from "@/app/landing-page";
import {
  BOWL_PHOTO, sampleAnalysis, sampleAnalytics, samplePlan, sampleRecentFoods, sampleRecipeDetail, sampleRecipes,
  sampleShopping, sampleSub, sampleUser, sampleLogs, sampleWeight,
} from "./fixtures";

type Route = { body: unknown; delay?: number; status?: number };

function mockRoute(path: string, method: string): Route | null {
  if (path.startsWith("/api/ai/fotograf-analiz")) {
    // `?limit=1`: günlük hak dolmuş hâli (sunucunun 429 yanıtının birebir biçimi).
    const full = new URLSearchParams(location.search).get("limit") === "1";
    if (method === "GET") return { body: { remaining: full ? 0 : 2, limit: 2 } };
    if (full) return { body: { error: "Bugünlük ücretsiz hakkın doldu.", code: "photo_limit", remaining: 0, limit: 2, upgradeRequired: true }, status: 429 };
    return { body: { ...sampleAnalysis, remaining: 1, limit: 2 }, delay: 900 };
  }
  if (path.startsWith("/api/plan")) return { body: { plan: samplePlan } };
  if (path.startsWith("/api/tarifler/kaydet")) return { body: { ok: true } };
  if (path.startsWith("/api/tarifler/")) return { body: sampleRecipeDetail };
  if (path.startsWith("/api/tarifler")) return { body: { results: sampleRecipes } };
  if (path.startsWith("/api/analizler")) return { body: sampleAnalytics };
  if (path.startsWith("/api/takip")) return { body: sampleWeight };
  if (path.startsWith("/api/alisveris")) return method === "GET" ? { body: sampleShopping } : { body: { ok: true } };
  if (path.startsWith("/api/referral")) return { body: { code: "ELIF7Q2", invitedCount: 2 } };
  if (path.startsWith("/api/")) return { body: { ok: true } };
  return null;
}

function useFetchMock() {
  useState(() => {
    if (typeof window === "undefined") return null;
    const w = window as typeof window & { __mlMock?: boolean };
    if (w.__mlMock) return null;
    w.__mlMock = true;
    const real = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, location.href);
      const r = url.origin === location.origin ? mockRoute(url.pathname, (init?.method ?? "GET").toUpperCase()) : null;
      if (!r) return real(input, init);
      await new Promise((res) => setTimeout(res, r.delay ?? 200));
      return new Response(JSON.stringify(r.body), { status: r.status ?? 200, headers: { "Content-Type": "application/json" } });
    };
    return null;
  });
}

/** Tarama önizlemesi: örnek fotoğraf dosya seçicisine verilir; `?auto=1` ise analiz düğmesine de basılır. */
function ScanPreview() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    if (!open) return;
    let stop = false;
    (async () => {
      let input: HTMLInputElement | null = null;
      for (let i = 0; i < 50 && !input && !stop; i++) { input = document.querySelector('input[type="file"]'); if (!input) await new Promise((r) => setTimeout(r, 50)); }
      if (!input || stop) return;
      const blob = await (await fetch(BOWL_PHOTO)).blob();
      const dt = new DataTransfer();
      dt.items.add(new File([blob], "bowl.jpg", { type: blob.type || "image/jpeg" }));
      input.files = dt.files;
      input.dispatchEvent(new Event("change", { bubbles: true }));
      if (new URLSearchParams(location.search).get("auto") !== "1") return;
      for (let i = 0; i < 60 && !stop; i++) {
        const btn = document.querySelector<HTMLButtonElement>("[data-ml-analyze]");
        if (btn) { btn.click(); return; }
        await new Promise((r) => setTimeout(r, 50));
      }
    })();
    return () => { stop = true; };
  }, [open]);
  return (
    <>
      <FotografPage />
      {open && <FotografYukle mealType="ogle" date={new Date().toISOString().split("T")[0]} onClose={() => setOpen(false)} onSuccess={() => setOpen(false)} />}
    </>
  );
}

const today = new Date().toISOString().split("T")[0];
const sum = (k: "calories" | "proteinG" | "carbG" | "fatG") => sampleLogs.reduce((a, l) => a + l[k], 0);

const PAGES: Record<string, { shell: boolean; render: () => React.ReactNode }> = {
  acilis: { shell: false, render: () => <LandingPage /> },
  "ust-paket": { shell: false, render: () => <UpgradeSoon /> },
  giris: { shell: false, render: () => <GirisPage /> },
  onboarding: { shell: false, render: () => <OnboardingClient /> },
  dashboard: {
    shell: true,
    render: () => (
      <DashboardClient
        user={sampleUser} logs={sampleLogs} today={today} totalWaterMl={1250} recentFoods={sampleRecentFoods}
        todayPlan={samplePlan.planData.days[0]}
        totals={{ calories: sum("calories"), protein: sum("proteinG"), carbs: sum("carbG"), fat: sum("fatG") }}
      />
    ),
  },
  tarama: { shell: true, render: () => <ScanPreview /> },
  fotograf: { shell: true, render: () => <FotografPage /> },
  plan: { shell: true, render: () => <PlanPage /> },
  tarifler: { shell: true, render: () => <TariflerPage /> },
  "tarif-detay": { shell: true, render: () => <TarifDetayPage /> },
  analizler: { shell: true, render: () => <AnalizlerPage /> },
  takip: { shell: true, render: () => <TakipPage /> },
  alisveris: { shell: true, render: () => <AlisverisPage /> },
  profil: { shell: true, render: () => <ProfilClient user={sampleUser} sub={sampleSub} session={{ user: { name: sampleUser.name, email: sampleUser.email, image: null } }} /> },
};

export default function Preview({ sayfa }: { sayfa: string }) {
  useFetchMock();
  // Ekran görüntüsü betiği bildirimi tetikleyebilsin diye (yalnız önizleme).
  useEffect(() => { (window as typeof window & { __mlToast?: typeof toast }).__mlToast = toast; }, []);
  const page = PAGES[sayfa];
  if (!page) return <p className="p-8 text-sm">Bilinmeyen önizleme: {sayfa}</p>;
  const nav: Record<string, string> = { dashboard: "/dashboard", tarama: "/dashboard", fotograf: "/dashboard", plan: "/plan", tarifler: "/tarifler", "tarif-detay": "/tarifler", analizler: "/analizler", takip: "/takip", alisveris: "/alisveris", profil: "/profil" };
  return page.shell ? <AppShell isPro={false} activeHref={nav[sayfa]}>{page.render()}</AppShell> : <>{page.render()}</>;
}
