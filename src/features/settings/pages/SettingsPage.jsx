import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import { PageHeader } from "../../../components/ui/PageHeader";
import { cn } from "../../../lib/utils";
import { ActiveSessionsCard } from "../components/ActiveSessionsCard";
import { ChangePasswordCard } from "../components/ChangePasswordCard";
import { LoginActivityCard } from "../components/LoginActivityCard";
import { ProfileForm } from "../components/ProfileForm";
import { TwoFactorCard } from "../components/TwoFactorCard";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { useT } from "../../../hooks/useT";

const TABS = [
  { to: "/settings/profile", label: "Profile" },
  { to: "/settings/security", label: "Security" },
];

function SecuritySettings() {
  return (
    <div className="flex flex-col gap-6">
      <ChangePasswordCard />
      <TwoFactorCard />
      <ActiveSessionsCard />
      <LoginActivityCard />
    </div>
  );
}

/*
  Settings (14.7): profile (PR-020) and security (PR-015 to PR-018).
  Company information and onboarding status live in Onboarding (PR-021, PR-022).
*/
export default function SettingsPage() {
  const t = useT();
  return (
    <>
      <PageHeader title="Settings" description="Your profile, password, two-factor sign-in and sessions." />
      <nav
        aria-label="Settings sections"
        className="mb-6 flex scrollbar-none gap-1 overflow-x-auto border-b border-line"
      >
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              cn(
                "relative -mb-px px-4 py-2.5 text-sm font-semibold transition-colors",
                isActive ? "text-ink" : "text-muted hover:text-ink",
              )
            }
          >
            {({ isActive }) => (
              <>
                {t(tab.label)}
                {isActive && <TabIndicator group="settings" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="max-w-4xl">
        <Routes>
          <Route index element={<Navigate to="profile" replace />} />
          <Route path="profile" element={<ProfileForm />} />
          <Route path="security" element={<SecuritySettings />} />
          <Route path="*" element={<Navigate to="/settings/profile" replace />} />
        </Routes>
      </div>
    </>
  );
}
