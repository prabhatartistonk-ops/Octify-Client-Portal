/*
  What each role may do with workflows. PROPOSAL from PR-036 and PR-057 ("only authorised users publish");
  the server decides in the final product. Others with menu access can open workflows read-only.
*/
export function getWorkflowAccess(role) {
  const manages = ["Admin", "Manager"].includes(role);
  return {
    canEdit: manages,
    canPublish: manages,
    canChangeStatus: manages,
    canTest: manages || role === "Developer",
    canManageVideo: manages,
  };
}
