import { Camera, Clock, Globe, Video } from "lucide-react";
import { cn } from "../../../../../lib/utils";
import { marketName } from "../../../data/markets";
import { COMPLETION_STATES, REQUIRED_SCREEN_TEXT, STEP_LIBRARY } from "../../../data/workflowsConfig";
import { STEP_ICONS } from "../stepIcons";
import { END_ICONS, END_TONES, INSTRUCTIONS } from "./previewContent";

// One screen of the customer flow, drawn inside the preview device.
export function Screen({
  item,
  screens,
  languages,
  minutes,
  countries,
  country,
  documents,
  questions,
  ending,
  booking,
}) {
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
    const Icon = END_ICONS[ending];
    return (
      <div className="m-auto flex flex-col items-center text-center">
        <Icon className={cn("size-12", END_TONES[ending])} aria-hidden="true" />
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
