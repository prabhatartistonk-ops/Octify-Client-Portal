import { FileText } from "lucide-react";
import { Card, CardBody, CardHeader } from "../../../../components/ui/Card";
import { ImageTile, Locked } from "../../../verifications/components/DetailParts";
import { KybCheckBadge } from "../BusinessBadges";

export function DocumentsTab({ item, canSeeDocuments }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {item.documents.map((doc) => (
        <Card key={doc.id}>
          <CardHeader
            title={doc.name}
            description={`About ${doc.about}`}
            action={<KybCheckBadge result={doc.result} />}
          />
          <CardBody className="flex flex-col gap-3">
            {doc.missing ? (
              <p className="text-sm text-muted">Waiting for the representative to upload it.</p>
            ) : canSeeDocuments ? (
              <div className="max-w-xs">
                <ImageTile label="Uploaded document" icon={FileText} />
              </div>
            ) : (
              <Locked text="Your role can't view case evidence." />
            )}
            {doc.note && <p className="text-sm text-ink-soft">{doc.note}</p>}
          </CardBody>
        </Card>
      ))}
    </div>
  );
}
