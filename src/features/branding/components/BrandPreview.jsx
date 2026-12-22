import { Camera, CircleCheck, Clock, Globe, Info, Lock, XCircle } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { DEMO_COMPANY } from "../../../lib/demoData";
import {
  COMPLETION_STATES,
  REQUIRED_CANCELLED_TEXT,
  REQUIRED_SCREEN_TEXT,
  REQUIRED_WELCOME_TEXT,
} from "../data/brandingConfig";
import { textOn } from "../utils/branding";

const ICONS = {
  submitted: CircleCheck,
  processing: Clock,
  completed: CircleCheck,
  additional: Info,
  unsuccessful: XCircle,
  cancelled: XCircle,
};

function Logo({ logo }) {
  return logo ? (
    <img src={logo.dataUrl} alt={`${DEMO_COMPANY.name} logo`} className="h-7 max-w-36 object-contain object-left" />
  ) : (
    <span className="text-sm font-bold text-gray-900">{DEMO_COMPANY.name}</span>
  );
}

// 13.7 What customers see with this branding (PR-291). Required notices are always drawn, as they are live.
export function BrandPreview({ brand, screen, domain }) {
  const valid = /^#[0-9a-f]{6}$/i.test(brand.primary) && /^#[0-9a-f]{6}$/i.test(brand.secondary);
  const primary = valid ? brand.primary : "#1d4ed8";
  const secondary = valid ? brand.secondary : "#0f766e";
  const button = { background: primary, color: textOn(primary) };
  const Icon = ICONS[screen];

  let body;
  if (screen === "welcome")
    body = (
      <>
        <div className="flex-1">
          <h3 className="text-xl leading-tight font-semibold text-gray-900">{brand.welcomeTitle || "Title"}</h3>
          <p className="mt-2 text-sm text-gray-600">{brand.welcomeMessage}</p>
        </div>
        <p className="text-[11px] leading-snug text-gray-500">
          <Lock className="mr-1 inline size-3" aria-hidden="true" />
          {REQUIRED_WELCOME_TEXT}{" "}
          <span className="font-medium underline" style={{ color: secondary }}>
            Privacy notice
          </span>
        </p>
      </>
    );
  else if (screen === "capture")
    body = (
      <>
        <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
          <div className="h-full w-1/3 rounded-full" style={{ background: primary }} />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">Photo of your ID</h3>
          <p className="mt-1 text-sm text-gray-600">Place your document on a flat surface in good light.</p>
          <div
            className="mt-4 grid aspect-[1.58] place-items-center rounded-xl border-2 border-dashed"
            style={{ borderColor: primary }}
          >
            <Camera className="size-8 text-gray-400" aria-hidden="true" />
          </div>
          <p className="mt-3 text-xs font-medium" style={{ color: secondary }}>
            Having trouble? Get help
          </p>
        </div>
      </>
    );
  else {
    const cancelled = screen === "cancelled";
    const message = cancelled ? brand.cancelled : brand.completion[screen];
    body = (
      <>
        <div className="flex flex-1 flex-col items-center pt-8 text-center">
          <span
            className="grid size-14 place-items-center rounded-full"
            style={{ background: `${primary}1a`, color: primary }}
          >
            <Icon className="size-7" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-gray-900">
            {cancelled ? "Verification cancelled" : COMPLETION_STATES[screen].title}
          </h3>
          {message && <p className="mt-2 text-sm text-gray-600">{message}</p>}
          <p className="mt-3 text-xs text-gray-500">
            {cancelled ? REQUIRED_CANCELLED_TEXT : REQUIRED_SCREEN_TEXT[screen]}
          </p>
        </div>
      </>
    );
  }

  const action =
    { welcome: "Start", capture: "Take photo", cancelled: "Back to " + DEMO_COMPANY.name }[screen] ??
    (brand.redirects.completion ? `Back to ${DEMO_COMPANY.name}` : null);

  return (
    <div className="mx-auto w-full max-w-[19rem]">
      <div className="flex h-[36rem] flex-col overflow-hidden rounded-[2rem] border-[6px] border-ink bg-white shadow-card">
        <div className="flex items-center gap-1.5 bg-gray-50 px-4 py-2 text-[10px] text-gray-500">
          <Lock className="size-3" aria-hidden="true" />
          <span className="truncate">{domain?.status === "active" ? domain.host : "verify.octify.io"}</span>
        </div>
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-3">
          <Logo logo={brand.logo} />
          <span className="flex items-center gap-1 rounded-full border border-gray-200 px-2 py-0.5 text-[11px] text-gray-600">
            <Globe className="size-3" aria-hidden="true" />
            {brand.defaultLanguage}
          </span>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={screen}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="flex flex-1 flex-col gap-4 px-5 py-5"
          >
            {body}
            {action && (
              <span className="flex h-11 items-center justify-center rounded-full text-sm font-semibold" style={button}>
                {action}
              </span>
            )}
          </m.div>
        </AnimatePresence>
        <p className="pb-3 text-center text-[10px] text-gray-400">Secured by Octify</p>
      </div>
    </div>
  );
}
