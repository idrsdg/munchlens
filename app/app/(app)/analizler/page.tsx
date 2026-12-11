"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { Loader2, BarChart2, Download } from "lucide-react";
import Dials, { type DialItem } from "@/components/instrument/dials";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/context";
import PageHead from "@/components/brand/page-head";
import { SlidingPill } from "@/components/motion/sliding-pill";
import PressButton from "@/components/motion/press-button";

interface DailySummary {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface Analytics {
  dailySummaries: DailySummary[];
  averages: { calories: number; protein: number; carbs: number; fat: number };
  topFoods: Array<{ name: string; count: number }>;
  mealDist: Record<string, number>;
  loggedDays: number;
  streak: number;
  goals: {
    dailyCalorieGoal: number | null;
    proteinGoalG: number | null;
    carbGoalG: number | null;
    fatGoalG: number | null;
  };
}

/** Öğün dağılımı: mürekkep, grafit, persimmon, sessiz gri (tema değişkenleri; koyu temada kendiliğinden döner). */
const PIE_COLORS = ["var(--macro-p)", "var(--macro-c)", "var(--persimmon)", "var(--ink-3)"];
const AXIS_TICK = { fontSize: 10, fill: "var(--ink-3)", fontFamily: "var(--font-mono)" };

export default function AnalizlerPage() {
  const t = useT();
  const [period, setPeriod] = useState("7");
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  const PERIOD_OPTIONS = [
    { value: "7", label: t.analysis.period7 },
    { value: "30", label: t.analysis.period30 },
  ];

  const MEAL_LABELS: Record<string, string> = {
    kahvalti: t.analysis.breakfast,
    ogle: t.analysis.lunch,
    aksam: t.analysis.dinner,
    ara_ogun: t.analysis.snack,
  };

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analizler?period=${period}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [period]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-60">
        <Loader2 className="h-7 w-7 animate-spin text-ink-3" />
      </div>
    );
  }

  if (!data) return null;

  const { dailySummaries, averages, topFoods, mealDist, loggedDays, streak, goals } = data;

  const chartData = dailySummaries.map((d) => ({
    date: d.date.slice(5),
    kcal: Math.round(d.calories),
  }));

  const mealPieData = Object.entries(mealDist)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ name: MEAL_LABELS[k] || k, value: v }));

  const macroDials: DialItem[] = [
    { key: "p", label: t.dashboard.protein, unit: "g", value: averages.protein, goal: goals.proteinGoalG || Math.max(1, averages.protein) },
    { key: "c", label: t.dashboard.carbs, unit: "g", value: averages.carbs, goal: goals.carbGoalG || Math.max(1, averages.carbs) },
    { key: "f", label: t.dashboard.fat, unit: "g", value: averages.fat, goal: goals.fatGoalG || Math.max(1, averages.fat) },
  ];

  const calGoalPct = goals.dailyCalorieGoal
    ? Math.round((averages.calories / goals.dailyCalorieGoal) * 100)
    : null;

  const tooltipStyle = {
    background: "var(--card)", border: "1px solid var(--panel-edge)", borderRadius: 10, boxShadow: "var(--sh-2)",
    fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--foreground)",
  };

  return (
    <div className="mx-auto max-w-[1280px] px-[18px] py-6 md:px-12 md:py-9">
      <PageHead
        eyebrow={`${loggedDays} ${t.analysis.loggedDays}`}
        title={t.analysis.title}
        actions={
          <>
            <a
              href="/api/analizler/export"
              download
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-foreground/20 px-4 text-[13.5px] font-semibold transition-colors hover:border-foreground"
            >
              <Download className="h-4 w-4" />
              {t.analyticsPage.csvDownload}
            </a>
            <div role="radiogroup" aria-label={t.analysis.title} className="group/pill relative flex rounded-full bg-foreground/[0.05] p-1">
              <SlidingPill activeKey={period} className="rounded-full bg-primary" />
              {PERIOD_OPTIONS.map((p) => (
                <PressButton
                  key={p.value}
                  role="radio"
                  aria-checked={period === p.value}
                  data-pill-key={p.value}
                  amount={0.6}
                  onClick={() => setPeriod(p.value)}
                  className={cn(
                    "relative rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200",
                    period === p.value ? "bg-primary text-primary-foreground group-data-[pill-ready]/pill:bg-transparent" : "text-ink-2 hover:text-foreground"
                  )}
                >
                  {p.label}
                </PressButton>
              ))}
            </div>
          </>
        }
      />

      {/* Summary readout */}
      <div className="ml-panel grid grid-cols-3">
        {[
          { label: t.analysis.avgKcal, value: averages.calories, extra: calGoalPct !== null ? `%${calGoalPct}` : null, hot: calGoalPct !== null && calGoalPct > 110 },
          { label: t.analysis.loggedDays, value: loggedDays, extra: null, hot: false },
          { label: t.analysis.streak, value: streak, extra: null, hot: false },
        ].map((m, i) => (
          <div key={m.label} className={cn("px-4 py-5 md:px-7 md:py-6", i > 0 && "border-l border-rule-2")}>
            <p className="ml-num text-[24px] leading-none tracking-[-0.04em] md:text-[34px]">
              {m.value}
              {m.extra && <small className={cn("ml-2 text-[12px] tracking-normal", m.hot ? "text-persimmon" : "text-ink-3")}>{m.extra}</small>}
            </p>
            <p className="ml-cap mt-3 text-[10px] md:text-[11px]">{m.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-6">
        <div className="space-y-5">
          {/* Calorie chart */}
          {chartData.length >= 2 ? (
            <Card>
              <CardHeader className="pb-2">
                <p className="ml-cap">{t.analysis.calorie} · kcal</p>
                <CardTitle className="text-[24px]">{t.analysis.dailyCalories}</CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={chartData} barSize={14}>
                    <CartesianGrid vertical={false} stroke="var(--rule-2)" />
                    <XAxis dataKey="date" tick={AXIS_TICK} tickLine={false} axisLine={{ stroke: "var(--rule)" }} interval="preserveStartEnd" />
                    <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={38} />
                    <Tooltip cursor={{ fill: "var(--foreground)", fillOpacity: 0.04 }} contentStyle={tooltipStyle} formatter={(v: number) => [`${v} kcal`, t.analysis.calorie]} />
                    {goals.dailyCalorieGoal && <ReferenceLine y={goals.dailyCalorieGoal} stroke="var(--persimmon)" strokeDasharray="4 4" />}
                    <Bar dataKey="kcal" fill="var(--macro-p)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
                {goals.dailyCalorieGoal && (
                  <p className="ml-num mt-2 flex items-center justify-center gap-2 text-[11px] text-ink-2">
                    <i className="block h-px w-5 border-t border-dashed border-persimmon" />
                    {t.analysis.goalLabel} {goals.dailyCalorieGoal} kcal/{t.analysis.perDay}
                  </p>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <BarChart2 className="mx-auto mb-3 h-7 w-7 text-ink-3" />
                <p className="text-sm text-muted-foreground">{t.analysis.notEnoughData}</p>
              </CardContent>
            </Card>
          )}

          {/* Top foods */}
          {topFoods.length > 0 && (
            <Card>
              <CardHeader className="pb-1">
                <CardTitle className="text-[24px]">{t.analysis.topFoods}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {topFoods.map((food, i) => (
                  <div key={food.name} className="flex items-center gap-4 border-b border-rule-2 py-3 last:border-0">
                    <span className="ml-num w-7 text-[11px] text-ink-3">{String(i + 1).padStart(3, "0")}</span>
                    <p className="flex-1 truncate font-display text-[18px]">{food.name}</p>
                    <span className="ml-num text-[13px] text-ink-2">{food.count}×</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-5">
          {/* Macro averages */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-[24px]">{t.analysis.macroAvg}</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Dials items={macroDials} locale={t.dateLocale} goalWord={t.analyticsPage.goalWord} />
            </CardContent>
          </Card>

          {/* Meal distribution */}
          {mealPieData.length > 0 && (
            <Card>
              <CardHeader className="pb-0">
                <CardTitle className="text-[24px]">{t.analysis.mealDist}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={mealPieData} cx="50%" cy="50%" innerRadius={52} outerRadius={74} paddingAngle={1.5} stroke="var(--card)" strokeWidth={2} dataKey="value">
                      {mealPieData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
                  {mealPieData.map((m, i) => (
                    <li key={m.name} className="flex items-center gap-2 text-[13px]">
                      <i className="block h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="flex-1 text-ink-2">{m.name}</span>
                      <span className="ml-num">{Math.round(m.value)}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
