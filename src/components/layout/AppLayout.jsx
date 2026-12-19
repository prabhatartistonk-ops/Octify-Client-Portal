import { useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import { SessionTimeoutModal } from "../../features/auth/components/SessionTimeoutModal";
import { OnboardingBanner, SandboxBanner } from "./Banners";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

// Shell for every signed-in Client Portal page.
export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar mobileOpen={menuOpen} onClose={closeMenu} />
      <div className="flex min-w-0 flex-1 flex-col">
        <SandboxBanner />
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <OnboardingBanner />
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
      <SessionTimeoutModal />
    </div>
  );
}
