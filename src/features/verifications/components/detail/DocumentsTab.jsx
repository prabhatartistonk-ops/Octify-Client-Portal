import { Eye, ScanFace, ShieldCheck } from "lucide-react";
import { Button } from "../../../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../../../components/ui/Card";
import { DOCUMENT_TYPES } from "../../data/verificationsConfig";
import { sessionImages } from "../../utils/sessionImages";
import { ImageTile, Locked } from "../DetailParts";

// Document images, and biometric captures that stay hidden until the viewer asks (each view is audited).
export function DocumentsTab({ record, customer, access, showBiometrics, onShowBiometrics }) {
  const doc = DOCUMENT_TYPES[record.documentType];
  const images = sessionImages(record, customer);
  return (
    <>
      <Card>
        <CardHeader title="Document images" description={`${doc?.label} · captured live with the camera`} />
        <CardBody>
          {!access.canSeeDocuments ? (
            <Locked text="Your role can't view document images." />
          ) : record.progress.done === 0 ? (
            <p className="text-sm text-muted">No images yet. The customer hasn't captured the document.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <ImageTile label="Front" src={images.front} aspect="card" />
              {images.back && <ImageTile label="Back" src={images.back} aspect="card" />}
            </div>
          )}
        </CardBody>
      </Card>
      <Card>
        <CardHeader
          title="Biometric information"
          description="Selfie and liveness capture. Every view is recorded in the audit log."
        />
        <CardBody className="flex flex-col gap-4">
          {!access.canSeeBiometrics ? (
            <Locked text="Your role can't view biometric information." />
          ) : record.progress.done < 2 ? (
            <p className="text-sm text-muted">No biometric capture yet.</p>
          ) : showBiometrics ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <ImageTile label="Selfie" icon={ScanFace} src={images.selfie} />
                <ImageTile label="Liveness frame" icon={ScanFace} src={images.liveness} />
              </div>
              <p className="flex items-center gap-2 text-xs text-muted">
                <ShieldCheck className="size-4" aria-hidden="true" />
                Your view was recorded in the audit log.
              </p>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" onClick={onShowBiometrics}>
                <Eye className="size-4" aria-hidden="true" />
                Show biometric data
              </Button>
              <p className="text-sm text-muted">Hidden until you choose to view it.</p>
            </div>
          )}
        </CardBody>
      </Card>
    </>
  );
}
