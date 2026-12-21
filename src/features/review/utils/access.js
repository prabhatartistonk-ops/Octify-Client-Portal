import { getVerificationAccess } from "../../verifications/utils/access";

/*
  What each role may do in Manual Review and KYB. PROPOSAL built from PR-204 to PR-212 and PR-036;
  the server decides in the final product. Reviewers decide only records assigned to them.
*/
export function getReviewAccess(role, userId) {
  const verification = getVerificationAccess(role);
  const reviews = ["Admin", "Manager", "Reviewer"].includes(role);
  const manages = ["Admin", "Manager"].includes(role);
  return {
    ...verification,
    canAssign: manages,
    canSeePerformance: manages,
    canSeeAll: role !== "Reviewer",
    canReview: (record) => reviews && (manages || record.reviewer === userId || record.escalation?.to === userId),
  };
}
