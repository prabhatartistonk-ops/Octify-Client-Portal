import { DESCRIPTION_MAX, NAME_MAX, PLAN_LIMITS } from "../data/workspacesConfig";

export function workspaceErrors(values, workspaces, id) {
  const name = values.name.trim();
  const errors = {};
  if (!name) errors.name = "Give the workspace a name.";
  else if (name.length > NAME_MAX) errors.name = `Keep the name under ${NAME_MAX} characters.`;
  else if (workspaces.some((item) => item.id !== id && item.name.toLowerCase() === name.toLowerCase()))
    errors.name = "Another workspace already has this name.";
  if (values.description.length > DESCRIPTION_MAX) errors.description = `Keep it under ${DESCRIPTION_MAX} characters.`;
  if (
    values.limits.verifications != null &&
    (values.limits.verifications < 1 || values.limits.verifications > PLAN_LIMITS.verificationsPerWorkspace)
  )
    errors.verifications = `Between 1 and ${PLAN_LIMITS.verificationsPerWorkspace}, the most your plan allows.`;
  if (values.limits.spend != null && values.limits.spend < 100)
    errors.spend = "Set at least $1.00, or turn the limit off.";
  return errors;
}
