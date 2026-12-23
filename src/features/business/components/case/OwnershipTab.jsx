import { Card, CardBody, CardHeader } from "../../../../components/ui/Card";
import { OwnershipTree } from "../OwnershipTree";

export function OwnershipTab({ item }) {
  return (
    <Card>
      <CardHeader
        title="Ownership structure"
        description="Direct and indirect owners, followed through other companies to the people at the end."
      />
      <CardBody>
        <OwnershipTree item={item} />
      </CardBody>
    </Card>
  );
}
