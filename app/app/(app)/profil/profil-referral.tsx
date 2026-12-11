"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Check, Share2, Users } from "lucide-react";
import { toast } from "sonner";
import { useT } from "@/lib/i18n/context";

export default function ProfilReferral() {
  const t = useT();
  const [code, setCode] = useState<string | null>(null);
  const [invitedCount, setInvitedCount] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/referral")
      .then((r) => r.json())
      .then((d) => {
        if (d.code) {
          setCode(d.code);
          setInvitedCount(d.invitedCount || 0);
        }
      })
      .catch(() => {});
  }, []);

  async function copyCode() {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success(t.profilePage.codeCopied);
    setTimeout(() => setCopied(false), 2000);
  }

  async function shareWhatsApp() {
    if (!code) return;
    const text = `${t.profilePage.shareWhatsApp} ${window.location.origin}/giris?ref=${code}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  }

  async function shareTwitter() {
    if (!code) return;
    const text = `${t.profilePage.shareX} ${code}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, "_blank");
  }

  if (!code) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2.5 text-[22px]">
          <Users className="h-[18px] w-[18px] text-persimmon" />
          {t.profilePage.inviteTitle}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        <div>
          <p className="ml-cap mb-2">{t.profilePage.yourCode}</p>
          <div className="flex items-center gap-2">
            <div className="ml-num flex-1 rounded-full bg-surface-2 px-4 py-2.5 text-sm font-semibold tracking-[0.18em] shadow-[inset_0_0_0_1px_var(--panel-edge)]">
              {code}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={copyCode}
              className="min-w-[96px]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-persimmon" />
                  {t.profilePage.copied}
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  {t.profilePage.copy}
                </>
              )}
            </Button>
          </div>
        </div>

        {invitedCount > 0 && (
          <p className="text-xs text-ink-2">
            {t.profilePage.invitedCount.replace("{n}", String(invitedCount))}
          </p>
        )}

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={shareWhatsApp}
            className="flex-1"
          >
            <Share2 className="h-3.5 w-3.5" />
            WhatsApp
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={shareTwitter}
            className="flex-1"
          >
            <Share2 className="h-3.5 w-3.5" />
            X / Twitter
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
