import { notFound } from "next/navigation";
import Preview from "../preview";

/** YALNIZ GELİŞTİRME: örnek veriyle sayfa önizlemesi. Üretimde 404. */
export default async function DevPreviewPage({ params }: { params: Promise<{ sayfa: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { sayfa } = await params;
  return <Preview sayfa={sayfa} />;
}
