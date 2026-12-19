import { Construction } from "lucide-react";
import { Badge } from "./Badge";
import { Card, CardBody, CardHeader } from "./Card";
import { PageHeader } from "./PageHeader";

/*
  Temporary page for a module that is not built yet.
  Replace it with the real screens when that module's day comes.
*/
export function ModulePlaceholder({ title, description, guideSection, prd, screens = [] }) {
  return (
    <>
      <PageHeader title={title} description={description} actions={<Badge tone="warning">Not built yet</Badge>} />
      <Card>
        <CardHeader
          title="Screens planned for this module"
          description={`Screen guide ${guideSection} · ${prd}`}
          action={<Construction className="size-5 text-muted" aria-hidden="true" />}
        />
        <CardBody>
          <ul className="grid gap-2 sm:grid-cols-2">
            {screens.map((screen) => (
              <li key={screen} className="flex items-center gap-2 rounded-lg bg-surface-muted px-3 py-2">
                <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
                {screen}
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </>
  );
}
