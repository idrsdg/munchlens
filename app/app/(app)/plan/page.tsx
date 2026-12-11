"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, CalendarDays, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/context";
import PageHead from "@/components/brand/page-head";
import { SlidingPill } from "@/components/motion/sliding-pill";
import PressButton from "@/components/motion/press-button";

interface MealItem {
  name: string;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}
interface DayPlan {
  dayName: string;
  meals: { kahvalti: MealItem; ogle: MealItem; aksam: MealItem; ara_ogun: MealItem };
  totalCalories: number;
}
interface Plan {
  id: string;
  weekStartDate: string;
  planData: { days: DayPlan[] };
  totalCaloriesAvg: number;
  createdAt: string;
}

function getMonday(d = new Date()) {
  const date = new Date(d);
  const day = date.getDay();
  date.setDate(date.getDate() - (day === 0 ? 6 : day - 1));
  return date.toISOString().split("T")[0];
}
function addDays(dateStr: string, n: number) {
  const d = new Date(dateStr); d.setDate(d.getDate() + n); return d;
}

/** Enerji dağılımı çubuğu: protein (mürekkep), karbonhidrat (grafit), yağ (persimmon) kcal oranında. */
function MacroSplit({ p, c, f, className }: { p: number; c: number; f: number; className?: string }) {
  const e = [p * 4, c * 4, f * 9];
  const tot = e[0] + e[1] + e[2] || 1;
  return (
    <div aria-hidden className={cn("flex h-1.5 overflow-hidden rounded-full bg-rule-2", className)}>
      <i className="block h-full bg-macro-p" style={{ width: `${(e[0] / tot) * 100}%` }} />
      <i className="block h-full bg-macro-c" style={{ width: `${(e[1] / tot) * 100}%` }} />
      <i className="block h-full bg-macro-f" style={{ width: `${(e[2] / tot) * 100}%` }} />
    </div>
  );
}

function MealCard({ type, meal, labels, macros, order = 0 }: {
  order?: number;
  type: string;
  meal: MealItem;
  labels: Record<string, { label: string; no: string }>;
  macros: { protein: string; carbs: string; fat: string };
}) {
  const cfg = labels[type];
  return (
    <div data-in className="ml-rise grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 border-b border-rule-2 py-4 last:border-b-0" style={{ animationDelay: `${order * 60}ms` }}>
      <div className="min-w-0">
        <p className="ml-cap text-foreground">{cfg.label} <span className="text-ink-3">· No. {cfg.no}</span></p>
        <p className="mt-2 font-display text-[21px] leading-tight tracking-[-0.01em]">{meal.name}</p>
        <p className="ml-num mt-1 text-[12px] text-ink-2">{meal.portion}</p>
      </div>
      <p className="ml-num text-right text-[22px] leading-none">
        {meal.calories}
        <small className="mt-1 block text-[10.5px] tracking-normal text-ink-3">kcal</small>
      </p>
      <div className="col-span-2">
        <MacroSplit p={meal.protein} c={meal.carbs} f={meal.fat} className="max-w-[260px]" />
        <p className="ml-num mt-2 text-[11.5px] text-ink-2">
          {macros.protein} {meal.protein} g · {macros.carbs} {meal.carbs} g · {macros.fat} {meal.fat} g
        </p>
      </div>
    </div>
  );
}

export default function PlanPage() {
  const t = useT();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedDay, setSelectedDay] = useState(0);
  const [weekStart] = useState(getMonday());

  const MEAL_LABELS: Record<string, { label: string; no: string }> = {
    kahvalti: { label: t.plan.breakfast, no: "01" },
    ogle:     { label: t.plan.lunch,     no: "02" },
    aksam:    { label: t.plan.dinner,    no: "03" },
    ara_ogun: { label: t.plan.snack,     no: "04" },
  };

  const fetchPlan = useCallback(async () => {
    setLoadingPlan(true);
    try {
      const res = await fetch(`/api/plan?week=${weekStart}`);
      const data = await res.json();
      setPlan(data.plan);
    } catch { toast.error(t.plan.failedLoad); }
    finally { setLoadingPlan(false); }
  }, [weekStart, t.plan.failedLoad]);

  useEffect(() => { fetchPlan(); }, [fetchPlan]);

  async function generate() {
    setGenerating(true);
    try {
      const res = await fetch("/api/plan", { method: "POST" });
      if (!res.ok) { const err = await res.json(); throw new Error(err.error); }
      const data = await res.json();
      setPlan(data.plan);
      setSelectedDay(0);
      toast.success(t.plan.success);
    } catch (e: any) {
      toast.error(e.message || t.plan.failedGenerate);
    } finally { setGenerating(false); }
  }

  const dayTabs = plan?.planData?.days?.map((d, i) => {
    const date = addDays(weekStart, i);
    const isToday = date.toISOString().split("T")[0] === new Date().toISOString().split("T")[0];
    return { label: date.toLocaleDateString(t.dateLocale as any, { weekday: "short" }), date: date.getDate(), isToday };
  }) ?? [];

  const currentDay = plan?.planData?.days?.[selectedDay];

  return (
    <div className="mx-auto max-w-[1280px] px-[18px] py-6 md:px-12 md:py-9">
      <PageHead
        eyebrow={`AI · ${t.plan.sevenDays}`}
        title={t.plan.title}
        subtitle={`${new Date(weekStart).toLocaleDateString(t.dateLocale as any, { day: "numeric", month: "long" })} ${t.plan.subtitle}`}
        actions={plan && (
          <Button variant="outline" size="sm" onClick={generate} disabled={generating} className="shrink-0">
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            <span className="hidden sm:inline">{t.plan.refresh}</span>
          </Button>
        )}
      />

      {loadingPlan && <div className="flex justify-center py-24"><Loader2 className="h-7 w-7 animate-spin text-ink-3" /></div>}

      {!loadingPlan && !plan && (
        <div className="ml-panel mx-auto mt-4 max-w-[640px] px-6 py-12 text-center md:px-10">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-[12px] bg-background shadow-[inset_0_0_0_1px_var(--panel-edge)]">
            <CalendarDays className="h-6 w-6" />
          </span>
          <h2 className="mt-6 text-[30px] leading-tight">{t.plan.noplan}</h2>
          <p className="mx-auto mt-3 max-w-sm text-[15px] text-muted-foreground">{t.plan.noplanDesc}</p>
          <div className="mx-auto mt-8 grid max-w-md grid-cols-3 gap-px overflow-hidden rounded-[12px] border border-rule bg-rule">
            {[t.plan.sevenDaysFeat, t.plan.fourMealsFeat, t.plan.personalFeat].map((label, i) => (
              <div key={label} className="bg-card px-3 py-4">
                <p className="ml-num text-[11px] text-ink-3">0{i + 1}</p>
                <p className="mt-1.5 text-[13px] font-semibold">{label}</p>
              </div>
            ))}
          </div>
          <Button onClick={generate} disabled={generating} size="lg" className="mt-8 w-full max-w-xs">
            {generating ? <><Loader2 className="h-5 w-5 animate-spin" />{t.plan.generating}</> : <><Sparkles className="h-5 w-5" />{t.plan.generate}</>}
          </Button>
          <p className="ml-num mt-3 text-[11.5px] text-ink-3">{t.plan.generatingTime}</p>
        </div>
      )}

      {!loadingPlan && plan && (
        <div className="space-y-5">
          {/* Seçili günün çerçevesi tek düğüm: gün değişince yayla kayar (şeritle birlikte kayar). */}
          <div className="group/pill relative grid grid-cols-7 gap-1.5 md:gap-2">
            <SlidingPill activeKey={selectedDay} className="rounded-[12px] bg-card shadow-[var(--sh-2)]" />
            {dayTabs.map((d, i) => (
              <PressButton key={i} data-pill-key={i} aria-pressed={selectedDay === i} onClick={() => setSelectedDay(i)}
                className={cn(
                  "relative flex flex-col items-start rounded-[12px] border px-2 py-2.5 text-left transition-colors duration-200 md:px-3.5 md:py-3",
                  selectedDay === i
                    ? "border-[var(--panel-edge)] bg-card shadow-[var(--sh-2)] group-data-[pill-ready]/pill:bg-transparent group-data-[pill-ready]/pill:shadow-none"
                    : "border-foreground/5 bg-card/55 hover:bg-card/80",
                )}>
                <span className="ml-cap flex w-full justify-between text-[10px] text-ink-3">
                  <span>{d.label}</span>
                  {d.isToday && <span className="hidden text-persimmon md:inline">{t.plan.today}</span>}
                </span>
                <span className="mt-1.5 font-display text-[19px] leading-none md:text-[26px]">{d.date}</span>
                {d.isToday && <span className="ml-dot mt-2 md:hidden" />}
              </PressButton>
            ))}
          </div>

          <div className="grid items-start gap-5 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-6">
            <aside className="ml-panel divide-y divide-rule-2">
              <div className="px-5 py-5">
                <p className="ml-cap">{t.plan.weeklyAvg}</p>
                <p className="ml-num mt-3 flex items-baseline gap-2 text-[46px] font-normal leading-[0.9] tracking-[-0.05em]">
                  {Math.round(plan.totalCaloriesAvg)}
                  <span className="font-display text-[17px] tracking-normal text-ink-2">kcal</span>
                </p>
                <p className="ml-num mt-3 text-[11px] text-ink-3">{t.plan.perDay}</p>
              </div>
              {currentDay && (
                <div className="px-5 py-5">
                  <p className="ml-cap">{t.plan.daily}</p>
                  <p className="ml-num mt-3 text-[30px] leading-none tracking-[-0.04em]">{currentDay.totalCalories} <small className="text-[12px] tracking-normal text-ink-3">kcal</small></p>
                  {(() => {
                    const ms = Object.values(currentDay.meals);
                    const P = ms.reduce((a, m) => a + m.protein, 0), C = ms.reduce((a, m) => a + m.carbs, 0), F = ms.reduce((a, m) => a + m.fat, 0);
                    return (
                      <>
                        <MacroSplit p={P} c={C} f={F} className="mt-4" />
                        <dl className="mt-3 grid grid-cols-3 gap-2">
                          {[[t.dashboard.protein, P, "bg-macro-p"], [t.dashboard.carbs, C, "bg-macro-c"], [t.dashboard.fat, F, "bg-macro-f"]].map(([l, v, cl]) => (
                            <div key={l as string}>
                              <dt className="flex items-center gap-1.5 text-[11.5px] text-ink-2"><i className={cn("block h-1.5 w-1.5 rounded-full", cl as string)} />{l}</dt>
                              <dd className="ml-num mt-1 text-[15px]">{Math.round(v as number)} g</dd>
                            </div>
                          ))}
                        </dl>
                      </>
                    );
                  })()}
                </div>
              )}
            </aside>

            {currentDay && (
              <section className="ml-panel px-5 py-2 md:px-6">
                <div className="flex items-center gap-3 border-b border-rule pb-3 pt-4">
                  <h2 className="text-[24px] leading-tight">{currentDay.dayName}</h2>
                  {dayTabs[selectedDay]?.isToday && <Badge variant="accent">{t.plan.today}</Badge>}
                </div>
                {/* Gün değişince öğünler sırayla yükselerek gelir (key ile yeniden takılır). */}
                <div key={selectedDay}>
                  {(["kahvalti", "ogle", "aksam", "ara_ogun"] as const).map((m, i) => (
                    <MealCard key={m} order={i} type={m} meal={currentDay.meals[m]} labels={MEAL_LABELS} macros={{ protein: t.dashboard.protein, carbs: t.dashboard.carbs, fat: t.dashboard.fat }} />
                  ))}
                </div>
              </section>
            )}
          </div>

          <div className="flex justify-between">
            <Button variant="outline" size="sm" onClick={() => setSelectedDay((d) => Math.max(0, d - 1))} disabled={selectedDay === 0}>
              <ChevronLeft className="h-4 w-4" /> {t.plan.prev}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setSelectedDay((d) => Math.min(6, d + 1))} disabled={selectedDay === 6}>
              {t.plan.next} <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {generating && (
        <div role="status" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-background/85 backdrop-blur-sm">
          <span className="ml-dot" />
          <p className="ml-display mt-2 text-[30px]">{t.plan.generating}</p>
          <p className="text-sm text-muted-foreground">{t.plan.generatingMessage}</p>
          <div className="mt-3 h-[3px] w-48 overflow-hidden rounded-full bg-rule-2"><i className="block h-full w-1/3 animate-pulse rounded-full bg-ink" /></div>
        </div>
      )}
    </div>
  );
}
