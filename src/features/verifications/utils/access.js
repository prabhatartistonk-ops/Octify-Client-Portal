import { canAccess } from "../../../lib/permissions";

/*
  What each role may do in Verifications. PROPOSAL built from PR-036, PR-037 and PR-132;
  the server decides in the final product.
*/
const has = (role, roles) => roles.includes(role);

export function getVerificationAccess(role) {
  return {
    canCreate: has(role, ["Admin", "Manager", "Developer"]),
    canCancel: has(role, ["Admin", "Manager"]),
    canAssign: has(role, ["Admin", "Manager"]),
    canRequestDeletion: has(role, ["Admin"]),
    canExport: has(role, ["Admin", "Manager"]),
    canSeeCustomer: !has(role, ["Developer"]),
    canSeeDocuments: has(role, ["Admin", "Manager", "Reviewer"]),
    canSeeBiometrics: has(role, ["Admin", "Manager", "Reviewer"]),
    canSeeBilling: canAccess(role, "billing"),
    canOpenReview: canAccess(role, "review"),
  };
}
