import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { generateObject } from "ai";
import { gpt4o, PHOTO_ANALYSIS_SYSTEM_PROMPT } from "@/lib/openai";
import { redisQuotaStore } from "@/lib/redis";
import { consumePhotoQuota, peekPhotoQuota, refundPhotoQuota } from "@/lib/photo-quota";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

// Günlük hak: ücretsiz kullanıcı İstanbul gününe göre 2 analiz (lib/photo-quota.ts). Sunucuda uygulanır.

const FoodSchema = z.object({
  foods: z.array(
    z.object({
      name: z.string(),
      nameEn: z.string().optional(),
      portionDescription: z.string(),
      portionGrams: z.number(),
      calories: z.number(),
      protein: z.number(),
      carbs: z.number(),
      fat: z.number(),
      fiber: z.number().optional().default(0),
      confidence: z.number().min(0).max(1),
      // Fotoğraftaki yaklaşık merkez (0–1); analiz ekranındaki işaretler buraya konur. Yoksa ekran dağıtır.
      center: z.object({ x: z.number(), y: z.number() }).optional(),
    })
  ),
  totalCalories: z.number(),
  mealType: z.enum(["kahvalti", "ogle", "aksam", "ara_ogun"]).optional(),
  notes: z.string().optional(),
});

async function isProUser(userId: string): Promise<boolean> {
  const [user] = await db.select({ isPro: users.isPro }).from(users).where(eq(users.id, userId));
  return !!user?.isPro;
}

/** Kalan günlük hak (hak harcamaz): yükleme ekranındaki "Bugün N hakkın kaldı" için. */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Giriş yapmanız gerekiyor" }, { status: 401 });
  }
  try {
    const q = await peekPhotoQuota(redisQuotaStore(), session.user.id, await isProUser(session.user.id));
    return NextResponse.json({ remaining: q.remaining, limit: q.limit, resetAt: q.resetAt });
  } catch (error) {
    console.error("Fotoğraf hakkı okunamadı:", error);
    return NextResponse.json({ error: "Hak bilgisi alınamadı" }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Giriş yapmanız gerekiyor" }, { status: 401 });
  }

  const userId = session.user.id;

  // Görsel yoksa hak harcanmaz.
  // Görsel al
  const formData = await req.formData();
  const file = formData.get("image") as File | null;
  const base64 = formData.get("base64") as string | null;

  let imageUrl: string;

  if (base64) {
    imageUrl = base64.startsWith("data:") ? base64 : `data:image/jpeg;base64,${base64}`;
  } else if (file) {
    const bytes = await file.arrayBuffer();
    const b64 = Buffer.from(bytes).toString("base64");
    const mimeType = file.type || "image/jpeg";
    imageUrl = `data:${mimeType};base64,${b64}`;
  } else {
    return NextResponse.json({ error: "Görsel bulunamadı" }, { status: 400 });
  }

  // Günlük hak (sunucu tarafı, atomik): sınır doluysa yapay zekâ çağrılmaz.
  const store = redisQuotaStore();
  const now = new Date();
  let quota;
  try {
    quota = await consumePhotoQuota(store, userId, await isProUser(userId), now);
  } catch (error) {
    console.error("Fotoğraf hakkı kontrol edilemedi:", error);
    return NextResponse.json({ error: "Şu an analiz yapılamıyor. Lütfen biraz sonra tekrar deneyin." }, { status: 503 });
  }
  if (!quota.allowed) {
    return NextResponse.json(
      {
        error: "Bugünlük ücretsiz hakkın doldu.",
        code: "photo_limit",
        remaining: 0,
        limit: quota.limit,
        resetAt: quota.resetAt,
        upgradeRequired: true,
      },
      { status: 429 }
    );
  }

  try {
    const { object } = await generateObject({
      model: gpt4o,
      schema: FoodSchema,
      system: PHOTO_ANALYSIS_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              image: imageUrl,
            },
            {
              type: "text",
              text: "Bu yemek fotoğrafını analiz et ve besin değerlerini döndür.",
            },
          ],
        },
      ],
    });

    return NextResponse.json({
      ...object,
      remaining: quota.remaining,
      limit: quota.limit,
    });
  } catch (error) {
    console.error("Fotoğraf analiz hatası:", error);
    // Başarısız analiz hak yemez.
    await refundPhotoQuota(store, userId, now).catch(() => {});
    return NextResponse.json(
      { error: "Analiz sırasında hata oluştu. Lütfen tekrar deneyin." },
      { status: 500 }
    );
  }
}
