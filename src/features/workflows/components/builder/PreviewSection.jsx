import { useState } from "react";
import {
  Camera,
  CameraOff,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  ExternalLink,
  Globe,
  Info,
  Lock,
  Monitor,
  RotateCcw,
  Send,
  Smartphone,
  Video,
  WifiOff,
  XCircle,
} from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { Input } from "../../../../components/ui/Input";
import { Select, SelectBase } from "../../../../components/ui/Select";
import { Textarea } from "../../../../components/ui/Textarea";
import { DEMO_COMPANY } from "../../../../lib/demoData";
import { cn } from "../../../../lib/utils";
import { documentOf, marketName } from "../../data/markets";
import { COMPLETION_STATES, REQUIRED_SCREEN_TEXT, STEP_LIBRARY } from "../../data/workflowsConfig";
import { useVideoSettings } from "../../stores/useVideoStore";
import { redirectProblem, screensOf } from "../../utils/validate";
import { Section, Segmented, Switch } from "./parts";
import { STEP_ICONS } from "./stepIcons";

// What the customer is told on each step.
const INSTRUCTIONS = {
  consent: "Read how your data is used, then agree to continue.",
  document: "Place your document on a flat surface in good light. The photo is taken automatically.",
  ocr: "We read the details from your document.",
  liveness: "Look at the camera and follow the instructions on screen.",
  face: "We compare your face with the photo on your document.",
  email: "Enter the code we sent to your email.",
  phone: "Enter the code we sent to your phone.",
  device: "Nothing to do. We check your device and connection in the background.",
  questionnaire: "Answer a few questions.",
  age: "We estimate your age from your selfie.",
  address: "Add a recent bill or bank statement that shows your name and address.",
  government: "We confirm your details with an official source, with your permission.",
  kyb: "Add your company details, documents, owners and the people who can sign for it.",
  video: "Pick a time for a short video call.",
};

// Rough minutes per step for the welcome screen estimate (PR-071, "where validated"). PROPOSAL.
const MINUTES = {
  document: 2,
  liveness: 1,
  face: 0.5,
  email: 1,
  phone: 1,
  questionnaire: 2,
  address: 2,
  kyb: 8,
  video: 2,
};
const CAPTURE_STEPS = ["document", "liveness", "face", "age", "address"];

const ICONS = {
  submitted: Send,
  processing: Clock,
  completed: CircleCheck,
  additional: RotateCcw,
  unsuccessful: XCircle,
};
const TONES = {
  submitted: "text-brand",
  processing: "text-amber-500",
  completed: "text-emerald-600",
  additional: "text-brand",
  unsuccessful: "text-red-500",
};

// What customers see when something goes wrong (PR-418 to PR-425).
const SITUATIONS = [
  { value: "none", label: "Normal" },
  { value: "camera", label: "Camera permission denied" },
  { value: "noCamera", label: "No camera found" },
  { value: "unsupported", label: "Browser not supported" },
  { value: "interrupted", label: "Camera interrupted" },
  { value: "captureFailed", label: "Photo couldn't be taken" },
  { value: "retry", label: "Photo not usable" },
  { value: "offline", label: "Weak connection" },
  { value: "expired", label: "Session expired" },
  { value: "unavailable", label: "A check is unavailable" },
  { value: "storage", label: "Files still saving" },
];

/*
  8.1 Customer screens (PR-055, PR-071 to PR-081): the texts, language choice, information review, completion
  messages and redirects the company controls, and a preview of every screen the customer sees. Required privacy
  and security text is added by the platform and can't be removed (PR-288).
*/
export function PreviewSection({ config, readOnly, onChange }) {
  const video = useVideoSettings();
  const screens = screensOf(config);
  const [device, setDevice] = useState("mobile");
  const [country, setCountry] = useState(config.countries[0] ?? "");
  const [risk, setRisk] = useState("Low");
  const [answers, setAnswers] = useState({});
  const [index, setIndex] = useState(0);
  const [ending, setEnding] = useState("completed");
  const [situation, setSituation] = useState("none");

  const setScreens = (patch) => onChange({ ...config, screens: { ...screens, ...patch } });
  const keys = config.steps.map((entry) => entry.key);
  const languages = config.steps.find((entry) => entry.key === "consent")?.settings.languages ?? ["English"];
  const questions = config.steps.find((entry) => entry.key === "questionnaire")?.settings.questions ?? [];
  const branching = questions.filter((question) => ["dropdown", "choice", "yesno"].includes(question.type));
  const videoStep = config.steps.find((entry) => entry.key === "video");
  const bookingOffered = Boolean(videoStep?.settings.fallback && video.enabled && video.fallback);

  const added = new Set(
    config.conditions
      .filter((rule) => rule.action === "addStep")
      .filter(
        (rule) =>
          (rule.field === "country" && rule.value === country) ||
          (rule.field === "risk" && rule.value === risk) ||
          (rule.field === "answer" && answers[rule.value?.question] === rule.value?.equals),
      )
      .map((rule) => rule.target),
  );
  const path = config.steps.filter((entry) => entry.mode !== "Conditional" || added.has(entry.key));
  const visibleQuestions = questions.filter(
    (question) => !question.showIf || answers[question.showIf.question] === question.showIf.equals,
  );
  const documents = (config.documents[country] ?? []).map((id) => documentOf(country, id)?.label).filter(Boolean);
  const minutes = Math.max(1, Math.round(path.reduce((sum, entry) => sum + (MINUTES[entry.key] ?? 0), 0)));

  // Every screen in order: fixed platform screens around the steps (PR-071 to PR-080).
  const list = [
    { id: "welcome", label: "Welcome" },
    ...path.flatMap((entry) => {
      const items = [];
      if (entry.key === "document") {
        if (config.countries.length > 1) items.push({ id: "country", label: "Choose country" });
        items.push({ id: "documentChoice", label: "Choose document" });
      }
      if (
        CAPTURE_STEPS.includes(entry.key) &&
        !path.slice(0, path.indexOf(entry)).some((item) => CAPTURE_STEPS.includes(item.key))
      )
        items.push({ id: "camera", label: "Camera permission" });
      if (entry.key !== "ocr") items.push({ id: entry.key, label: STEP_LIBRARY[entry.key].label, entry });
      if (entry.key === "ocr" && screens.infoReview) items.push({ id: "review", label: "Check your details" });
      return items;
    }),
    { id: "end", label: "Completion" },
  ];
  const position = Math.min(index, list.length - 1);
  const current = list[position];
  const stepCount = path.filter((entry) => entry.key !== "ocr").length;
  const stepNumber =
    path
      .filter((entry) => entry.key !== "ocr")
      .findIndex((entry) => list.slice(0, position + 1).some((item) => item.id === entry.key)) + 1;
  const done = list.slice(0, position + 1).filter((item) => item.entry).length;
  const reset = () => setIndex(0);

  return (
    <div className="grid gap-5 xl:grid-cols-[24rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-5">
        <Section
          title="Customer path"
          description="Pick who to preview. Conditional steps show only when their rule matches."
        >
          <div className="flex flex-col gap-4">
            <Select
              label="Country"
              name="previewCountry"
              options={config.countries.map((code) => ({ value: code, label: marketName(code) }))}
              value={country}
              onChange={(value) => {
                setCountry(value);
                reset();
              }}
              placeholder="No countries accepted yet"
            />
            <Select
              label="Risk result"
              name="previewRisk"
              options={["Low", "Medium", "High"].map((value) => ({ value, label: value }))}
              value={risk}
              onChange={(value) => {
                setRisk(value);
                reset();
              }}
            />
            {branching.map((question) => (
              <Select
                key={question.id}
                label={question.title || "Untitled question"}
                name={`preview-${question.id}`}
                placeholder="No answer"
                options={(question.type === "yesno" ? ["Yes", "No"] : question.options)
                  .filter(Boolean)
                  .map((option) => ({ value: option, label: option }))}
                value={answers[question.id] ?? ""}
                onChange={(value) => setAnswers((list) => ({ ...list, [question.id]: value }))}
              />
            ))}
          </div>
        </Section>

        <Section title="Welcome screen" description="Shown first, with your branding.">
          <fieldset disabled={readOnly} className="flex flex-col gap-4">
            <Textarea
              label="Why they're being verified"
              rows={2}
              maxLength={160}
              value={screens.welcome.purpose}
              onChange={(event) => setScreens({ welcome: { ...screens.welcome, purpose: event.target.value } })}
              error={screens.welcome.purpose.trim() ? undefined : "Needed before publishing."}
              required
            />
            <Textarea
              label="What to have ready"
              rows={2}
              maxLength={160}
              value={screens.welcome.instructions}
              onChange={(event) => setScreens({ welcome: { ...screens.welcome, instructions: event.target.value } })}
            />
            <Switch
              label="Show how long it takes"
              hint={`About ${minutes} ${minutes === 1 ? "minute" : "minutes"} for this path, from measured step times.`}
              checked={screens.welcome.showTime}
              onChange={(showTime) => setScreens({ welcome: { ...screens.welcome, showTime } })}
              disabled={readOnly}
            />
            <Switch
              label="Let customers choose a language"
              hint={`Offers ${languages.join(", ")}. Languages are set on the consent step.`}
              checked={screens.languageChoice && languages.length > 1}
              onChange={(languageChoice) => setScreens({ languageChoice })}
              disabled={readOnly || languages.length < 2}
            />
          </fieldset>
        </Section>

        <Section title="Information review">
          <Switch
            label="Let customers check what we read"
            hint={
              keys.includes("ocr")
                ? "They can point out mistakes. Their changes are saved next to the original values, never over them."
                : "Needs the OCR data extraction step."
            }
            checked={screens.infoReview && keys.includes("ocr")}
            onChange={(infoReview) => setScreens({ infoReview })}
            disabled={readOnly || !keys.includes("ocr")}
          />
        </Section>

        <Section
          title="Completion messages"
          description="Your message is shown above the text the platform always adds."
        >
          <fieldset disabled={readOnly} className="flex flex-col gap-4">
            <Select
              label="Screen"
              name="completionState"
              options={Object.entries(COMPLETION_STATES).map(([value, info]) => ({ value, label: info.label }))}
              value={ending}
              onChange={(value) => {
                setEnding(value);
                setIndex(list.length - 1);
              }}
            />
            <Textarea
              label="Your message"
              rows={2}
              maxLength={200}
              value={screens.completion[ending]}
              onChange={(event) => setScreens({ completion: { ...screens.completion, [ending]: event.target.value } })}
              hint="Don't mention internal checks or rules."
            />
            <p className="flex items-start gap-2 rounded-lg bg-surface-muted/60 px-3 py-2 text-xs text-muted">
              <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Always shown: {REQUIRED_SCREEN_TEXT[ending]}
            </p>
            {videoStep && (
              <Switch
                label="Offer a video call when unsuccessful"
                hint={
                  bookingOffered
                    ? "Shows a booking button on the Unsuccessful screen."
                    : "Turn on fallback on the Video KYC step first."
                }
                checked={screens.bookingPrompt && bookingOffered}
                onChange={(bookingPrompt) => setScreens({ bookingPrompt })}
                disabled={readOnly || !bookingOffered}
              />
            )}
          </fieldset>
        </Section>

        <Section title="Redirects" description="Where customers go after the completion screen. Optional.">
          <fieldset disabled={readOnly} className="flex flex-col gap-4">
            {[
              ["success", "After a completed verification"],
              ["failure", "In every other case"],
            ].map(([key, label]) => (
              <Input
                key={key}
                label={label}
                type="url"
                inputMode="url"
                placeholder="https://"
                value={screens.redirects[key]}
                onChange={(event) => setScreens({ redirects: { ...screens.redirects, [key]: event.target.value } })}
                error={redirectProblem(screens.redirects[key]) ?? undefined}
              />
            ))}
            <p className="text-xs text-muted">
              Octify adds only the session ID and its status. Personal data is never put in the address.
            </p>
          </fieldset>
        </Section>
      </div>

      <Section
        title="Preview"
        description="What the customer sees. Customers don't need an Octify account."
        className="h-fit xl:sticky xl:top-4"
        action={
          <Segmented
            label="Device"
            group="preview-device"
            options={[
              { value: "mobile", label: <Smartphone className="size-4" aria-label="Phone" /> },
              { value: "desktop", label: <Monitor className="size-4" aria-label="Desktop" /> },
            ]}
            value={device}
            onChange={setDevice}
          />
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Show:</span>
          <SelectBase
            aria-label="Situation"
            size="sm"
            options={SITUATIONS}
            value={situation}
            onChange={setSituation}
            className="w-fit"
            menuClassName="w-64"
          />
        </div>
        <div className="mt-4 flex justify-center rounded-xl bg-surface-muted/60 p-6">
          <m.div
            layout
            className={cn(
              "flex flex-col overflow-hidden border-line-strong bg-white text-zinc-900 shadow-card",
              device === "mobile"
                ? "h-[36rem] w-[18rem] rounded-[2rem] border-[6px]"
                : "h-[28rem] w-full max-w-2xl rounded-xl border",
            )}
          >
            <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3">
              <span className="grid size-7 place-items-center rounded-lg bg-brand text-xs font-bold text-white">
                {DEMO_COMPANY.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="text-sm font-semibold">{DEMO_COMPANY.name}</span>
              <span className="ml-auto text-xs text-zinc-500 tabular-nums">
                {current.id === "end"
                  ? "Done"
                  : current.id === "welcome"
                    ? ""
                    : stepNumber > 0
                      ? `Step ${stepNumber} of ${stepCount}`
                      : ""}
              </span>
            </div>
            <div className="h-1 bg-zinc-100">
              <m.div
                className="h-full bg-brand"
                animate={{ width: `${current.id === "end" ? 100 : (done / Math.max(1, stepCount)) * 100}%` }}
                transition={{ type: "spring", stiffness: 200, damping: 30 }}
              />
            </div>
            <div className="relative min-h-0 flex-1 scrollbar-none overflow-y-auto">
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={`${current.id}-${ending}-${situation}`}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0, transition: { duration: 0.22 } }}
                  exit={{ opacity: 0, x: -16, transition: { duration: 0.14 } }}
                  className="flex min-h-full flex-col p-5"
                >
                  {situation !== "none" && current.id !== "welcome" && current.id !== "end" ? (
                    <Situation kind={situation} />
                  ) : (
                    <Screen
                      item={current}
                      screens={screens}
                      languages={languages}
                      minutes={minutes}
                      countries={config.countries}
                      country={country}
                      documents={documents}
                      questions={visibleQuestions}
                      ending={ending}
                      booking={screens.bookingPrompt && bookingOffered}
                    />
                  )}
                </m.div>
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-zinc-200 px-4 py-3">
              <button
                type="button"
                onClick={() => setIndex(Math.max(0, position - 1))}
                disabled={position === 0}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 disabled:opacity-40"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Back
              </button>
              <button
                type="button"
                onClick={() => setIndex(Math.min(list.length - 1, position + 1))}
                disabled={current.id === "end"}
                className="inline-flex items-center gap-1 rounded-full bg-brand px-4 py-1.5 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-40"
              >
                {current.id === "welcome"
                  ? "Start"
                  : current.id === "consent"
                    ? "I agree"
                    : current.id === "camera"
                      ? "Allow camera"
                      : "Continue"}
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </m.div>
        </div>

        <ol className="mt-4 flex flex-wrap gap-1.5" aria-label="Screens">
          {list.map((item, number) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setIndex(number)}
                aria-current={number === position ? "step" : undefined}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs transition-colors",
                  number === position
                    ? "border-brand bg-brand-soft font-semibold text-brand-fg"
                    : "border-line text-ink-soft hover:bg-surface-muted",
                )}
              >
                {item.label}
                {item.entry?.mode === "Conditional" && " (rule)"}
                {item.entry?.mode === "Optional" && " (optional)"}
              </button>
            </li>
          ))}
        </ol>
        {screens.redirects.success || screens.redirects.failure ? (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
            <ExternalLink className="size-3.5" aria-hidden="true" />
            After the completion screen the customer goes to{" "}
            {ending === "completed"
              ? screens.redirects.success || "nowhere (stays on the screen)"
              : screens.redirects.failure || "nowhere (stays on the screen)"}
          </p>
        ) : null}
      </Section>
    </div>
  );
}

function Screen({ item, screens, languages, minutes, countries, country, documents, questions, ending, booking }) {
  if (item.id === "welcome")
    return (
      <>
        <h3 className="text-lg font-semibold">Let's verify your identity</h3>
        <p className="mt-2 text-sm text-zinc-600">
          {screens.welcome.purpose || "Why you're being verified goes here."}
        </p>
        {screens.welcome.instructions && (
          <p className="mt-3 rounded-xl bg-zinc-50 p-3 text-sm text-zinc-600">{screens.welcome.instructions}</p>
        )}
        {screens.welcome.showTime && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-zinc-500">
            <Clock className="size-3.5" aria-hidden="true" />
            Takes about {minutes} {minutes === 1 ? "minute" : "minutes"}
          </p>
        )}
        {screens.languageChoice && languages.length > 1 && (
          <p className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-zinc-500">
            <Globe className="size-3.5" aria-hidden="true" />
            {languages.join(" · ")}
          </p>
        )}
      </>
    );
  if (item.id === "country")
    return (
      <>
        <h3 className="text-lg font-semibold">Where is your document from?</h3>
        <ul className="mt-4 flex flex-col gap-2">
          {countries.map((code) => (
            <li
              key={code}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-sm",
                code === country ? "border-brand bg-brand/5" : "border-zinc-200",
              )}
            >
              {marketName(code)}
            </li>
          ))}
        </ul>
      </>
    );
  if (item.id === "documentChoice")
    return (
      <>
        <h3 className="text-lg font-semibold">Choose your document</h3>
        <p className="mt-1 text-sm text-zinc-600">Only these are accepted for {marketName(country)}.</p>
        <ul className="mt-4 flex flex-col gap-2">
          {documents.map((label) => (
            <li key={label} className="rounded-xl border border-zinc-200 px-3 py-2.5 text-sm">
              {label}
            </li>
          ))}
        </ul>
      </>
    );
  if (item.id === "camera")
    return (
      <>
        <span className="grid size-11 place-items-center rounded-2xl bg-brand/10 text-brand">
          <Camera className="size-5" aria-hidden="true" />
        </span>
        <h3 className="mt-4 text-lg font-semibold">We need your camera</h3>
        <p className="mt-1 text-sm text-zinc-600">
          Photos are taken live to check that you and your document are real. We don't use your photo library.
        </p>
      </>
    );
  if (item.id === "review")
    return (
      <>
        <h3 className="text-lg font-semibold">Check your details</h3>
        <p className="mt-1 text-sm text-zinc-600">Tell us if something we read is wrong.</p>
        <dl className="mt-4 flex flex-col gap-2 text-sm">
          {[
            ["Full name", "ANANYA RAO"],
            ["Date of birth", "14/03/1994"],
            ["Document number", "XXXX XXXX 4821"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-zinc-200 px-3 py-2">
              <dt className="text-xs text-zinc-500">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </>
    );
  if (item.id === "end") {
    const Icon = ICONS[ending];
    return (
      <div className="m-auto flex flex-col items-center text-center">
        <Icon className={cn("size-12", TONES[ending])} aria-hidden="true" />
        <h3 className="mt-4 text-lg font-semibold">{COMPLETION_STATES[ending].title}</h3>
        {screens.completion[ending] && (
          <p className="mt-1 max-w-60 text-sm text-zinc-600">{screens.completion[ending]}</p>
        )}
        <p className="mt-2 max-w-60 text-xs text-zinc-500">{REQUIRED_SCREEN_TEXT[ending]}</p>
        {ending === "unsuccessful" && booking && (
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white">
            <Video className="size-4" aria-hidden="true" />
            Book a video call
          </span>
        )}
      </div>
    );
  }

  const entry = item.entry;
  const Icon = STEP_ICONS[entry.key];
  return (
    <>
      <span className="grid size-11 place-items-center rounded-2xl bg-brand/10 text-brand">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold">{STEP_LIBRARY[entry.key].label}</h3>
      <p className="mt-1 text-sm text-zinc-600">{INSTRUCTIONS[entry.key]}</p>
      {entry.key === "questionnaire" && (
        <ul className="mt-4 flex flex-col gap-3">
          {questions.length ? (
            questions.map((question) => (
              <li key={question.id} className="text-sm">
                <p className="font-medium">
                  {question.title || "Untitled question"}
                  {question.required && <span className="text-red-500"> *</span>}
                </p>
                <div className="mt-1 h-9 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs leading-9 text-zinc-400">
                  {question.placeholder || (question.type === "declaration" ? "☐ I agree" : "")}
                </div>
              </li>
            ))
          ) : (
            <li className="text-sm text-zinc-500">No questions yet.</li>
          )}
        </ul>
      )}
      {entry.key === "consent" && (
        <ul className="mt-4 flex list-disc flex-col gap-1 rounded-xl bg-zinc-50 p-3 pl-7 text-xs text-zinc-600">
          <li>What we collect, including your face and document</li>
          <li>Why we need it and how long we keep it</li>
          <li>Where it's stored and your privacy rights</li>
          <li className="list-none -ml-4 pt-1 text-zinc-400">{entry.settings.notice}</li>
        </ul>
      )}
      {entry.mode === "Optional" && (
        <p className="mt-auto pt-4 text-center text-xs text-zinc-500">You can skip this step.</p>
      )}
    </>
  );
}

// Situations every customer can meet (PR-075, PR-077, PR-078). Wording never reveals fraud checks.
function Situation({ kind }) {
  const content = {
    camera: {
      icon: CameraOff,
      title: "We can't use your camera",
      text: "Allow camera access in your browser settings, then try again. You can also continue on another device with the same link.",
      action: "Try again",
    },
    offline: {
      icon: WifiOff,
      title: "Your connection is weak",
      text: "We've saved your progress. We'll keep trying to send your photos, and nothing is sent twice.",
      action: "Retry now",
    },
    retry: {
      icon: Info,
      title: "Let's try that again",
      text: "We couldn't use that photo. Move somewhere brighter and keep the whole document in the frame.",
      action: "Retake",
    },
    noCamera: {
      icon: CameraOff,
      title: "We can't find a camera",
      text: "Connect a camera, or open the same link on your phone. Your progress is saved.",
      action: "Continue on phone",
    },
    unsupported: {
      icon: Globe,
      title: "This browser can't take photos",
      text: "Open the link in a recent version of Chrome, Safari, Edge or Firefox.",
      action: "Copy link",
    },
    interrupted: {
      icon: CameraOff,
      title: "The camera stopped",
      text: "Another app may have used the camera, or the screen locked. Your earlier steps are saved.",
      action: "Start camera again",
    },
    captureFailed: {
      icon: Camera,
      title: "The photo wasn't taken",
      text: "Hold your phone steady and try again. Nothing was sent.",
      action: "Try again",
    },
    expired: {
      icon: Clock,
      title: "This link has expired",
      text: "For your security, links stop working after a while. Nothing you shared was used. Ask for a new link to start again.",
      action: "Ask for a new link",
    },
    unavailable: {
      icon: Info,
      title: "One check isn't available right now",
      text: "Your details are saved and the check runs as soon as it's back. You don't need to do anything.",
      action: "Continue",
    },
    storage: {
      icon: Clock,
      title: "Still saving your files",
      text: "Please keep this page open. We'll only say you're done once everything is safely saved.",
      action: "Keep waiting",
    },
  }[kind];
  const Icon = content.icon;
  return (
    <div className="m-auto flex flex-col items-center text-center">
      <span className="grid size-12 place-items-center rounded-full bg-zinc-100 text-zinc-600">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold">{content.title}</h3>
      <p className="mt-1 max-w-60 text-sm text-zinc-600">{content.text}</p>
      <span className="mt-4 rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium">{content.action}</span>
    </div>
  );
}
