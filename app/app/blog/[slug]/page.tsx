import { notFound } from "next/navigation";
import Link from "next/link";
import { blogPosts, getBlogPost } from "@/lib/blog-posts";
import Logo from "@/components/brand/logo";
import { ArrowLeft, Clock } from "lucide-react";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  return {
    title: `${post.title} — MunchLens Blog`,
    description: post.excerpt,
  };
}

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

// Very simple markdown renderer (headings, bold, lists, code blocks)
function renderMarkdown(md: string) {
  const lines = md.trim().split("\n");
  const result: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("## ")) {
      result.push(
        <h2 key={i} className="ml-display mb-3 mt-10 text-[28px] leading-tight">
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      result.push(
        <h3 key={i} className="mb-2 mt-6 font-display text-[21px] leading-tight">
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      result.push(
        <pre key={i} className="my-4 overflow-x-auto rounded-[12px] bg-surface-2 p-4 font-mono text-[13px] shadow-[inset_0_0_0_1px_var(--panel-edge)]">
          {codeLines.join("\n")}
        </pre>
      );
    } else if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith("- ")) {
        items.push(lines[i].slice(2));
        i++;
      }
      result.push(
        <ul key={i} className="my-3 list-inside list-disc space-y-1.5 text-[16px] leading-relaxed text-ink-2 marker:text-persimmon">
          {items.map((item, j) => (
            <li key={j} dangerouslySetInnerHTML={{ __html: item.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>") }} />
          ))}
        </ul>
      );
      continue;
    } else if (line.trim() === "") {
      // skip empty lines
    } else {
      const html = line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
      result.push(
        <p key={i} className="my-3 text-[16px] leading-[1.7] text-ink-2" dangerouslySetInnerHTML={{ __html: html }} />
      );
    }

    i++;
  }

  return result;
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  return (
    <div className="min-h-screen bg-background">
      {/* Back nav */}
      <div className="sticky top-0 z-10 border-b border-rule bg-background/85 backdrop-blur-[10px]">
        <div className="mx-auto flex h-[60px] max-w-[1280px] items-center justify-between px-[18px] md:px-12">
          <Logo />
          <Link href="/blog" className="flex items-center gap-1.5 text-sm font-medium text-ink-2 transition-colors hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" />
            Blog
          </Link>
        </div>
      </div>

      <article className="mx-auto max-w-[720px] px-[18px] py-10 md:py-14">
        {/* Header */}
        <header className="mb-10">
          <div className="ml-num mb-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-ink-2">
            <span className="inline-flex items-center gap-2 uppercase tracking-[0.05em]"><span className="ml-dot" />{post.category}</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {post.readMinutes} dk okuma
            </span>
            <span>
              {new Date(post.publishedAt).toLocaleDateString("tr-TR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
          <h1 className="ml-display text-[38px] leading-[1.04] md:text-[52px]">{post.title}</h1>
          <p className="mt-6 border-l-2 border-persimmon pl-4 font-display text-[19px] italic leading-relaxed text-ink-2">
            {post.excerpt}
          </p>
        </header>

        {/* Content */}
        <div className="max-w-none [&_strong]:font-semibold [&_strong]:text-foreground">
          {renderMarkdown(post.content)}
        </div>

        {/* CTA */}
        <div className="ml-panel mt-12 p-6 text-center md:p-8">
          <p className="font-display text-[26px] leading-tight">MunchLens ile Beslenmenizi Takip Edin</p>
          <p className="mb-5 mt-2 text-sm text-ink-2">
            AI destekli kalori takibi, haftalık planlar ve daha fazlası.
          </p>
          <Link
            href="/giris"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Ücretsiz Başla
          </Link>
        </div>

        {/* Other posts */}
        <div className="mt-10">
          <p className="ml-cap mb-3">Diğer Yazılar</p>
          <div className="border-t border-rule">
            {blogPosts
              .filter((p) => p.slug !== slug)
              .slice(0, 3)
              .map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-rule-2 py-3.5">
                  <p className="font-display text-[18px] leading-snug transition-colors group-hover:text-persimmon">{p.title}</p>
                  <p className="ml-num shrink-0 text-xs text-ink-3">{p.readMinutes} dk</p>
                </Link>
              ))}
          </div>
        </div>
      </article>
    </div>
  );
}
