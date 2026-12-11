"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  ChevronRight, ChevronLeft, Check, Info, Flame, Scale, Dumbbell, Armchair, Footprints, Activity, Bike, Target, Lightbulb,
  Utensils, Leaf, Salad, Egg, Beef, Wheat, Moon,
} from "lucide-react";
import Logo from "@/components/brand/logo";
import { useT } from "@/lib/i18n/context";
import PressButton from "@/components/motion/press-button";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";

// --- Types ---
type GoalType = "ver" | "kor" | "al";
type ActivityLevel = "hareketsiz" | "az_aktif" | "orta" | "cok_aktif";
type DietType = "normal" | "vegan" | "vejetaryen" | "keto" | "paleo" | "glutensiz" | "helal";

interface FormData {
  goalType: GoalType | null;
  gender: "male" | "female" | null;
  age: string;
  heightCm: string;
  weightKg: string;
  targetWeightKg: string;
  activityLevel: ActivityLevel | null;
  dietType: DietType;
  allergies: string[];
}

function calcMacros(data: FormData) {
  const age = parseInt(data.age);
  const h = parseFloat(data.heightCm);
  const w = parseFloat(data.weightKg);
  if (!age || !h || !w || !data.gender || !data.activityLevel || !data.goalType) return null;

  const bmr = data.gender === "male"
    ? 10 * w + 6.25 * h - 5 * age + 5
    : 10 * w + 6.25 * h - 5 * age - 161;

  const mult: Record<ActivityLevel, number> = { hareketsiz: 1.2, az_aktif: 1.375, orta: 1.55, cok_aktif: 1.725 };
  let tdee = bmr * mult[data.activityLevel];
  if (data.goalType === "ver") tdee -= 400;
  else if (data.goalType === "al") tdee += 400;

  const calories = Math.round(tdee);
  return {
    calories,
    protein: Math.round((calories * 0.25) / 4),
    carbs: Math.round((calories * 0.45) / 4),
    fat: Math.round((calories * 0.30) / 9),
  };
}

// Ortak seçim kartı sınıfı: seçilince mürekkep çerçeve + kart zemini, değilse yarı saydam kart.
const choice = (selected: boolean) => cn(
  "relative w-full rounded-[14px] border text-left transition-[box-shadow,background-color,border-color,color] duration-200",
  selected
    ? "border-foreground bg-card shadow-[var(--sh-2)]"
    : "border-[var(--panel-edge)] bg-card/60 hover:bg-card hover:shadow-[var(--sh-1)]",
);
const Ico = ({ icon: Icon, hot }: { icon: typeof Flame; hot?: boolean }) => (
  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[12px] bg-background shadow-[inset_0_0_0_1px_var(--panel-edge)]">
    <Icon className={cn("h-[22px] w-[22px]", hot ? "text-persimmon" : "text-foreground")} />
  </span>
);
const Tick = ({ on }: { on: boolean }) => (
  <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border", on ? "border-foreground bg-foreground text-background" : "border-rule")}>
    {on && <Check className="h-3.5 w-3.5" />}
  </span>
);
const Note = ({ icon: Icon = Info, children }: { icon?: typeof Info; children: React.ReactNode }) => (
  <div className="flex items-start gap-3 rounded-[12px] bg-surface-2 px-4 py-3 shadow-[inset_0_0_0_1px_var(--panel-edge)]">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-persimmon" />
    <p className="text-xs leading-relaxed text-ink-2">{children}</p>
  </div>
);

// ─── STEP 1: Goal ─────────────────────────────────────────────────────────────
function StepGoal({ value, onChange }: { value: GoalType | null; onChange: (v: GoalType) => void }) {
  const t = useT();
  const goals = [
    { key: "ver" as GoalType, icon: Flame, label: t.onboarding.goalLose, desc: t.onboarding.goalLoseDesc, badge: t.onboarding.goalLoseBadge, fact: t.onboarding.goalLoseFact },
    { key: "kor" as GoalType, icon: Scale, label: t.onboarding.goalKeep, desc: t.onboarding.goalKeepDesc, badge: t.onboarding.goalKeepBadge, fact: t.onboarding.goalKeepFact },
    { key: "al" as GoalType, icon: Dumbbell, label: t.onboarding.goalGain, desc: t.onboarding.goalGainDesc, badge: t.onboarding.goalGainBadge, fact: t.onboarding.goalGainFact },
  ];

  return (
    <div className="space-y-3">
      <Note>
        <span className="font-semibold text-foreground">{t.onboarding.statsBanner}</span> {t.onboarding.statsBannerSub}
      </Note>

      {goals.map((g) => {
        const selected = value === g.key;
        return (
          <PressButton key={g.key} type="button" amount={0.5} aria-pressed={selected} onClick={() => onChange(g.key)} className={choice(selected)}>
            <div className="flex items-center gap-4 p-4">
              <Ico icon={g.icon} hot={g.key === "ver"} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-[22px] leading-tight tracking-[-0.015em]">{g.label}</p>
                  <span className="ml-cap rounded-full bg-foreground/[0.06] px-2 py-1 text-[10px]">{g.badge}</span>
                </div>
                <p className="mt-0.5 text-sm text-ink-2">{g.desc}</p>
              </div>
              <Tick on={selected} />
            </div>
            <div className="border-t border-rule-2 px-4 py-2.5">
              <p className="ml-num text-[11px] text-ink-2">{g.fact}</p>
            </div>
          </PressButton>
        );
      })}
    </div>
  );
}

// ─── STEP 2: Personal Info ─────────────────────────────────────────────────────
function StepPersonal({ data, onChange }: { data: FormData; onChange: (k: keyof FormData, v: any) => void }) {
  const t = useT();
  return (
    <div className="space-y-6">
      <Note>{t.onboarding.bmrInfo}</Note>

      {/* Gender */}
      <div>
        <p className="ml-cap mb-3">{t.onboarding.gender}</p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { key: "male", label: t.onboarding.genderMale },
            { key: "female", label: t.onboarding.genderFemale },
          ].map((g) => {
            const selected = data.gender === g.key;
            return (
              <PressButton key={g.key} type="button" amount={0.5} aria-pressed={selected} onClick={() => onChange("gender", g.key)} className={choice(selected)}>
                <div className="flex items-center justify-between gap-3 px-4 py-4">
                  <span className="font-display text-[20px] leading-none">{g.label}</span>
                  <Tick on={selected} />
                </div>
              </PressButton>
            );
          })}
        </div>
      </div>

      {/* Measurements */}
      <div>
        <p className="ml-cap mb-3">{t.onboarding.measurements}</p>
        <div className="grid grid-cols-3 gap-px overflow-hidden rounded-[14px] border border-rule bg-rule">
          {[
            { key: "age", label: t.onboarding.age, unit: t.onboarding.ageUnit, placeholder: "25" },
            { key: "heightCm", label: t.onboarding.height, unit: t.common.cm, placeholder: "170" },
            { key: "weightKg", label: t.onboarding.weight, unit: t.common.kg, placeholder: "70" },
          ].map((f) => (
            <label key={f.key} className="block bg-card px-3 py-3.5 text-center">
              <span className="ml-cap block">{f.label}</span>
              <Input
                type="number"
                inputMode="decimal"
                value={(data as any)[f.key]}
                onChange={(e) => onChange(f.key as keyof FormData, e.target.value)}
                className="ml-num mt-2 h-auto border-0 bg-transparent p-0 text-center text-[26px] shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                placeholder={f.placeholder}
              />
              <span className="ml-num mt-1 block text-[11px] text-ink-3">{f.unit}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── STEP 3: Activity & Target ─────────────────────────────────────────────────
function StepTarget({ data, onChange }: { data: FormData; onChange: (k: keyof FormData, v: any) => void }) {
  const t = useT();
  const activities = [
    { key: "hareketsiz", label: t.onboarding.actSedentary, desc: t.onboarding.actSedentaryDesc, icon: Armchair, kcal: "×1.2" },
    { key: "az_aktif", label: t.onboarding.actLight, desc: t.onboarding.actLightDesc, icon: Footprints, kcal: "×1.375" },
    { key: "orta", label: t.onboarding.actModerate, desc: t.onboarding.actModerateDesc, icon: Bike, kcal: "×1.55" },
    { key: "cok_aktif", label: t.onboarding.actActive, desc: t.onboarding.actActiveDesc, icon: Activity, kcal: "×1.725" },
  ];

  return (
    <div className="space-y-5">
      <div className="ml-panel flex items-center gap-4 p-4">
        <Ico icon={Target} hot />
        <div>
          <p className="ml-cap mb-2">{t.onboarding.targetWeight}</p>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              inputMode="decimal"
              value={data.targetWeightKg}
              onChange={(e) => onChange("targetWeightKg", e.target.value)}
              className="ml-num w-24 text-center text-lg"
              placeholder="65"
              aria-label={t.onboarding.targetWeight}
            />
            <span className="ml-num text-sm text-ink-2">kg</span>
          </div>
        </div>
      </div>

      <div>
        <p className="ml-cap mb-3">{t.onboarding.activityLevel}</p>
        <div className="space-y-2">
          {activities.map((a) => {
            const selected = data.activityLevel === a.key;
            return (
              <PressButton key={a.key} type="button" amount={0.5} aria-pressed={selected} onClick={() => onChange("activityLevel", a.key)} className={choice(selected)}>
                <div className="flex items-center gap-3 p-3.5">
                  <Ico icon={a.icon} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{a.label}</p>
                    <p className="text-xs text-ink-2">{a.desc}</p>
                  </div>
                  <span className="ml-num shrink-0 text-xs text-ink-2">{a.kcal}</span>
                  <Tick on={selected} />
                </div>
              </PressButton>
            );
          })}
        </div>
      </div>

      <Note icon={Lightbulb}>{t.onboarding.activityTip}</Note>
    </div>
  );
}

// ─── STEP 4: Diet ─────────────────────────────────────────────────────────────
function StepDiet({ data, onChange }: { data: FormData; onChange: (k: keyof FormData, v: any) => void }) {
  const t = useT();
  const diets: { key: DietType; label: string; icon: typeof Flame; desc: string }[] = [
    { key: "normal", label: t.onboarding.dietNormal, icon: Utensils, desc: t.onboarding.dietNormalDesc },
    { key: "vegan", label: t.onboarding.dietVegan, icon: Leaf, desc: t.onboarding.dietVeganDesc },
    { key: "vejetaryen", label: t.onboarding.dietVegetarian, icon: Salad, desc: t.onboarding.dietVegetarianDesc },
    { key: "keto", label: t.onboarding.dietKeto, icon: Egg, desc: t.onboarding.dietKetoDesc },
    { key: "paleo", label: t.onboarding.dietPaleo, icon: Beef, desc: t.onboarding.dietPaleoDesc },
    { key: "glutensiz", label: t.onboarding.dietGlutenFree, icon: Wheat, desc: t.onboarding.dietGlutenFreeDesc },
    { key: "helal", label: t.onboarding.dietHalal, icon: Moon, desc: t.onboarding.dietHalalDesc },
  ];

  // Kaydedilen değer Türkçe kalır (API ve mevcut veri); görünen ad dile göre.
  const allergyOptions = ["Gluten", "Laktoz", "Yumurta", "Fındık", "Deniz ürünleri", "Balık", "Soya", "Susam"];
  const allergyLabel = (v: string) => t.onboardingPage.allergyLabels[allergyOptions.indexOf(v)] ?? v;

  function toggleAllergy(a: string) {
    const cur = data.allergies;
    onChange("allergies", cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="ml-cap mb-3">{t.onboarding.dietStyle}</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {diets.map((d) => {
            const selected = data.dietType === d.key;
            return (
              <PressButton key={d.key} type="button" amount={0.5} aria-pressed={selected} onClick={() => onChange("dietType", d.key)} className={choice(selected)}>
                <div className="flex items-center gap-3 p-3">
                  <d.icon className="h-5 w-5 shrink-0 text-ink-2" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{d.label}</p>
                    <p className="truncate text-xs text-ink-2">{d.desc}</p>
                  </div>
                  <Tick on={selected} />
                </div>
              </PressButton>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <p className="ml-cap">{t.onboarding.allergies}</p>
          <span className="ml-num rounded-full bg-foreground/[0.06] px-2 py-0.5 text-[10.5px] text-ink-2">{t.common.optional}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {allergyOptions.map((a) => {
            const selected = data.allergies.includes(a);
            return (
              <PressButton
                key={a}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleAllergy(a)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-[background-color,border-color,color] duration-200",
                  selected
                    ? "border-persimmon bg-persimmon/10 text-persimmon-ink dark:text-persimmon"
                    : "border-foreground/20 text-ink-2 hover:border-foreground hover:text-foreground",
                )}
              >
                {selected && <Check className="h-3.5 w-3.5" />}
                {allergyLabel(a)}
              </PressButton>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── STEP 5: Summary ──────────────────────────────────────────────────────────
function StepSummary({ data, consent, onConsent }: { data: FormData; consent: boolean; onConsent: (v: boolean) => void }) {
  const t = useT();
  const macros = calcMacros(data);
  if (!macros) return null;

  const goalLabel: Record<GoalType, string> = {
    ver: t.onboarding.goalLose,
    kor: t.onboarding.goalKeep,
    al: t.onboarding.goalGain,
  };
  const actLabel: Record<ActivityLevel, string> = {
    hareketsiz: t.onboarding.actSedentary,
    az_aktif: t.onboarding.actLight,
    orta: t.onboarding.actModerate,
    cok_aktif: t.onboarding.actActive,
  };

  const macroItems = [
    { label: t.onboarding.protein, value: macros.protein, unit: "g", bar: "bg-macro-p", pct: 25 },
    { label: t.onboarding.carbs, value: macros.carbs, unit: "g", bar: "bg-macro-c", pct: 45 },
    { label: t.onboarding.fat, value: macros.fat, unit: "g", bar: "bg-macro-f", pct: 30 },
  ];

  const tips = [t.onboarding.tip1, t.onboarding.tip2, t.onboarding.tip3, t.onboarding.tip4];
  const tip = tips[Math.floor(Math.random() * tips.length)];

  return (
    <div className="space-y-4">
      {/* Günlük kalori: ölçüm kartı */}
      <div className="ml-panel overflow-hidden">
        <div className="px-5 pb-4 pt-5">
          <div className="flex items-center justify-between">
            <p className="ml-cap">{t.onboarding.dailyCalorie}</p>
            <span className="ml-cap inline-flex items-center gap-2"><span className="ml-dot" />{goalLabel[data.goalType!]}</span>
          </div>
          <p className="mt-3 flex items-baseline gap-2.5">
            <span className="ml-num text-[60px] leading-[0.9] tracking-[-0.05em]">{macros.calories}</span>
            <span className="font-display text-lg text-ink-2">kcal · {t.onboarding.perDay}</span>
          </p>
        </div>
        <div className="grid grid-cols-3 border-t border-rule-2">
          {macroItems.map((m, i) => (
            <div key={m.label} className={cn("px-4 py-3.5", i > 0 && "border-l border-rule-2")}>
              <p className="ml-num text-[22px] leading-none">{m.value}<span className="ml-1 text-[11px] text-ink-3">{m.unit}</span></p>
              <p className="ml-cap mt-2">{m.label}</p>
              <div className="mt-2.5 h-[3px] overflow-hidden rounded-full bg-rule-2">
                <div className={cn("h-full rounded-full", m.bar)} style={{ width: `${m.pct}%` }} />
              </div>
              <p className="ml-num mt-1.5 text-[10.5px] text-ink-3">%{m.pct}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Profile summary */}
      <div className="ml-panel overflow-hidden">
        <div className="border-b border-rule-2 px-5 py-3">
          <p className="ml-cap">{t.onboarding.profileSummary}</p>
        </div>
        <div className="space-y-2.5 px-5 py-4">
          {[
            { label: t.onboarding.activity, value: actLabel[data.activityLevel!] },
            { label: t.onboarding.targetWeight, value: `${data.targetWeightKg} kg` },
            { label: t.onboarding.dietLabel, value: data.dietType.charAt(0).toUpperCase() + data.dietType.slice(1) },
            ...(data.allergies.length > 0 ? [{ label: t.onboarding.allergies, value: data.allergies.join(", ") }] : []),
          ].map((row) => (
            <div key={row.label} className="flex justify-between gap-4 text-sm">
              <span className="text-ink-2">{row.label}</span>
              <span className="max-w-[60%] text-right font-medium">{row.value}</span>
            </div>
          ))}
        </div>
      </div>

      <Note icon={Lightbulb}>{tip}</Note>

      {/* KVKK m. 6: sağlık verisi için ayrı, işaretsiz başlayan açık rıza. İşaretlenmeden profil kaydedilmez. */}
      <label className="flex cursor-pointer items-start gap-3 rounded-[12px] bg-card px-4 py-3.5 shadow-[inset_0_0_0_1px_var(--panel-edge)]">
        <input
          type="checkbox"
          name="healthConsent"
          checked={consent}
          onChange={(e) => onConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--foreground)]"
        />
        <span className="text-xs leading-relaxed text-ink-2">
          {t.onboarding.healthConsent}{" "}
          <Link href="/gizlilik" target="_blank" className="underline">{t.onboarding.healthConsentMore}</Link>
        </span>
      </label>
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function OnboardingClient() {
  const t = useT();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [healthConsent, setHealthConsent] = useState(false);
  const [data, setData] = useState<FormData>({
    goalType: null,
    gender: null,
    age: "",
    heightCm: "",
    weightKg: "",
    targetWeightKg: "",
    activityLevel: null,
    dietType: "normal",
    allergies: [],
  });

  const STEPS = [
    { title: t.onboarding.step1Title, subtitle: t.onboarding.step1Sub },
    { title: t.onboarding.step2Title, subtitle: t.onboarding.step2Sub },
    { title: t.onboarding.step3Title, subtitle: t.onboarding.step3Sub },
    { title: t.onboarding.step4Title, subtitle: t.onboarding.step4Sub },
    { title: t.onboarding.step5Title, subtitle: t.onboarding.step5Sub },
  ];

  function update(key: keyof FormData, value: any) {
    setData((prev) => ({ ...prev, [key]: value }));
  }

  function canAdvance() {
    if (step === 0) return data.goalType !== null;
    if (step === 1) return data.gender !== null && !!data.age && !!data.heightCm && !!data.weightKg;
    if (step === 2) return !!data.targetWeightKg && data.activityLevel !== null;
    return true;
  }

  function handleGoalSelect(v: GoalType) {
    update("goalType", v);
    setTimeout(() => setStep(1), 350);
  }

  async function handleFinish() {
    const macros = calcMacros(data);
    if (!macros) { toast.error(t.onboarding.fillAll); return; }
    if (!healthConsent) { toast.error(t.onboarding.healthConsentRequired); return; }
    setSubmitting(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gender: data.gender,
          age: parseInt(data.age),
          heightCm: parseFloat(data.heightCm),
          weightKg: parseFloat(data.weightKg),
          targetWeightKg: parseFloat(data.targetWeightKg),
          goalType: data.goalType,
          activityLevel: data.activityLevel,
          dietType: data.dietType,
          allergies: data.allergies,
          dailyCalorieGoal: macros.calories,
          proteinGoalG: macros.protein,
          carbGoalG: macros.carbs,
          fatGoalG: macros.fat,
          healthConsent: true,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      toast.success(t.onboarding.created);
      router.push("/dashboard");
    } catch (e: any) {
      toast.error(e.message || t.common.error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen max-w-[560px] flex-col">
        {/* Header */}
        <div className="shrink-0 px-5 pb-4 pt-6 md:pt-10">
          <div className="mb-8 flex items-center justify-between gap-3">
            <Logo />
            <span className="ml-cap hidden sm:inline">{t.onboarding.brandTagline}</span>
          </div>

          {/* Adım çubukları yayla dolar (ileri/geri o anki hızla). */}
          <div className="mb-4 flex gap-1.5">
            {STEPS.map((_, i) => (
              <Progress key={i} value={i < step ? 100 : i === step ? 50 : 0} className="h-1 flex-1" />
            ))}
          </div>

          <p className="ml-cap">{t.common.step} {step + 1} {t.common.of} {STEPS.length}</p>
          <h1 className="ml-display mt-2 text-[32px] leading-[1.05] md:text-[38px]">{STEPS[step].title}</h1>
          <p className="mt-1.5 text-sm text-ink-2">{STEPS[step].subtitle}</p>
        </div>

        {/* Step content */}
        <div className="flex-1 px-5 pb-6">
          {/* Her adım yükselerek gelir (key ile yeniden takılır). */}
          <div key={step} data-in className="ml-rise">
            {step === 0 && <StepGoal value={data.goalType} onChange={handleGoalSelect} />}
            {step === 1 && <StepPersonal data={data} onChange={update} />}
            {step === 2 && <StepTarget data={data} onChange={update} />}
            {step === 3 && <StepDiet data={data} onChange={update} />}
            {step === 4 && <StepSummary data={data} consent={healthConsent} onConsent={setHealthConsent} />}
          </div>
        </div>

        {/* Footer nav */}
        {step > 0 && (
          <div className="sticky bottom-0 flex shrink-0 gap-3 border-t border-rule bg-background/85 px-5 py-4 backdrop-blur-[10px]">
            <Button variant="outline" size="lg" onClick={() => setStep((s) => s - 1)} className="px-5" aria-label={t.common.back}>
              <ChevronLeft className="h-5 w-5" />
            </Button>

            {step < 4 ? (
              <Button size="lg" className="flex-1" disabled={!canAdvance()} onClick={() => setStep((s) => s + 1)}>
                {t.common.continue} <ChevronRight className="h-5 w-5" />
              </Button>
            ) : (
              <Button variant="accent" size="lg" className="flex-1" disabled={submitting || !healthConsent} onClick={handleFinish}>
                {submitting ? t.common.saving : t.onboarding.start}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
