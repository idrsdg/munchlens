"use client";

import { useRouter } from "next/navigation";
import { Sparkles, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/context";

export default function UpgradeSoon() {
  const t = useT();
  const router = useRouter();

  function back() {
    if (window.history.length > 1) router.back();
    else router.push("/");
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-5 py-12 bg-background">
      <div data-in className="ml-rise ml-glass w-full max-w-md rounded-3xl border border-border p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 w-14 h-14 rounded-2xl bg-orange-100 dark:bg-orange-950 flex items-center justify-center">
          <Sparkles className="h-7 w-7 text-orange-500" />
        </div>
        <h1 className="text-2xl font-black">{t.upgradePage.title}</h1>
        <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{t.upgradePage.desc}</p>
        <Button variant="outline" onClick={back} className="mt-7 rounded-xl gap-2">
          <ArrowLeft className="h-4 w-4" /> {t.upgradePage.back}
        </Button>
      </div>
    </main>
  );
}
