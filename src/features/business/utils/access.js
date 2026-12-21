import { getVerificationAccess } from "../../verifications/utils/access";

/*
  What each role may do in Business verifications. PROPOSAL built from PR-036, PR-205 and PR-452;
  the server decides in the final product. Reviewers see and decide only the cases assigned to them.
*/
export function getBusinessAccess(role, userId) {
  const verification = getVerificationAccess(role);
  const manages = ["Admin", "Manager"].includes(role);
  return {
    ...verification,
    canAssign: manages,
    canSeeAll: role !== "Reviewer",
    canDecide: (item) => manages || (role === "Reviewer" && item.reviewer === userId),
  };
}
