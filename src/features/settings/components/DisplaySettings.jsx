import { Card, CardBody, CardHeader } from "../../../components/ui/Card";
import { Select } from "../../../components/ui/Select";
import { useThemeStore } from "../../../stores/useThemeStore";
import { Segmented } from "../../workflows/components/builder/parts";
import { useDisplayStore } from "../../../stores/useDisplayStore";
import { formatDate, formatMoney } from "../../../lib/formatters";

const DATE_FORMATS = [
  { value: "dmy", label: "22 Dec 2026" },
  { value: "mdy", label: "Dec 22, 2026" },
  { value: "iso", label: "2026-12-22" },
];
const NUMBER_FORMATS = [
  { value: "en-US", label: "1,234,567.89" },
  { value: "en-IN", label: "12,34,567.89 (India)" },
  { value: "de-DE", label: "1.234.567,89" },
  { value: "fr-FR", label: "1 234 567,89" },
];

// Appearance and regional formats (PRD 60.2, PRD 62, PR-411).
export function DisplaySettings() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const { dateFormat, numberFormat, currencyDisplay, setDisplay } = useDisplayStore();
  // Read after the store changes, so the example matches the rest of the portal.
  const sample = `${formatDate("2026-12-22T10:30:00")} · ${formatMoney(123456789)}`;

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader title="Appearance" description="Applies on this device." />
        <CardBody>
          <Segmented
            label="Theme"
            group="theme"
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
            value={theme}
            onChange={(value) => value !== theme && toggleTheme()}
          />
        </CardBody>
      </Card>
      <Card>
        <CardHeader
          title="Regional formats"
          description="How dates, numbers and money are shown to you. Your time zone and language are under Profile."
        />
        <CardBody className="flex flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              label="Dates"
              options={DATE_FORMATS}
              value={dateFormat}
              onChange={(value) => setDisplay({ dateFormat: value })}
              menuClassName="w-full"
            />
            <Select
              label="Numbers"
              options={NUMBER_FORMATS}
              value={numberFormat}
              onChange={(value) => setDisplay({ numberFormat: value })}
              menuClassName="w-full"
            />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-ink">Money</p>
            <Segmented
              label="Money"
              group="currency-display"
              options={[
                { value: "symbol", label: "Symbol ($)" },
                { value: "code", label: "Code (USD)" },
              ]}
              value={currencyDisplay}
              onChange={(value) => setDisplay({ currencyDisplay: value })}
            />
          </div>
          <p className="rounded-xl bg-surface-muted/60 px-4 py-3 text-sm text-ink-soft">
            Example: <span className="font-medium text-ink tabular-nums">{sample}</span>
          </p>
          <p className="text-xs text-muted">
            If part of the portal isn't translated into your language yet, it's shown in English. Legal and consent text
            is only ever shown in an approved translation.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
