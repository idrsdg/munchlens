"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TrendingDown, TrendingUp, Minus, Scale, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { useT } from "@/lib/i18n/context";
import PageHead from "@/components/brand/page-head";

interface WeightLog { id: string; date: string; weightKg: number; notes?: string; }
interface TakipData { logs: WeightLog[]; currentWeight: number | null; targetWeight: number | null; goalType: "ver" | "kor" | "al"; }

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[10px] border border-[var(--panel-edge)] bg-card px-3 py-2 shadow-[var(--sh-2)]">
      <p className="ml-num text-[11px] text-ink-3">{label}</p>
      <p className="ml-num text-[15px] font-medium">{payload[0].value} kg</p>
    </div>
  );
}

const AXIS_TICK = { fontSize: 10, fill: "var(--ink-3)", fontFamily: "var(--font-mono)" };
const deltaClass = (d: number) => (d < 0 ? "text-foreground" : d > 0 ? "text-persimmon-ink dark:text-persimmon" : "text-ink-3");

export default function TakipPage() {
  const t = useT();
  const [data, setData] = useState<TakipData | null>(null);
  const [loading, setLoading] = useState(true);
  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  async function fetchData() {
    setLoading(true);
    try {
      const res = await fetch("/api/takip");
      if (!res.ok) throw new Error();
      setData(await res.json());
    } catch { toast.error(t.tracking.failedLoad); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchData(); }, []);

  async function logWeight() {
    const kg = parseFloat(weight);
    if (!kg || kg < 10 || kg > 500) { toast.error(t.tracking.invalidWeight); return; }
    setSaving(true);
    try {
      const res = await fetch("/api/takip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weightKg: kg, date: today, notes }),
      });
      if (!res.ok) throw new Error();
      toast.success(t.tracking.saved);
      setWeight(""); setNotes("");
      await fetchData();
    } catch { toast.error(t.tracking.failedSave); }
    finally { setSaving(false); }
  }

  const logs = data?.logs ?? [];
  const chartData = logs.slice(-30).map((l) => ({
    date: new Date(l.date).toLocaleDateString(t.dateLocale as any, { day: "numeric", month: "short" }),
    weight: l.weightKg,
  }));

  const latest = logs[logs.length - 1];
  const prev = logs[logs.length - 2];
  const diff = latest && prev ? latest.weightKg - prev.weightKg : null;
  const target = data?.targetWeight;
  const remaining = latest && target ? Math.abs(latest.weightKg - target) : null;

  const goalInfo = {
    ver: { label: t.tracking.goalLose, icon: TrendingDown },
    kor: { label: t.tracking.goalKeep, icon: Minus },
    al:  { label: t.tracking.goalGain, icon: TrendingUp },
  };
  const goal = goalInfo[data?.goalType ?? "kor"];
  const minWeight = Math.min(...logs.map((l) => l.weightKg), target ?? Infinity) - 2;
  const maxWeight = Math.max(...logs.map((l) => l.weightKg), target ?? 0) + 2;

  return (
    <div className="mx-auto max-w-[1280px] px-[18px] py-6 md:px-12 md:py-9">
      <PageHead eyebrow={goal.label} title={t.tracking.title} subtitle={t.tracking.subtitle} />

      {loading && <div className="flex justify-center py-20"><Loader2 className="h-7 w-7 animate-spin text-ink-3" /></div>}

      {!loading && data && (
        <div className="grid items-start gap-5 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-6">
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="ml-panel divide-y divide-rule-2">
              <div className="grid grid-cols-2">
                {[
                  { label: t.tracking.currentWeight, value: latest?.weightKg?.toFixed(1) ?? (data.currentWeight?.toFixed(1) ?? "—") },
                  { label: t.tracking.targetWeight, value: target?.toFixed(1) ?? "—" },
                ].map((m, i) => (
                  <div key={m.label} className={cn("px-5 py-5", i > 0 && "border-l border-rule-2")}>
                    <p className="ml-cap">{m.label}</p>
                    <p className="ml-num mt-3 text-[34px] leading-none tracking-[-0.04em]">{m.value}<small className="ml-1 text-[12px] tracking-normal text-ink-3">{t.common.kg}</small></p>
                  </div>
                ))}
              </div>
              {latest && target && (
                <div className="flex items-center gap-3 px-5 py-4">
                  <goal.icon className="h-5 w-5 shrink-0 text-ink-2" />
                  <div className="flex-1">
                    <p className="ml-num text-[15px]">{remaining?.toFixed(1)} {t.common.kg} <span className="font-sans text-ink-2">{t.tracking.remaining}</span></p>
                    <p className="mt-0.5 text-[12.5px] text-ink-2">{goal.label}</p>
                  </div>
                  {diff !== null && (
                    <span className={cn("ml-num shrink-0 rounded-full bg-foreground/[0.06] px-2.5 py-1 text-[12px] font-medium", deltaClass(diff))}>
                      {diff > 0 ? "+" : ""}{diff.toFixed(1)} {t.common.kg}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="ml-panel space-y-3 p-5">
              <p className="ml-cap flex items-center gap-2"><Plus className="h-3.5 w-3.5" />{t.tracking.logWeight}</p>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input type="number" value={weight} onChange={(e) => setWeight(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && logWeight()}
                    placeholder={t.tracking.weightPlaceholder} aria-label={t.tracking.logWeight}
                    className="ml-num h-12 pr-10 text-center text-lg" min={10} max={500} step={0.1} />
                  <span className="ml-num absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] text-ink-3">{t.common.kg}</span>
                </div>
                <Button onClick={logWeight} disabled={saving || !weight} className="h-12 px-6">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : t.tracking.save}
                </Button>
              </div>
              <Input placeholder={t.tracking.notesPlaceholder} aria-label={t.tracking.notesPlaceholder} value={notes} onChange={(e) => setNotes(e.target.value)} className="text-sm" />
            </div>
          </aside>

          <div className="space-y-5">
            {chartData.length > 1 ? (
              <div className="ml-panel p-5 md:p-6">
                <p className="ml-cap">{t.common.kg} · {chartData.length}</p>
                <h2 className="mt-2 text-[24px] leading-tight">{t.tracking.chartTitle}</h2>
                <div className="mt-5">
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={chartData} margin={{ top: 8, right: 18, bottom: 0, left: 0 }}>
                      <defs>
                        <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--macro-p)" stopOpacity={0.1} />
                          <stop offset="100%" stopColor="var(--macro-p)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="var(--rule-2)" />
                      <XAxis dataKey="date" tick={AXIS_TICK} tickLine={false} axisLine={{ stroke: "var(--rule)" }} interval="preserveStartEnd" />
                      <YAxis domain={[minWeight, maxWeight]} tick={AXIS_TICK} tickLine={false} axisLine={false} width={44} tickFormatter={(v) => `${Math.round(v)}`} />
                      <Tooltip content={<CustomTooltip />} cursor={{ stroke: "var(--rule)" }} />
                      {target && (
                        <ReferenceLine y={target} stroke="var(--persimmon)" strokeDasharray="4 4"
                          label={{ value: `${t.tracking.targetWeight} ${target} ${t.common.kg}`, position: "insideTopRight", fontSize: 10, fill: "var(--persimmon)", fontFamily: "var(--font-mono)" }} />
                      )}
                      <Area type="monotone" dataKey="weight" stroke="var(--macro-p)" strokeWidth={1.75} fill="url(#weightGrad)"
                        dot={{ fill: "var(--card)", stroke: "var(--macro-p)", r: 3.5, strokeWidth: 1.5 }} activeDot={{ r: 5, fill: "var(--persimmon)", strokeWidth: 0 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="ml-panel px-6 py-10 text-center">
                <Scale className="mx-auto h-7 w-7 text-ink-3" />
                <p className="mt-4 font-display text-[22px]">{t.tracking.noChart}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t.tracking.noChartDesc}</p>
              </div>
            )}

            {logs.length > 0 && (
              <div className="ml-panel overflow-hidden">
                <div className="border-b border-rule px-5 py-4">
                  <h2 className="text-[22px] leading-tight">{t.tracking.historyTitle}</h2>
                </div>
                <div className="divide-y divide-rule-2">
                  {[...logs].reverse().slice(0, 10).map((log, i) => {
                    const prev2 = [...logs].reverse()[i + 1];
                    const d = prev2 ? log.weightKg - prev2.weightKg : null;
                    return (
                      // Satırlar sırayla yükselir; yeni kayıt eklenince yalnız o satır gelir (anahtar sabit).
                      <div key={log.id} data-in className="ml-rise flex items-center justify-between gap-4 px-5 py-3.5" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                        <div className="min-w-0">
                          <p className="ml-num text-[13px]">
                            {new Date(log.date).toLocaleDateString(t.dateLocale as any, { weekday: "short", day: "numeric", month: "short" })}
                          </p>
                          {log.notes && <p className="mt-0.5 truncate text-[12.5px] text-ink-2">{log.notes}</p>}
                        </div>
                        <div className="flex items-baseline gap-3 text-right">
                          <span className="ml-num text-[17px]">{log.weightKg.toFixed(1)} <small className="text-[11px] text-ink-3">{t.common.kg}</small></span>
                          {d !== null && (
                            <span className={cn("ml-num w-12 text-[12px]", deltaClass(d))}>
                              {d > 0 ? "+" : ""}{d.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {logs.length === 0 && (
              <div className="ml-panel px-6 py-10 text-center">
                <Scale className="mx-auto h-7 w-7 text-ink-3" />
                <p className="mt-4 font-display text-[22px]">{t.tracking.noLogs}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t.tracking.noLogsDesc}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
