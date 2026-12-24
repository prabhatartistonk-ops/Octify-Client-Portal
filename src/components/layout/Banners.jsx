import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CircleAlert, Globe, Info, TriangleAlert, Wifi, WifiOff, X } from "lucide-react";
import { useOnboardingStatus } from "../../features/onboarding/stores/useOnboardingStore";
import { useAccountStore } from "../../features/security/stores/useAccountStore";
import { formatDate } from "../../lib/formatters";
import { cn } from "../../lib/utils";
import { useT } from "../../hooks/useT";

const BANNERS = {
  "Registration Pending": {
    tone: "info",
    text: "Verify your email and phone to open the Sandbox.",
    link: "View status",
  },
  "Additional Information Required": {
    tone: "warning",
    text: "Octify needs more information before approving Production.",
    link: "Update application",
  },
  Rejected: { tone: "danger", text: "Production access wasn't approved.", link: "View details" },
  Suspended: { tone: "danger", text: "Some features are restricted.", link: "View details" },
  Closed: { tone: "danger", text: "This account is closed. Data export and support only.", link: "Download your data" },
};

const TONES = {
  info: { box: "bg-info-soft text-info", icon: Info },
  warning: { box: "bg-warning-soft text-warning", icon: TriangleAlert },
  danger: { box: "bg-danger-soft text-danger", icon: CircleAlert },
};

export function OnboardingBanner() {
  const status = useOnboardingStatus();
  const { pathname } = useLocation();
  const closure = useAccountStore((state) => state.closure);
  const scheduled = closure?.status === "Scheduled" && status !== "Closed";
  const banner = scheduled
    ? {
        tone: "warning",
        title: "Closing",
        text: `The company account closes on ${formatDate(closure.effectiveAt)}. Export your data before then.`,
        link: "View or cancel",
      }
    : BANNERS[status];
  if (!banner || pathname.startsWith("/onboarding") || pathname.startsWith("/security/account")) return null;
  const to = scheduled || status === "Closed" ? "/security/account" : "/onboarding";
  const { box, icon: Icon } = TONES[banner.tone];
  return (
    <div
      className={cn(
        "print-hide flex items-center justify-between gap-3 border-b border-line px-4 py-2 text-xs sm:px-6 sm:text-sm",
        box,
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0">
          <span className="hidden sm:inline">{scheduled ? "Account status: " : "Onboarding status: "}</span>
          <strong>{banner.title ?? status}</strong>
          <span className="hidden md:inline">. {banner.text}</span>
        </span>
      </span>
      <Link to={to} className="shrink-0 font-medium whitespace-nowrap underline underline-offset-2">
        <span className="sm:hidden">View</span>
        <span className="hidden sm:inline">{banner.link}</span>
      </Link>
    </div>
  );
}

/*
  Connection status (PR-419). While offline, nothing is lost: forms keep what was typed and saving is tried again
  once the connection is back.
*/
export function ConnectionBanner() {
  const t = useT();
  const [online, setOnline] = useState(() => navigator.onLine);
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    let timer;
    const up = () => {
      setOnline(true);
      setRestored(true);
      timer = setTimeout(() => setRestored(false), 4000);
    };
    const down = () => {
      clearTimeout(timer);
      setRestored(false);
      setOnline(false);
    };
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);
  if (online && !restored) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "print-hide flex items-center gap-2 border-b border-line px-4 py-2 text-xs sm:px-6 sm:text-sm",
        online ? "bg-success-soft text-success" : "bg-warning-soft text-warning",
      )}
    >
      {online ? (
        <Wifi className="size-4 shrink-0" aria-hidden="true" />
      ) : (
        <WifiOff className="size-4 shrink-0" aria-hidden="true" />
      )}
      {online
        ? t("You're back online.")
        : t(
            "You're offline. What you've typed stays on this page, and saving is tried again when the connection is back.",
          )}
    </div>
  );
}

// Browsers the portal is tested on (PR-408). PROPOSAL: the last two versions, until the support policy is approved.
const SUPPORTED_BROWSERS = "Chrome, Edge, Firefox and Safari (latest two versions)";

function browserSupported() {
  if (new URLSearchParams(window.location.search).get("simulate") === "old-browser") return false;
  return typeof CSS !== "undefined" && CSS.supports("color", "oklch(0.5 0.1 200)") && CSS.supports("selector(:has(a))");
}

// Shown on a browser that can't draw the portal properly (PR-408). Can be hidden for this visit.
export function BrowserBanner() {
  const [supported] = useState(browserSupported);
  const [hidden, setHidden] = useState(false);
  if (supported || hidden) return null;
  return (
    <div
      role="status"
      className="print-hide flex items-center gap-2 border-b border-line bg-warning-soft px-4 py-2 text-xs text-warning sm:px-6 sm:text-sm"
    >
      <Globe className="size-4 shrink-0" aria-hidden="true" />
      <span className="flex-1">
        Your browser is out of date, so some pages may not look or work right. Octify supports {SUPPORTED_BROWSERS}.{" "}
        <Link to="/support/help/browsers" className="font-semibold underline">
          See supported browsers
        </Link>
      </span>
      <button
        type="button"
        aria-label="Hide this message"
        onClick={() => setHidden(true)}
        className="rounded p-1 hover:bg-warning/10"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
