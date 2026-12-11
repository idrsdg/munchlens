"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import LanguageSwitcher from "@/components/language-switcher";
import { useT } from "@/lib/i18n/context";
import Logo from "@/components/brand/logo";
import SpringHeight from "@/components/motion/spring-height";

export default function GirisPage() {
  const t = useT();
  const [mode, setMode] = useState<"giris" | "kayit">("giris");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (mode === "kayit") {
      const res = await fetch("/api/kayit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.auth.registerFailed);
        setLoading(false);
        return;
      }
    }

    const result = await signIn("credentials", { email, password, callbackUrl: "/dashboard", redirect: false });
    if (result?.error) {
      setError(t.auth.wrongCredentials);
      setLoading(false);
      return;
    }
    window.location.href = "/dashboard";
  }

  async function handleGoogleSignIn() {
    await signIn("google", { callbackUrl: "/dashboard" });
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-[60px] max-w-[1280px] items-center justify-between px-[18px] md:h-[72px] md:px-12">
        <Logo />
        <LanguageSwitcher compact />
      </header>
      <div className="mx-auto grid w-full max-w-[1080px] items-start gap-12 px-[18px] pb-16 pt-6 md:pt-12 lg:grid-cols-[440px_minmax(0,1fr)] lg:gap-16 lg:px-12">
      <div className="mx-auto w-full max-w-[440px]">
        <div className="mb-7">
          <span className="ml-cap inline-flex items-center gap-2.5"><span className="ml-dot" />MunchLens</span>
          <p className="ml-display mt-3 text-[34px] leading-[1.05] md:text-[40px]">{t.auth.tagline}</p>
        </div>

        {/* Giriş ↔ kayıt: kart yerinde büyür/küçülür (yay), yeni alanlar yükselerek gelir. */}
        <Card>
          <SpringHeight>
          <CardHeader>
            <CardTitle className="text-[26px]">{mode === "giris" ? t.auth.welcome : t.auth.welcomeNew}</CardTitle>
            <CardDescription>{mode === "giris" ? t.auth.subLogin : t.auth.subRegister}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
              <svg className="mr-2.5 h-4 w-4" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              {mode === "giris" ? t.auth.googleLogin : t.auth.googleRegister}
            </Button>

            {mode === "kayit" && (
              <p data-in className="ml-rise rounded-[10px] bg-surface-2 px-4 py-2 text-center text-xs text-ink-2 shadow-[inset_0_0_0_1px_var(--panel-edge)]">
                {t.auth.googleTip}
              </p>
            )}

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-rule" /></div>
              <div className="relative flex justify-center">
                <span className="ml-cap bg-card px-2">{t.auth.or}</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === "kayit" && (
                <div data-in className="ml-rise">
                  <Label htmlFor="name">{t.auth.name}</Label>
                  <Input id="name" type="text" placeholder={t.auth.namePlaceholder} value={name} onChange={(e) => setName(e.target.value)} />
                </div>
              )}
              <div>
                <Label htmlFor="email">{t.auth.email}</Label>
                <Input id="email" type="email" placeholder={t.auth.emailPlaceholder} value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div>
                <Label htmlFor="password">{t.auth.password}</Label>
                <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
              </div>
              {error && <p data-in className="ml-rise text-sm text-destructive" role="alert">{error}</p>}
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? t.auth.loggingIn : mode === "giris" ? t.auth.login : t.auth.register}
              </Button>
            </form>

            <div className="text-center text-sm">
              {mode === "giris" ? (
                <span>{t.auth.noAccount}{" "}
                  <button type="button" onClick={() => { setMode("kayit"); setError(""); }} className="font-semibold underline decoration-persimmon underline-offset-4 hover:decoration-2">
                    {t.auth.registerLink}
                  </button>
                </span>
              ) : (
                <span>{t.auth.haveAccount}{" "}
                  <button type="button" onClick={() => { setMode("giris"); setError(""); }} className="font-semibold underline decoration-persimmon underline-offset-4 hover:decoration-2">
                    {t.auth.loginLink}
                  </button>
                </span>
              )}
            </div>

            {/* Kayıtta: koşullar + gizlilik metni okundu bilgisi; girişte yalnız iki bağlantı. */}
            {mode === "kayit" ? (
              <p className="text-center text-xs text-ink-2">
                {t.auth.termsText}{" "}
                <Link href="/kosullar" className="underline">{t.auth.terms}</Link>
                {t.auth.termsAnd}
                <Link href="/gizlilik" className="underline">{t.auth.privacy}</Link>
                {t.auth.termsAccept}
              </p>
            ) : (
              <p className="flex justify-center gap-4 text-xs text-ink-2">
                <Link href="/kosullar" className="underline">{t.auth.terms}</Link>
                <Link href="/gizlilik" className="underline">{t.auth.privacy}</Link>
              </p>
            )}
          </CardContent>
          </SpringHeight>
        </Card>
      </div>
      {/* Geniş ekranda gerçek yemek fotoğrafı (süs). */}
      <figure aria-hidden className="mt-[92px] hidden overflow-hidden rounded-[24px] bg-card p-2.5 shadow-[var(--sh-3)] ring-1 ring-[var(--panel-edge)] lg:block">
        <img src="/photos/ogle-kasesi.webp" alt="" width={1400} height={934} decoding="async" className="block aspect-[1400/934] w-full rounded-[18px] object-cover" />
      </figure>
      </div>
    </div>
  );
}
