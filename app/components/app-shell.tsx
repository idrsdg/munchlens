import BottomNav from "@/components/bottom-nav";
import SideNav from "@/components/side-nav";
import LanguageSwitcher from "@/components/language-switcher";
import ThemeToggle from "@/components/theme-toggle";

/** Uygulama iskeleti (yan menü, üst çubuk, alt menü). (app)/layout ve geliştirme önizlemesi aynısını kullanır. */
export default function AppShell({ isPro, activeHref, children }: { isPro: boolean; activeHref?: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <SideNav isPro={isPro} activeHref={activeHref} />

      {/* Sticky top bar — language switcher + theme toggle */}
      <header className="md:ml-56 sticky top-0 z-20 h-12 bg-background/80 backdrop-blur-sm border-b border-border flex items-center justify-end px-4 gap-1">
        <LanguageSwitcher compact />
        <ThemeToggle />
      </header>

      {/* Content — shifts right on desktop to clear the sidebar */}
      <main className="md:ml-56 pb-20 md:pb-0">
        {children}
      </main>

      {/* Mobile bottom nav */}
      <BottomNav activeHref={activeHref} />
    </div>
  );
}
