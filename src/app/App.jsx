import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppLayout } from "../components/layout/AppLayout";
import { RequireAuth, RequireGuest, RequireModule } from "../components/layout/RouteGuards";
import { LoadingView } from "../components/ui/StatusViews";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useThemeStore } from "../stores/useThemeStore";
import { NotFound } from "./NotFound";

// Auth (outside the app shell, PRD section 2)
const LoginPage = lazy(() => import("../features/auth/pages/LoginPage"));
const RegisterPage = lazy(() => import("../features/auth/pages/RegisterPage"));
const VerifyEmailPage = lazy(() => import("../features/auth/pages/VerifyEmailPage"));
const VerifyPhonePage = lazy(() => import("../features/auth/pages/VerifyPhonePage"));
const TwoFactorPage = lazy(() => import("../features/auth/pages/TwoFactorPage"));
const SsoPage = lazy(() => import("../features/auth/pages/SsoPage"));
const ForgotPasswordPage = lazy(() => import("../features/auth/pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("../features/auth/pages/ResetPasswordPage"));
const AcceptInvitePage = lazy(() => import("../features/auth/pages/AcceptInvitePage"));

// Client Portal modules (menu order of PRD 61.2)
const DashboardPage = lazy(() => import("../features/dashboard/pages/DashboardPage"));
const VerificationsPage = lazy(() => import("../features/verifications/pages/VerificationsPage"));
const ReviewPage = lazy(() => import("../features/review/pages/ReviewPage"));
const WorkflowsPage = lazy(() => import("../features/workflows/pages/WorkflowsPage"));
const DevelopersPage = lazy(() => import("../features/developers/pages/DevelopersPage"));
const StoragePage = lazy(() => import("../features/storage/pages/StoragePage"));
const ReportsPage = lazy(() => import("../features/reports/pages/ReportsPage"));
const BillingPage = lazy(() => import("../features/billing/pages/BillingPage"));
const TeamPage = lazy(() => import("../features/team/pages/TeamPage"));
const WorkspacesPage = lazy(() => import("../features/workspaces/pages/WorkspacesPage"));
const BrandingPage = lazy(() => import("../features/branding/pages/BrandingPage"));
const SecurityPage = lazy(() => import("../features/security/pages/SecurityPage"));
const NotificationsPage = lazy(() => import("../features/notifications/pages/NotificationsPage"));
const SupportPage = lazy(() => import("../features/support/pages/SupportPage"));
const SettingsPage = lazy(() => import("../features/settings/pages/SettingsPage"));
const OnboardingPage = lazy(() => import("../features/onboarding/pages/OnboardingPage"));

// path -> [module key for permissions, page component]
const MODULE_ROUTES = [
  ["dashboard", "dashboard", DashboardPage],
  ["verifications/*", "verifications", VerificationsPage],
  ["review/*", "review", ReviewPage],
  ["workflows/*", "workflows", WorkflowsPage],
  ["developers/*", "developers", DevelopersPage],
  ["storage/*", "storage", StoragePage],
  ["reports/*", "reports", ReportsPage],
  ["billing/*", "billing", BillingPage],
  ["team/*", "team", TeamPage],
  ["workspaces/*", "workspaces", WorkspacesPage],
  ["branding/*", "branding", BrandingPage],
  ["security/*", "security", SecurityPage],
  ["notifications/*", "notifications", NotificationsPage],
  ["support/*", "support", SupportPage],
  ["settings/*", "settings", SettingsPage],
];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function DocumentTitle() {
  useDocumentTitle();
  return null;
}

export default function App() {
  const theme = useThemeStore((state) => state.theme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <DocumentTitle />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Suspense
        fallback={
          <div className="p-8">
            <LoadingView variant="lines" count={4} />
          </div>
        }
      >
        <Routes>
          <Route element={<RequireGuest />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/verify-phone" element={<VerifyPhonePage />} />
            <Route path="/two-factor" element={<TwoFactorPage />} />
            <Route path="/sso" element={<SsoPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/invite/:token" element={<AcceptInvitePage />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              {MODULE_ROUTES.map(([path, moduleKey, Page]) => (
                <Route
                  key={moduleKey}
                  path={path}
                  element={
                    <RequireModule moduleKey={moduleKey}>
                      <Page />
                    </RequireModule>
                  }
                />
              ))}
              <Route path="onboarding/*" element={<OnboardingPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
