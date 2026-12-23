import { useState } from "react";
import { useVideoSettings } from "../../stores/useVideoStore";
import { screensOf } from "../../utils/validate";
import { buildPreviewPath } from "./preview/buildPreviewPath";
import { CompletionSettings } from "./preview/CompletionSettings";
import { DevicePreview } from "./preview/DevicePreview";
import { PathControls } from "./preview/PathControls";
import { RedirectSettings } from "./preview/RedirectSettings";
import { WelcomeSettings } from "./preview/WelcomeSettings";

/*
  8.1 Customer screens (PR-055, PR-071 to PR-081): the texts, language choice, information review, completion
  messages and redirects the company controls, and a preview of every screen the customer sees. Required privacy
  and security text is added by the platform and can't be removed (PR-288).
*/
export function PreviewSection({ config, readOnly, onChange }) {
  const video = useVideoSettings();
  const screens = screensOf(config);
  const [device, setDevice] = useState("mobile");
  const [who, setWho] = useState({ country: config.countries[0] ?? "", risk: "Low", answers: {} });
  const [index, setIndex] = useState(0);
  const [ending, setEnding] = useState("completed");
  const [situation, setSituation] = useState("none");

  const setScreens = (patch) => onChange({ ...config, screens: { ...screens, ...patch } });
  const languages = config.steps.find((entry) => entry.key === "consent")?.settings.languages ?? ["English"];
  const videoStep = config.steps.find((entry) => entry.key === "video");
  const bookingOffered = Boolean(videoStep?.settings.fallback && video.enabled && video.fallback);
  const { list, steps, questions, visibleQuestions, documents, minutes } = buildPreviewPath(config, screens, who);

  const position = Math.min(index, list.length - 1);
  const seen = list.slice(0, position + 1);
  const stepNumber = steps.findIndex((entry) => seen.some((item) => item.id === entry.key)) + 1;

  return (
    <div className="grid gap-5 xl:grid-cols-[24rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-5">
        <PathControls
          countries={config.countries}
          {...who}
          branching={questions.filter((question) => ["dropdown", "choice", "yesno"].includes(question.type))}
          onChange={(patch) => {
            setWho((state) => ({ ...state, ...patch }));
            if (!patch.answers) setIndex(0);
          }}
        />
        <WelcomeSettings
          screens={screens}
          setScreens={setScreens}
          readOnly={readOnly}
          minutes={minutes}
          languages={languages}
          hasOcr={config.steps.some((entry) => entry.key === "ocr")}
        />
        <CompletionSettings
          screens={screens}
          setScreens={setScreens}
          readOnly={readOnly}
          ending={ending}
          onEndingChange={(value) => {
            setEnding(value);
            setIndex(list.length - 1);
          }}
          videoStep={videoStep}
          bookingOffered={bookingOffered}
        />
        <RedirectSettings screens={screens} setScreens={setScreens} readOnly={readOnly} />
      </div>

      <DevicePreview
        list={list}
        position={position}
        setIndex={setIndex}
        device={device}
        setDevice={setDevice}
        situation={situation}
        setSituation={setSituation}
        stepCount={steps.length}
        stepNumber={stepNumber}
        done={seen.filter((item) => item.entry).length}
        screens={screens}
        ending={ending}
        screenProps={{
          screens,
          languages,
          minutes,
          countries: config.countries,
          country: who.country,
          documents,
          questions: visibleQuestions,
          ending,
          booking: screens.bookingPrompt && bookingOffered,
        }}
      />
    </div>
  );
}
