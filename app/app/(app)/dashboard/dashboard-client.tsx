"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import FotografYukle from "@/components/fotograf-yukle/fotograf-yukle";
import YemekAra from "@/components/yemek-ara/yemek-ara";
import BarkodScanner from "@/components/barkod-scanner/barkod-scanner";
import { Camera, Search, Barcode, Plus, Minus, ChevronDown, ChevronUp, Utensils } from "lucide-react";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import PageHead from "@/components/brand/page-head";
import Dials from "@/components/instrument/dials";
import ExpandTiles from "@/components/motion/expand-tiles";
import PressButton from "@/components/motion/press-button";
import { energySplit } from "@/lib/instrument";

interface Props {
  user: any;
  logs: any[];
  totals: { calories: number; protein: number; carbs: number; fat: number };
  totalWaterMl: number;
  today: string;
  todayPlan?: any;
  recentFoods?: any[];
}

const MEALS = ["kahvalti", "ogle", "ara_ogun", "aksam"] as const;
const MACRO_VAR = { protein: "var(--macro-p)", carbs: "var(--macro-c)", fat: "var(--macro-f)" } as const;

/** Enerji dağılımı çubuğu (protein mürekkep, karb grafit, yağ persimmon). */
function MxBar({ p, c, f, className }: { p: number; c: number; f: number; className?: string }) {
  const [sp, sc, sf] = energySplit(p, c, f);
  return (
    <div className={cn("flex h-1.5 overflow-hidden rounded-full bg-rule-2", className)} aria-hidden>
      <i className="block h-full" style={{ width: `${sp * 100}%`, background: MACRO_VAR.protein }} />
      <i className="block h-full" style={{ width: `${sc * 100}%`, background: MACRO_VAR.carbs }} />
      <i className="block h-full" style={{ width: `${sf * 100}%`, background: MACRO_VAR.fat }} />
    </div>
  );
}

/** ISO hafta numarası (gün dizgisinden; saat dilimi kaymasın diye UTC'de). */
function isoWeek(day: string) {
  const d = new Date(`${day}T00:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dow + 3);
  const firstThu = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((d.getTime() - firstThu.getTime()) / 86400000 - 3 + ((firstThu.getUTCDay() + 6) % 7)) / 7);
}

export default function DashboardClient({ user, logs, totals, totalWaterMl, today, todayPlan, recentFoods }: Props) {
  const t = useT();
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showBarcode, setShowBarcode] = useState(false);
  const [showPlan, setShowPlan] = useState(true);
  const [selectedMeal, setSelectedMeal] = useState<string>("ogle");
  const [waterMl, setWaterMl] = useState(totalWaterMl);
  const [waterLoading, setWaterLoading] = useState(false);

  const MEAL_LABELS: Record<string, string> = {
    kahvalti: t.addFood.breakfast,
    ogle: t.addFood.lunch,
    aksam: t.addFood.dinner,
    ara_ogun: t.addFood.snack,
  };
  const SOURCE_LABELS: Record<string, string> = {
    photo: t.addFood.fromPhoto,
    search: t.addFood.fromSearch,
    barcode: t.addFood.fromBarcode,
    manual: t.addFood.fromManual,
  };

  async function addWater(ml: number) {
    const newVal = Math.max(0, waterMl + ml);
    if (ml < 0 && waterMl === 0) return;
    setWaterLoading(true);
    setWaterMl(newVal);
    try {
      await fetch("/api/su", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: today, amountMl: ml }),
      });
    } catch {
      setWaterMl((prev) => prev - ml);
    } finally {
      setWaterLoading(false);
    }
  }

  const calorieGoal = user?.dailyCalorieGoal || 2000;
  const proteinGoal = user?.proteinGoalG || 150;
  const carbGoal = user?.carbGoalG || 250;
  const fatGoal = user?.fatGoalG || 65;
  const waterGoal = user?.waterGoalMl || 2000;

  const remaining = Math.max(0, calorieGoal - totals.calories);
  const glassesFull = Math.min(8, Math.floor(waterMl / (waterGoal / 8)));

  const mealGroups = logs.reduce((acc: Record<string, any[]>, log) => {
    const mt = log.mealType || "ara_ogun";
    if (!acc[mt]) acc[mt] = [];
    acc[mt].push(log);
    return acc;
  }, {});

  const dateDisplay = new Date(`${today}T12:00:00`).toLocaleDateString(t.dateLocale as any, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const title = dateDisplay.charAt(0).toLocaleUpperCase(t.dateLocale) + dateDisplay.slice(1);
  const name = user?.name?.split(" ")[0] || t.dashboard.defaultUser;
  const eyebrow = [
    `${t.addFood.diary} · ${t.dashboard.greeting}, ${name}`,
    `${t.addFood.week} ${isoWeek(today)}`,
    user?.currentStreak > 0 ? `${user.currentStreak} ${t.addFood.streakDays}` : null,
  ].filter(Boolean).join(" · ");
  const nf1 = new Intl.NumberFormat(t.dateLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nf0 = new Intl.NumberFormat(t.dateLocale, { maximumFractionDigits: 0 });

  function openAdd(kind: "photo" | "search" | "barcode", meal?: string) {
    if (meal) setSelectedMeal(meal);
    if (kind === "photo") setShowPhotoUpload(true);
    else if (kind === "search") setShowSearch(true);
    else setShowBarcode(true);
  }

  return (
    <div className="mx-auto max-w-[1280px] px-[18px] pb-10 pt-6 md:px-12 md:pt-9">
      <PageHead
        eyebrow={eyebrow}
        title={title}
        actions={
          <>
            <Button onClick={() => openAdd("photo")}>
              <Camera /> {t.dashboard.photo}
            </Button>
            <Button variant="outline" onClick={() => openAdd("search")}>
              <Search /> {t.dashboard.search}
            </Button>
            <Button variant="outline" onClick={() => openAdd("barcode")}>
              <Barcode /> {t.dashboard.barcode}
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[440px_minmax(0,1fr)]">
        {/* Sol: ölçü paneli (kadranlar, kalori, su) + bugünkü plan */}
        <div className="space-y-6">
          <section className="ml-panel overflow-hidden">
            <div className="px-3 pb-4 pt-3">
              <Dials
                locale={t.dateLocale}
                goalWord={t.addFood.goalWord}
                size="sm"
                items={[
                  { key: "kcal", label: t.addFood.energy, unit: t.common.kcal, value: totals.calories, goal: calorieGoal, big: true },
                  { key: "p", label: t.dashboard.protein, unit: "g", value: totals.protein, goal: proteinGoal },
                  { key: "c", label: t.dashboard.carbs, unit: "g", value: totals.carbs, goal: carbGoal },
                  { key: "f", label: t.dashboard.fat, unit: "g", value: totals.fat, goal: fatGoal },
                ]}
              />
            </div>

            <div className="grid grid-cols-3 border-t border-rule-2 px-5 py-4 text-left">
              <div>
                <div className="ml-cap">{t.dashboard.consumed}</div>
                <div className="ml-num mt-2 text-[20px] leading-none">{nf0.format(totals.calories)}</div>
              </div>
              <div>
                <div className="ml-cap">{t.dashboard.goal}</div>
                <div className="ml-num mt-2 text-[20px] leading-none">{nf0.format(calorieGoal)}</div>
              </div>
              <div>
                <div className="ml-cap">{t.dashboard.remaining}</div>
                <div className={cn("ml-num mt-2 text-[20px] leading-none", remaining === 0 && "text-persimmon")}>
                  {remaining === 0 ? t.addFood.full : nf0.format(remaining)}
                </div>
              </div>
            </div>

            <div className="border-t border-rule-2 px-5 pb-5 pt-4">
              <div className="mb-2.5 flex items-baseline justify-between">
                <span className="ml-cap font-semibold text-foreground">{t.dashboard.water}</span>
                <span className="ml-num text-[15px]">
                  {glassesFull} <small className="ml-cap">/ 8 {t.addFood.glasses}</small>
                </span>
              </div>
              <div className="flex gap-1.5" role="img" aria-label={`${t.dashboard.water}: ${waterMl} ${t.common.ml} / ${waterGoal} ${t.common.ml}`}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <i key={i} className={cn("block h-[26px] flex-1 rounded-[5px] transition-colors duration-300", i < glassesFull ? "bg-ink" : "bg-rule-2")} />
                ))}
              </div>
              <div className="mt-3 flex items-center gap-1.5">
                <span className="ml-num mr-auto text-[11px] text-ink-3">{waterMl} {t.common.ml} / {waterGoal} {t.common.ml}</span>
                <PressButton
                  disabled={waterLoading || waterMl === 0}
                  onClick={() => addWater(-250)}
                  aria-label={`${t.addFood.removeWater} 250 ${t.common.ml}`}
                  className="ml-num inline-flex h-8 items-center gap-1 rounded-full border border-foreground/15 px-3 text-[11.5px] transition-colors hover:border-foreground disabled:opacity-40"
                >
                  <Minus className="h-3 w-3" />250
                </PressButton>
                {[250, 500].map((ml) => (
                  <PressButton
                    key={ml}
                    disabled={waterLoading}
                    onClick={() => addWater(ml)}
                    aria-label={`${t.addFood.addWater} ${ml} ${t.common.ml}`}
                    className="ml-num inline-flex h-8 items-center gap-1 rounded-full border border-foreground/15 px-3 text-[11.5px] transition-colors hover:border-foreground disabled:opacity-50"
                  >
                    <Plus className="h-3 w-3" />{ml}
                  </PressButton>
                ))}
              </div>
            </div>
          </section>

          {/* Bugünkü AI planı */}
          {todayPlan && (
            <section className="ml-panel px-5 py-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[20px] leading-tight">{t.dashboard.todayPlan}</h2>
                <button
                  type="button"
                  onClick={() => setShowPlan((v) => !v)}
                  aria-expanded={showPlan}
                  aria-label={t.addFood.togglePlan}
                  className="rounded-full p-1.5 text-ink-2 transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                >
                  {showPlan ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
              </div>
              {showPlan && (
                <div className="mt-2 divide-y divide-rule-2">
                  {(["kahvalti", "ogle", "aksam", "ara_ogun"] as const).map((key) => {
                    const meal = todayPlan.meals?.[key];
                    if (!meal) return null;
                    return (
                      <div key={key} className="flex items-start gap-3 py-2.5">
                        <span className="ml-cap w-[74px] shrink-0 pt-1 font-semibold text-foreground">{MEAL_LABELS[key]}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-[16px] leading-snug">{meal.name}</p>
                          <p className="ml-num text-[11px] text-ink-3">{meal.portion}</p>
                        </div>
                        <span className="ml-num shrink-0 pt-0.5 text-[14px]">
                          {meal.calories} <small className="text-[10.5px] text-ink-3">{t.common.kcal}</small>
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>

        {/* Sağ: öğün günlüğü + son yenenler */}
        <div className="space-y-6">
          <section className="ml-panel px-4 py-1 md:px-[22px] md:py-1.5">
            {MEALS.map((meal, idx) => {
              const mealLogs: any[] = mealGroups[meal] || [];
              const sum = (k: string) => mealLogs.reduce((s: number, l: any) => s + (l[k] || 0), 0);
              const kcal = sum("calories"), p = sum("proteinG"), c = sum("carbG"), f = sum("fatG");
              const time = mealLogs[0]?.loggedAt
                ? new Date(mealLogs[0].loggedAt).toLocaleTimeString(t.dateLocale, { hour: "2-digit", minute: "2-digit" })
                : null;
              const source = mealLogs[0]?.source ? SOURCE_LABELS[mealLogs[0].source] : null;
              const empty = mealLogs.length === 0;
              return (
                <div
                  key={meal}
                  className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-3 border-b border-rule-2 py-[18px] last:border-b-0 md:grid-cols-[74px_60px_minmax(0,1fr)_auto] md:gap-[18px]"
                >
                  <div className="ml-cap hidden font-semibold text-foreground md:block">
                    {MEAL_LABELS[meal]}
                    <small className="mt-1 block font-medium text-ink-3">{time ?? "—"}</small>
                  </div>
                  <div
                    className={cn(
                      "grid h-[52px] w-[52px] content-end gap-1.5 rounded-[12px] p-1.5 md:h-[60px] md:w-[60px] md:p-2",
                      empty ? "shadow-[inset_0_0_0_1px_var(--rule)]" : "bg-background shadow-[inset_0_0_0_1px_var(--panel-edge)]",
                    )}
                  >
                    {!empty && (
                      <>
                        <b className="ml-num text-[12px] font-medium leading-none md:text-[13px]">{Math.round(kcal)}</b>
                        <MxBar p={p} c={c} f={f} className="h-1" />
                      </>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="ml-cap mb-1 md:hidden">{MEAL_LABELS[meal]}{time ? ` · ${time}` : ""}</div>
                    {empty ? (
                      <>
                        <p className="font-display text-[17px] leading-tight text-ink-3 md:text-[21px]">{t.addFood.noEntry}</p>
                        <p className="ml-num mt-1.5 hidden text-[11px] text-ink-3 md:block">{MEAL_LABELS[meal]}</p>
                      </>
                    ) : (
                      <>
                        <p className="font-display text-[17px] leading-tight tracking-[-0.01em] md:text-[21px]">
                          {mealLogs.map((l: any) => l.foodName).join(", ")}
                        </p>
                        <p className="ml-num mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[11px] text-ink-3">
                          <span>No. {String(idx + 1).padStart(2, "0")}{source ? ` · ${source}` : ""}</span>
                          <span>P {nf1.format(p)} · K {nf1.format(c)} · Y {nf1.format(f)} g</span>
                        </p>
                        {mealLogs.length > 1 && (
                          <ul className="ml-num mt-2 space-y-0.5 text-[11px] text-ink-2">
                            {mealLogs.map((log: any) => (
                              <li key={log.id} className="flex justify-between gap-3">
                                <span className="truncate">{log.foodName}{log.portionDescription ? ` · ${log.portionDescription}` : ""}</span>
                                <span className="shrink-0">{Math.round(log.calories)} {t.common.kcal}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {mealLogs.length === 1 && mealLogs[0].portionDescription && (
                          <p className="ml-num mt-1 text-[11px] text-ink-2">{mealLogs[0].portionDescription}</p>
                        )}
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {!empty && (
                      <div className="ml-num text-right text-[18px] leading-none md:text-[22px]">
                        {Math.round(kcal)}
                        <small className="mt-1.5 block text-[10.5px] tracking-normal text-ink-3">{t.common.kcal}</small>
                      </div>
                    )}
                    <Button
                      size={empty ? "sm" : "icon"}
                      variant={empty ? "outline" : "ghost"}
                      className={empty ? "" : "h-8 w-8"}
                      aria-label={`${t.common.add}: ${MEAL_LABELS[meal]}`}
                      onClick={() => openAdd("search", meal)}
                    >
                      {empty ? t.common.add : <Plus />}
                    </Button>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Son yenenler */}
          {recentFoods && recentFoods.length > 0 && (
            <section className="ml-panel px-5 pb-5 pt-4">
              <h2 className="mb-3 text-[20px] leading-tight">{t.dashboard.recentFoods}</h2>
              {/* Karo yerinde açılır: porsiyon + makrolar + öğüne ekle (komşular yerinden oynamaz). */}
              <ExpandTiles
                label={t.dashboard.recentFoods}
                items={recentFoods.map((food: any) => ({
                  id: food.foodName,
                  title: food.foodName,
                  meta: `${Math.round(food.calories)} ${t.common.kcal}`,
                  icon: <Utensils className="h-4 w-4 text-ink" />,
                  rows: [
                    <div key="m" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {food.portionDescription && <span className="font-medium text-foreground">{food.portionDescription}</span>}
                      {([["protein", t.dashboard.protein, food.proteinG], ["carbs", t.dashboard.carbs, food.carbG], ["fat", t.dashboard.fat, food.fatG]] as const).map(([k, label, g]) => (
                        <span key={k} className="inline-flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: MACRO_VAR[k] }} />
                          {label} <b className="ml-num font-medium text-foreground">{Math.round(g || 0)}g</b>
                        </span>
                      ))}
                    </div>,
                    <div key="a" className="flex items-center justify-between gap-2">
                      <span className="ml-cap">{MEAL_LABELS[selectedMeal]}</span>
                      <Button
                        size="sm"
                        className="h-8 gap-1"
                        onClick={async () => {
                          try {
                            await fetch("/api/log", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                date: today,
                                mealType: selectedMeal,
                                foodName: food.foodName,
                                calories: food.calories,
                                proteinG: food.proteinG,
                                carbG: food.carbG,
                                fatG: food.fatG,
                                portionDescription: food.portionDescription,
                                source: "manual",
                              }),
                            });
                            window.location.reload();
                          } catch {}
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" /> {t.common.add}
                      </Button>
                    </div>,
                  ],
                }))}
              />
            </section>
          )}
        </div>
      </div>

      {showPhotoUpload && (
        <FotografYukle mealType={selectedMeal} date={today} onClose={() => setShowPhotoUpload(false)}
          onSuccess={() => { setShowPhotoUpload(false); window.location.reload(); }} />
      )}
      {showSearch && (
        <YemekAra mealType={selectedMeal} date={today} onClose={() => setShowSearch(false)}
          onSuccess={() => { setShowSearch(false); window.location.reload(); }} />
      )}
      {showBarcode && (
        <BarkodScanner mealType={selectedMeal} date={today} onClose={() => setShowBarcode(false)}
          onSuccess={() => { setShowBarcode(false); window.location.reload(); }} />
      )}
    </div>
  );
}
