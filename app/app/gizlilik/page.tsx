import type { Metadata } from "next";
import LegalPage from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Gizlilik ve KVKK Aydınlatma Metni — MunchLens",
  description: "MunchLens'te hangi kişisel verilerin işlendiği, kimlerle paylaşıldığı ve KVKK ile GDPR kapsamındaki hakların.",
};

export default function GizlilikPage() {
  return <LegalPage kind="privacy" />;
}
