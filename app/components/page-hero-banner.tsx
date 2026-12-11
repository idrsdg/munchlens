import PageHead from "@/components/brand/page-head";

/**
 * Eski fotoğraflı/degrade sayfa afişi artık sakin sayfa başıdır (specimen studio): rozet → mono üst satır,
 * başlık → Fraunces. Eski çağrılar bozulmasın diye src/alt/height/gradient kabul edilir ama kullanılmaz.
 * Yeni kodda doğrudan components/brand/page-head kullanın.
 */
interface Props {
  src?: string;
  alt?: string;
  title: string;
  subtitle?: string;
  badge?: string;
  height?: "sm" | "md" | "lg";
  gradient?: string;
}

export default function PageHeroBanner({ title, subtitle, badge }: Props) {
  return <PageHead eyebrow={badge} title={title} subtitle={subtitle} />;
}
