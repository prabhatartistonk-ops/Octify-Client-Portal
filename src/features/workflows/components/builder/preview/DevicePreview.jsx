import { ChevronLeft, ChevronRight, ExternalLink, Monitor, Smartphone } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { SelectBase } from "../../../../../components/ui/Select";
import { DEMO_COMPANY } from "../../../../../lib/demoData";
import { cn } from "../../../../../lib/utils";
import { Section, Segmented } from "../parts";
import { SITUATIONS } from "./previewContent";
import { Screen } from "./Screen";
import { Situation } from "./Situation";

// The phone or desktop frame showing one screen at a time, with Back / Continue and a list of every screen.
export function DevicePreview({
  list,
  position,
  setIndex,
  device,
  setDevice,
  situation,
  setSituation,
  stepCount,
  stepNumber,
  done,
  screenProps,
  screens,
  ending,
}) {
  const current = list[position];
  return (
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
                  <Screen item={current} {...screenProps} />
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
  );
}
