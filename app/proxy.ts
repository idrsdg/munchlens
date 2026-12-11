import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: [
    // public/ içindeki durağan dosyalar (görsel, manifest, sw.js) oturumsuz da açılır: açılıştaki yedek tepsi görseli gibi.
    "/((?!api/auth|api/lemonsqueezy/webhook|_next/static|_next/image|favicon.ico|giris|kayit|.*\\.(?:webp|png|jpg|jpeg|svg|ico|json|js|txt|woff2)$).*)",
  ],
};
