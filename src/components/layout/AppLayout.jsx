import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatedPage } from "../motion/Animated";
import { LoadingView } from "../ui/StatusViews";
import { SessionTimeoutModal } from "../../features/auth/components/SessionTimeoutModal";
import { GuideLauncher } from "../../features/guide/components/GuideLauncher";
import { BrowserBanner, ConnectionBanner, OnboardingBanner } from "./Banners";
import { PageErrorBoundary } from "./PageErrorBoundary";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { useT } from "../../hooks/useT";

/*
  Shell for every signed-in Client Portal page.
  Large screens: menu panel and content panel side by side; only the content scrolls.
  Smaller screens: one column with the menu in a drawer.
*/
export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const mainRef = useRef(null);
  const { pathname } = useLocation();
  const t = useT();
  // On large screens the content panel scrolls, not the window, so a new page starts at its top here.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="print-flat flex min-h-screen bg-app lg:h-screen lg:gap-2 lg:overflow-hidden lg:p-2">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-on-brand focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t("Skip to content")}
      </a>
      <Sidebar mobileOpen={menuOpen} onClose={closeMenu} />
      <div className="print-flat relative flex min-w-0 flex-1 flex-col overflow-hidden bg-background lg:rounded-2xl lg:border lg:border-line">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <BrowserBanner />
        <ConnectionBanner />
        <OnboardingBanner />
        <main
          ref={mainRef}
          id="main"
          tabIndex={-1}
          className="print-flat relative flex-1 focus:outline-none lg:overflow-y-auto"
        >
          <div className="print-flat w-full px-4 pt-5 pb-24 sm:px-6 sm:pt-6 lg:px-8 2xl:px-10">
            {/* The menu and top bar stay put while a page loads; each new page fades in. */}
            <PageErrorBoundary key={pathname}>
              <Suspense fallback={<LoadingView variant="lines" count={4} />}>
                <AnimatedPage key={pathname}>
                  <Outlet />
                </AnimatedPage>
              </Suspense>
            </PageErrorBoundary>
          </div>
        </main>
      </div>
      <GuideLauncher />
      <SessionTimeoutModal />
    </div>
  );
}
