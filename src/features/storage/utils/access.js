/*
  What each role may do in Storage. PROPOSAL: the PRD names Admins and a "Manage storage" permission (PR-040)
  and storage audit access (PR-278). Here Admins and Managers hold both; Developers can look but not change.
*/
export function getStorageAccess(role) {
  const manages = ["Admin", "Manager"].includes(role);
  return { canManage: manages, canSeeLogs: manages, canHandleRequests: manages };
}
