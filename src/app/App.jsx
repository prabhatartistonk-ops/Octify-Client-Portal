import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppLayout } from "../components/layout/AppLayout";
import { MotionProvider } from "../components/motion/MotionProvider";
import { RequireAuth, RequireGuest, RequireModule } from "../components/layout/RouteGuards";
import { LoadingView } from "../components/ui/StatusViews";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useThemeStore } from "../stores/useThemeStore";
import { NotFound } from "./NotFound";
import { useDisplayStore } from "../stores/useDisplayStore";

// Every page is its own chunk. They are all fetched while the browser is idle, so later clicks open at once.
const loaders = [];
function page(loader) {
  loaders.push(loader);
  return lazy(loader);
}

function preloadPages() {
  const run = () => loaders.forEach((load) => load().catch(() => {}));
  if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 2000 });
  else setTimeout(run, 1200);
}

// Auth (outside the app shell, PRD section 2)
const LoginPage = page(() => import("../features/auth/pages/LoginPage"));
const RegisterPage = page(() => import("../features/auth/pages/RegisterPage"));
const VerifyEmailPage = page(() => import("../features/auth/pages/VerifyEmailPage"));
const VerifyPhonePage = page(() => import("../features/auth/pages/VerifyPhonePage"));
const TwoFactorPage = page(() => import("../features/auth/pages/TwoFactorPage"));
const ForgotPasswordPage = page(() => import("../features/auth/pages/ForgotPasswordPage"));
const ResetPasswordPage = page(() => import("../features/auth/pages/ResetPasswordPage"));
const AcceptInvitePage = page(() => import("../features/auth/pages/AcceptInvitePage"));

// Client Portal modules (menu order of PRD 61.2)
const DashboardPage = page(() => import("../features/dashboard/pages/DashboardPage"));
const VerificationsPage = page(() => import("../features/verifications/pages/VerificationsPage"));
const ReviewPage = page(() => import("../features/review/pages/ReviewPage"));
const WorkflowsPage = page(() => import("../features/workflows/pages/WorkflowsPage"));
const FraudPage = page(() => import("../features/fraud/pages/FraudPage"));
const DevelopersPage = page(() => import("../features/developers/pages/DevelopersPage"));
const StoragePage = page(() => import("../features/storage/pages/StoragePage"));
const ReportsPage = page(() => import("../features/reports/pages/ReportsPage"));
const BillingPage = page(() => import("../features/billing/pages/BillingPage"));
const TeamPage = page(() => import("../features/team/pages/TeamPage"));
const WorkspacesPage = page(() => import("../features/workspaces/pages/WorkspacesPage"));
const BrandingPage = page(() => import("../features/branding/pages/BrandingPage"));
const SecurityPage = page(() => import("../features/security/pages/SecurityPage"));
const NotificationsPage = page(() => import("../features/notifications/pages/NotificationsPage"));
const SupportPage = page(() => import("../features/support/pages/SupportPage"));
const SettingsPage = page(() => import("../features/settings/pages/SettingsPage"));
const OnboardingPage = page(() => import("../features/onboarding/pages/OnboardingPage"));

// path -> [module key for permissions, page component]
const MODULE_ROUTES = [
  ["dashboard", "dashboard", DashboardPage],
  ["verifications/*", "verifications", VerificationsPage],
  ["review/*", "review", ReviewPage],
  ["workflows/*", "workflows", WorkflowsPage],
  ["fraud/*", "fraud", FraudPage],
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
  const language = useDisplayStore((state) => state.language);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  useEffect(preloadPages, []);

  return (
    <MotionProvider>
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
    </MotionProvider>
  );
}
