import { Badge } from "../../../components/ui/Badge";
import { STATUSES } from "../data/onboardingConfig";

export function OnboardingStatusBadge({ status, className }) {
  return (
    <Badge tone={STATUSES[status]?.tone ?? "neutral"} dot className={className}>
      {status}
    </Badge>
  );
}
