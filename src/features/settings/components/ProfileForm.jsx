import { useEffect, useRef, useState } from "react";
import { Camera, Lock } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Card, CardBody, CardFooter, CardHeader } from "../../../components/ui/Card";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { DEMO_PROFILE, LANGUAGE_OPTIONS, NOTIFICATION_PREFERENCES, TIME_ZONE_OPTIONS } from "../data/settingsDemo";
import { settingsMockService } from "../data/settingsMockService";

const AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"];
const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

function initialsOf(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

// My profile (PR-020). Email changes need re-verification, so email is read-only here.
export function ProfileForm() {
  const [profile, setProfile] = useState(DEMO_PROFILE);
  const [nameError, setNameError] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const [saved, setSaved] = useState(false);
  const fileInput = useRef(null);
  const save = useAsyncAction(settingsMockService.saveProfile);

  // Release the preview URL when it changes or the form closes.
  useEffect(() => {
    const url = profile.avatarUrl;
    return () => {
      if (url.startsWith("blob:")) URL.revokeObjectURL(url);
    };
  }, [profile.avatarUrl]);

  function update(changes) {
    setProfile((current) => ({ ...current, ...changes }));
    setSaved(false);
  }

  function handleAvatar(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type)) {
      setAvatarError("Use a PNG, JPG or WebP image.");
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      setAvatarError("Image must be 2 MB or smaller.");
      return;
    }
    setAvatarError("");
    update({ avatarUrl: URL.createObjectURL(file) });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!profile.fullName.trim()) {
      setNameError("Enter your full name.");
      return;
    }
    const result = await save.run(profile);
    if (result.ok) setSaved(true);
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Card>
        <CardHeader title="My profile" description="How you appear to your team and how Octify contacts you." />
        <CardBody className="flex flex-col gap-6">
          {saved && <Alert tone="success">Profile saved.</Alert>}
          {save.error && <Alert tone="danger">Profile couldn't be saved. Please try again.</Alert>}

          <div className="flex items-center gap-5">
            <div className="relative">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt="" className="size-20 rounded-full object-cover" />
              ) : (
                <span className="grid size-20 place-items-center rounded-full bg-brand text-xl font-semibold text-on-brand">
                  {initialsOf(profile.fullName || "?")}
                </span>
              )}
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                aria-label="Change profile image"
                className="absolute -right-1 -bottom-1 grid size-8 place-items-center rounded-full border-2 border-surface bg-ink text-surface hover:opacity-90"
              >
                <Camera className="size-4" />
              </button>
              <input
                ref={fileInput}
                type="file"
                accept={AVATAR_TYPES.join(",")}
                className="sr-only"
                onChange={handleAvatar}
                tabIndex={-1}
              />
            </div>
            <div>
              <p className="font-semibold">Profile image</p>
              <p className="text-xs text-muted">PNG, JPG or WebP, up to 2 MB.</p>
              {avatarError && <p className="mt-1 text-xs font-medium text-danger">{avatarError}</p>}
              {profile.avatarUrl && (
                <button
                  type="button"
                  onClick={() => update({ avatarUrl: "" })}
                  className="mt-1 text-xs font-semibold text-danger hover:underline"
                >
                  Remove image
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Full name"
              name="fullName"
              autoComplete="name"
              value={profile.fullName}
              onChange={(event) => {
                update({ fullName: event.target.value });
                setNameError("");
              }}
              error={nameError}
              required
            />
            <Input
              label="Work email"
              name="email"
              type="email"
              value={profile.email}
              readOnly
              disabled
              endAdornment={<Lock className="mr-2 size-4 text-muted" aria-hidden="true" />}
              hint="Changing your email needs re-verification. Ask your company admin."
            />
            <Input
              label="Phone number"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={profile.phone}
              onChange={(event) => update({ phone: event.target.value })}
            />
            <Select
              label="Preferred language"
              name="language"
              options={LANGUAGE_OPTIONS}
              value={profile.language}
              onChange={(language) => update({ language })}
            />
            <Select
              label="Time zone"
              name="timeZone"
              options={TIME_ZONE_OPTIONS}
              searchable
              searchPlaceholder="Search time zones"
              value={profile.timeZone}
              onChange={(timeZone) => update({ timeZone })}
            />
          </div>

          <fieldset>
            <legend className="text-sm font-semibold">Email notifications</legend>
            <p className="mt-0.5 text-xs text-muted">Security alerts can't be turned off.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {NOTIFICATION_PREFERENCES.map((item) => (
                <Checkbox
                  key={item.id}
                  name={`notify-${item.id}`}
                  checked={item.mandatory || profile.notifications[item.id]}
                  disabled={item.mandatory}
                  onChange={(event) =>
                    update({ notifications: { ...profile.notifications, [item.id]: event.target.checked } })
                  }
                  label={
                    <>
                      <span className="block font-medium text-ink">{item.label}</span>
                      <span className="block text-xs text-muted">{item.description}</span>
                    </>
                  }
                />
              ))}
            </div>
          </fieldset>
        </CardBody>
        <CardFooter>
          <Button type="submit" loading={save.loading}>
            Save changes
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
