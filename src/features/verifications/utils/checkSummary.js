// Splits checks the way the decision engine does (PR-190).
export function checkSummary(checks) {
  const groups = [
    ["passed", ["Passed"]],
    ["need attention", ["Warning", "Manual Review Required"]],
    ["failed", ["Failed"]],
    ["pending", ["Not Started", "In Progress"]],
    ["skipped", ["Skipped"]],
    ["unavailable", ["Unavailable"]],
    ["with errors", ["Error"]],
  ];
  return groups
    .map(([label, statuses]) => [label, checks.filter((check) => statuses.includes(check.status)).length])
    .filter(([, count]) => count)
    .map(([label, count]) => `${count} ${label}`)
    .join(" · ");
}
