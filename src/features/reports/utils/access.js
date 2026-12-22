/*
  Which reports each role sees. PROPOSAL from screen guide 12.7: Finance and Admins see financial reports,
  Finance sees only those; Read Only can view but not export.
*/
export function getReportAccess(role) {
  return {
    financial: ["Admin", "Finance"].includes(role),
    operational: role !== "Finance",
    canExport: role !== "Read Only",
  };
}
