"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Crown, Settings, LogOut, CreditCard, Pencil, Flame, Target, Zap, ArrowRight } from "lucide-react";
import ProfilEditSheet from "./profil-edit-sheet";
import ProfilReferral from "./profil-referral";
import ProfilPushToggle from "./profil-push-toggle";
import Link from "next/link";
import { useT } from "@/lib/i18n/context";
import PageHead from "@/components/brand/page-head";

interface Props {
  user: any;
  sub: any;
  session: { user?: { image?: string | null; name?: string | null; email?: string | null } | null };
  success?: string;
  canceled?: string;
}

export default function ProfilClient({ user, sub, session, success, canceled }: Props) {
  const t = useT();
  const [showEdit, setShowEdit] = useState(false);

  const isPro = user?.isPro;

  const GOAL_LABELS: Record<string, string> = {
    ver: t.profile.goalLose,
    kor: t.profile.goalKeep,
    al: t.profile.goalGain,
  };

  async function handleSignOut() {
    const { signOut } = await import("next-auth/react");
    await signOut({ callbackUrl: "/giris" });
  }

  const bmi = user?.heightCm && user?.weightKg
    ? +(user.weightKg / Math.pow(user.heightCm / 100, 2)).toFixed(1)
    : null;
  const bmiCategory = bmi
    ? bmi < 18.5 ? { label: t.profile.bmiUnder, tone: "text-ink-2" }
    : bmi < 25   ? { label: t.profile.bmiNormal, tone: "text-foreground" }
    : bmi < 30   ? { label: t.profile.bmiOver, tone: "text-persimmon-ink dark:text-persimmon" }
    :              { label: t.profile.bmiObese, tone: "text-persimmon-ink dark:text-persimmon" }
    : null;

  return (
    <div className="mx-auto max-w-[880px] space-y-5 px-[18px] py-6 md:px-12 md:py-9">
      <PageHead
        eyebrow={session?.user?.email ?? undefined}
        title={t.profile.title}
        actions={
          <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}>
            <Pencil className="h-3.5 w-3.5" />
            {t.profile.edit}
          </Button>
        }
      />

      {/* Notifications */}
      {success && (
        <div role="status" className="ml-panel flex items-center gap-3 p-4 text-sm">
          <span className="ml-dot" aria-hidden />
          {t.profile.proActivated}
        </div>
      )}
      {canceled && (
        <div role="status" className="rounded-[14px] border border-rule bg-transparent p-4 text-sm text-ink-2">
          {t.profile.paymentCanceled}
        </div>
      )}

      {/* User Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-5">
            {session?.user?.image ? (
              <img
                src={session.user.image}
                alt={t.profile.title}
                className="h-16 w-16 rounded-full ring-1 ring-[var(--panel-edge)]"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink font-sans text-xl font-semibold text-background">
                {session?.user?.name?.[0]?.toUpperCase() || "U"}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-display text-[24px] leading-tight tracking-[-0.015em]">{user?.name || "–"}</p>
              <p className="truncate text-sm text-ink-2">{session?.user?.email}</p>
              <div className="mt-2 flex items-center gap-2">
                {isPro ? (
                  <Badge variant="accent">
                    <Crown className="mr-1 h-3 w-3" /> {t.profile.pro}
                  </Badge>
                ) : (
                  <Badge>{t.profile.free}</Badge>
                )}
                {user?.dietType && user.dietType !== "normal" && (
                  <Badge variant="outline">{user.dietType}</Badge>
                )}
              </div>
            </div>
          </div>

          {/* Body measurements */}
          {(user?.heightCm || user?.weightKg || user?.goalType) && (
            <div className="mt-5 border-t border-rule-2 pt-5">
              <div className="grid grid-cols-3 gap-px overflow-hidden rounded-[12px] border border-rule bg-rule">
                {user.heightCm && (
                  <div className="bg-card px-4 py-3.5">
                    <p className="ml-num text-[22px] leading-none">{user.heightCm}<small className="ml-1 text-[11px] text-ink-3">cm</small></p>
                    <p className="ml-cap mt-2">{t.profile.height}</p>
                  </div>
                )}
                {user.weightKg && (
                  <div className="bg-card px-4 py-3.5">
                    <p className="ml-num text-[22px] leading-none">{user.weightKg}<small className="ml-1 text-[11px] text-ink-3">kg</small></p>
                    <p className="ml-cap mt-2">{t.profile.weight}</p>
                  </div>
                )}
                {user.goalType && (
                  <div className="bg-card px-4 py-3.5">
                    <p className="font-display text-[19px] leading-none">{GOAL_LABELS[user.goalType] || user.goalType}</p>
                    <p className="ml-cap mt-2">{t.profile.goalLabel}</p>
                  </div>
                )}
              </div>
              {bmi && bmiCategory && (
                <div className="mt-3 flex items-center justify-between rounded-[12px] bg-surface-2 px-4 py-3 shadow-[inset_0_0_0_1px_var(--panel-edge)]">
                  <div>
                    <p className="ml-cap">BMI</p>
                    <p className={`ml-num mt-1 text-[26px] leading-none ${bmiCategory.tone}`}>{bmi}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${bmiCategory.tone}`}>{bmiCategory.label}</p>
                    <p className="ml-num mt-1 text-[11px] text-ink-3">18,5 — 24,9 {t.profile.bmiIdeal}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upgrade (fiyatsız) */}
      {!isPro && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="ml-cap">{t.nav.upgrade}</p>
                <p className="mt-2 font-display text-[26px] leading-tight tracking-[-0.02em]">{t.profile.upgrade}</p>
                <p className="mt-1.5 max-w-[32em] text-sm text-ink-2">{t.profile.upgradeDesc}</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[12px] bg-background shadow-[inset_0_0_0_1px_var(--panel-edge)]">
                <Crown className="h-5 w-5 text-persimmon" />
              </span>
            </div>
            {/* Fiyat gösterilmez: üst paket henüz yalnız "yakında" sayfası. */}
            <Button asChild variant="accent" className="mt-5">
              <Link href="/ust-paket">{t.profile.upgrade} <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Pro active */}
      {isPro && sub && (
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-[12px] bg-background shadow-[inset_0_0_0_1px_var(--panel-edge)]">
                <Crown className="h-5 w-5 text-persimmon" />
              </span>
              <div>
                <p className="font-semibold">{t.profile.proActive}</p>
                {sub.currentPeriodEnd && (
                  <p className="ml-num mt-0.5 text-xs text-ink-2">
                    {t.profile.renewalDate} {new Date(sub.currentPeriodEnd).toLocaleDateString()}
                  </p>
                )}
                {sub.cancelAtPeriodEnd && (
                  <p className="mt-0.5 text-xs text-destructive">{t.profile.cancelAtEnd}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Goal progress bar */}
      {user?.weightKg && user?.targetWeightKg && user?.weightKg !== user?.targetWeightKg && (() => {
        const start = user.weightKg;
        const target = user.targetWeightKg;
        const remaining = Math.abs(start - target).toFixed(1);
        return (
          <Card>
            <CardContent className="px-5 py-4">
              <div className="mb-3 flex items-center justify-between">
                <Link href="/takip" className="flex items-center gap-1 text-sm font-semibold transition-colors hover:text-persimmon">
                  {t.profile.goalProgress}
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <span className="ml-num text-sm">
                  {remaining} {t.common.kg}
                </span>
              </div>
              <div className="ml-num flex items-center gap-3 text-xs text-ink-2">
                <span>{start}kg</span>
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-rule-2">
                  <div className="h-full rounded-full bg-ink" style={{ width: "35%" }} />
                </div>
                <span>{target}kg</span>
              </div>
            </CardContent>
          </Card>
        );
      })()}

      {/* Stats */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-[22px]">{t.profile.statsTitle}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-3 pt-0">
          {[
            { icon: Flame, value: user?.currentStreak || 0, label: t.profile.currentStreak, hot: true },
            { icon: Zap, value: user?.longestStreak || 0, label: t.profile.longestStreak },
            { icon: Target, value: user?.dailyCalorieGoal || "–", label: t.profile.kcalGoal },
          ].map(({ icon: Icon, value, label, hot }) => (
            <div key={label} className="flex flex-col gap-3 rounded-[12px] bg-surface-2 p-3.5 shadow-[inset_0_0_0_1px_var(--panel-edge)]">
              <Icon className={`h-[18px] w-[18px] ${hot ? "text-persimmon" : "text-ink-2"}`} />
              <p className="ml-num text-[26px] leading-none">{value}</p>
              <p className="ml-cap">{label}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Referral */}
      <ProfilReferral />

      {/* Push notifications toggle */}
      <ProfilPushToggle />

      {/* Menu */}
      <Card>
        <CardContent className="divide-y divide-rule-2 py-1">
          <button
            type="button"
            onClick={() => setShowEdit(true)}
            className="flex w-full items-center gap-3 py-3.5 text-left text-sm transition-colors hover:text-persimmon"
          >
            <Settings className="h-4 w-4 text-ink-2" />
            {t.profile.settings}
          </button>
          {isPro && (
            <a
              href="https://app.lemonsqueezy.com/my-orders"
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center gap-3 py-3.5 text-left text-sm text-ink-2 transition-colors hover:text-foreground"
            >
              <CreditCard className="h-4 w-4" />
              {t.profile.manageSubscription}
            </a>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 py-3.5 text-sm text-destructive transition-colors hover:opacity-80"
          >
            <LogOut className="h-4 w-4" />
            {t.profile.signout}
          </button>
        </CardContent>
      </Card>

      {/* Edit Sheet */}
      <ProfilEditSheet
        open={showEdit}
        onClose={() => setShowEdit(false)}
        user={user || {}}
      />
    </div>
  );
}
