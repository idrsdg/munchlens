import BottomNav from "@/components/bottom-nav";
import SideNav from "@/components/side-nav";

/** Uygulama iskeleti (üst çubuk + dar ekranda alt menü). (app)/layout ve geliştirme önizlemesi aynısını kullanır. */
export default function AppShell({ isPro, activeHref, children }: { isPro: boolean; activeHref?: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <SideNav isPro={isPro} activeHref={activeHref} />
      <main className="pb-24 lg:pb-16">{children}</main>
      <BottomNav activeHref={activeHref} />
    </div>
  );
}
