import Link from "next/link";
import { blogPosts } from "@/lib/blog-posts";
import { ArrowRight, Clock } from "lucide-react";
import Logo from "@/components/brand/logo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog — MunchLens",
  description: "Beslenme, diyet ve sağlıklı yaşam hakkında uzman içerikleri.",
};

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-[60px] max-w-[1280px] items-center justify-between px-[18px] md:h-[72px] md:px-12">
        <Logo />
        <Link href="/giris" className="rounded-full bg-primary px-4 py-2 text-[13.5px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
          Ücretsiz Başla
        </Link>
      </header>

      {/* Başlık */}
      <div className="mx-auto max-w-[880px] px-[18px] pb-8 pt-8 md:px-12 md:pt-14">
        <span className="ml-cap inline-flex items-center gap-2.5"><span className="ml-dot" />MunchLens Blog</span>
        <h1 className="ml-display mt-4 text-[40px] leading-[1.02] md:text-[56px]">
          Beslenme, diyet ve <span className="text-persimmon">sağlıklı yaşam</span>
        </h1>
        <p className="mt-4 max-w-[34em] text-[17px] text-ink-2">
          Beslenme, diyet ve sağlıklı yaşam hakkında bilimsel içerikler
        </p>
      </div>

      {/* Yazılar: numaralı dizin */}
      <div className="mx-auto max-w-[880px] px-[18px] pb-10 md:px-12">
        <div className="ml-panel overflow-hidden">
          {blogPosts.map((post, i) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group grid grid-cols-[44px_minmax(0,1fr)_auto] items-start gap-4 border-b border-rule-2 px-5 py-5 transition-colors last:border-b-0 hover:bg-foreground/[0.02] md:grid-cols-[64px_minmax(0,1fr)_auto] md:px-6"
            >
              <span className="ml-num pt-1.5 text-[12px] text-ink-3">{String(i + 1).padStart(3, "0")}</span>
              <div className="min-w-0">
                <div className="ml-num mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-2">
                  <span className="uppercase tracking-[0.05em]">{post.category}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{post.readMinutes} dk</span>
                  <span>{new Date(post.publishedAt).toLocaleDateString("tr-TR")}</span>
                </div>
                <h2 className="font-display text-[21px] leading-tight tracking-[-0.015em] transition-colors group-hover:text-persimmon md:text-[24px]">
                  {post.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-sm text-ink-2">{post.excerpt}</p>
              </div>
              <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-ink-3 transition-colors group-hover:text-persimmon" />
            </Link>
          ))}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="mx-auto max-w-[880px] px-[18px] pb-16 text-center md:px-12">
        <p className="ml-display text-[32px] leading-tight md:text-[40px]">Beslenmenizi takip etmeye hazır mısınız?</p>
        <p className="mx-auto mt-3 max-w-[30em] text-[15px] text-ink-2">
          MunchLens ile fotoğrafla kalori sayın, AI ile haftalık plan yapın.
        </p>
        <Link
          href="/giris"
          className="mt-6 inline-flex h-[52px] items-center gap-2 rounded-full bg-persimmon px-7 text-[15px] font-semibold text-white shadow-[0_6px_18px_-6px_color-mix(in_srgb,var(--persimmon)_60%,transparent)] transition-colors hover:bg-persimmon-ink"
        >
          Ücretsiz Başla <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
