import { Link } from "react-router-dom";
import { Select } from "../../../../../components/ui/Select";
import { useVideoSettings } from "../../../stores/useVideoStore";
import { Switch } from "../parts";

export function VideoFields({ settings, set, readOnly }) {
  const videoSettings = useVideoSettings();
  const offered = videoSettings.enabled ? videoSettings.agents : "none";
  return (
    <>
      {!videoSettings.enabled && (
        <p className="rounded-xl bg-warning-soft px-3.5 py-3 text-sm text-warning">
          Scheduled Video KYC is switched off for your company. Turn it on in{" "}
          <Link to="/workflows/video-kyc" className="font-semibold underline">
            Video KYC settings
          </Link>
          .
        </p>
      )}
      <Select
        label="Who runs the call"
        name="videoAgents"
        options={[
          { value: "ai", label: "AI agent", disabled: !["ai", "both"].includes(offered) },
          { value: "human", label: "Your agents", disabled: !["human", "both"].includes(offered) },
          { value: "both", label: "Customer chooses", disabled: offered !== "both" },
        ]}
        value={settings.agents}
        onChange={(agents) => set({ agents })}
        hint="Only options switched on in Video KYC settings can be chosen."
      />
      <Switch
        label="Offer a booking after an automated rejection"
        hint={
          videoSettings.fallback
            ? "Only when an agent has a free slot."
            : "Turn on fallback in Video KYC settings first."
        }
        checked={settings.fallback && videoSettings.fallback}
        onChange={(fallback) => set({ fallback })}
        disabled={readOnly || !videoSettings.fallback}
      />
      <Switch
        label="Record the full call"
        hint="Off unless this workflow requires a recording."
        checked={settings.recording}
        onChange={(recording) => set({ recording })}
        disabled={readOnly}
      />
    </>
  );
}
