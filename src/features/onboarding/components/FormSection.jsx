import { Card, CardBody, CardHeader } from "../../../components/ui/Card";

export function FormSection({ id, title, description, children }) {
  return (
    <Card id={id} className="scroll-mt-6">
      <CardHeader title={title} description={description} />
      <CardBody className="flex flex-col gap-5">{children}</CardBody>
    </Card>
  );
}
