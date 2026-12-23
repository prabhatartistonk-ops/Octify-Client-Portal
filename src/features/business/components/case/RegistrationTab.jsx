import { Card, CardHeader } from "../../../../components/ui/Card";
import { TBody, THead, Table, Td, Th, Tr } from "../../../../components/ui/DataTable";
import { KybCheckBadge } from "../BusinessBadges";

export function RegistrationTab({ item }) {
  return (
    <Card>
      <CardHeader title="Registration details" description="What was submitted, compared with the evidence." />
      <div className="overflow-x-auto">
        <Table className="w-full min-w-[640px] text-left text-sm">
          <THead className="text-xs text-muted">
            <Tr className="border-b border-line">
              <Th scope="col" className="px-6 py-2.5 font-medium">
                Field
              </Th>
              <Th scope="col" className="px-3 py-2.5 font-medium">
                Submitted
              </Th>
              <Th scope="col" className="px-3 py-2.5 font-medium">
                In the evidence
              </Th>
              <Th scope="col" className="px-6 py-2.5 text-right font-medium">
                Result
              </Th>
            </Tr>
          </THead>
          <TBody className="divide-y divide-line">
            {item.registration.map((row) => (
              <Tr key={row.label}>
                <Td className="px-6 py-3 text-muted">{row.label}</Td>
                <Td className="px-3 py-3 text-ink">{row.submitted}</Td>
                <Td className="px-3 py-3 text-ink">{row.evidence}</Td>
                <Td className="px-6 py-3 text-right">
                  <KybCheckBadge result={row.result} />
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      </div>
    </Card>
  );
}
