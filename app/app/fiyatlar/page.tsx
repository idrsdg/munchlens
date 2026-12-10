import { permanentRedirect } from "next/navigation";

// Fiyat sayfası kaldırıldı (herkese açık yalnız ücretsiz plan var); eski bağlantılar bekleme sayfasına gider.
export default function FiyatlarPage() {
  permanentRedirect("/ust-paket");
}
