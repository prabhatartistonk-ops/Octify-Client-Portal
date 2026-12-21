import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatedPage } from "../motion/Animated";
import { LoadingView } from "../ui/StatusViews";
import { SessionTimeoutModal } from "../../features/auth/components/SessionTimeoutModal";
import { OnboardingBanner } from "./Banners";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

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
  // On large screens the content panel scrolls, not the window, so a new page starts at its top here.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="print-flat flex min-h-screen bg-app lg:h-screen lg:gap-2 lg:overflow-hidden lg:p-2">
      <Sidebar mobileOpen={menuOpen} onClose={closeMenu} />
      <div className="print-flat relative flex min-w-0 flex-1 flex-col overflow-hidden bg-background lg:rounded-2xl lg:border lg:border-line">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <OnboardingBanner />
        <main ref={mainRef} id="main" className="print-flat relative flex-1 lg:overflow-y-auto">
          <div className="print-flat w-full px-4 py-5 sm:px-6 sm:py-6 lg:px-8 2xl:px-10">
            {/* The menu and top bar stay put while a page loads; each new page fades in. */}
            <Suspense fallback={<LoadingView variant="lines" count={4} />}>
              <AnimatedPage key={pathname}>
                <Outlet />
              </AnimatedPage>
            </Suspense>
          </div>
        </main>
      </div>
      <SessionTimeoutModal />
    </div>
  );
}
