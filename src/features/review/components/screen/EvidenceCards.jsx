import { useState } from "react";
import { Eye, ScanFace, ShieldCheck } from "lucide-react";
import { Button } from "../../../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../../../components/ui/Card";
import { getCountry } from "../../../../lib/countries";
import { Facts, ImageTile, Locked } from "../../../verifications/components/DetailParts";
import { CheckStatusBadge } from "../../../verifications/components/StatusBadges";
import { DOCUMENT_TYPES } from "../../../verifications/data/verificationsConfig";

export function DocumentCard({ record, images, canSee }) {
  const doc = DOCUMENT_TYPES[record.documentType];
  return (
    <Card>
      <CardHeader title="Identity document" description={`${doc?.label} · ${getCountry(record.country)?.name}`} />
      <CardBody>
        {!canSee ? (
          <Locked text="Your role can't view identity documents." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <ImageTile label="Front" src={images.front} aspect="card" />
            {images.back && <ImageTile label="Back" src={images.back} aspect="card" />}
          </div>
        )}
      </CardBody>
    </Card>
  );
}

// Selfie next to the document photo, hidden until the reviewer asks. Every view is audited.
export function FaceCard({ face, images, canSee }) {
  const [showBiometrics, setShowBiometrics] = useState(false);
  return (
    <Card>
      <CardHeader
        title="Face comparison"
        description="Selfie next to the document photo. Every view is recorded in the audit log."
        action={<CheckStatusBadge status={face.status} />}
      />
      <CardBody className="flex flex-col gap-4">
        {!canSee ? (
          <Locked text="Your role can't view facial images." />
        ) : showBiometrics ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <ImageTile label="Photo on the document" icon={ScanFace} src={images.documentPhoto} />
              <ImageTile label="Live selfie" icon={ScanFace} src={images.selfie} />
            </div>
            <p className="flex items-center gap-2 text-xs text-muted">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Your view was recorded in the audit log.
            </p>
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={() => setShowBiometrics(true)}>
              <Eye className="size-4" aria-hidden="true" />
              Show facial images
            </Button>
            <p className="text-sm text-muted">Hidden until you choose to view them.</p>
          </div>
        )}
        <Facts items={face.rows.filter(([label]) => label !== "Processing time")} />
        <p className="text-xs text-muted">{face.note}</p>
      </CardBody>
    </Card>
  );
}

export function ResultsCard({ checks }) {
  return (
    <Card>
      <CardHeader title="Verification results" description={`${checks.length} checks in this workflow`} />
      <ul className="divide-y divide-line">
        {checks.map((check) => (
          <li key={check.key} className="flex items-start justify-between gap-4 px-6 py-3.5">
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink">{check.title}</p>
              <p className="text-sm text-muted">{check.summary}</p>
            </div>
            <CheckStatusBadge status={check.status} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
