import { DEFAULT_ROLES, PERMISSIONS } from "../data/teamConfig";

const customRoleOf = (member, roles) =>
  member?.customRole ? roles.find((role) => role.id === member.customRole) : null;

// What a person can do: their custom role's actions if they have one, otherwise their default role's.
export function permissionsOf(member, roles) {
  return customRoleOf(member, roles)?.permissions ?? DEFAULT_ROLES[member?.role]?.permissions ?? [];
}

export const roleLabel = (member, roles) => customRoleOf(member, roles)?.name ?? member?.role ?? "";

export const permissionLabel = (key) => PERMISSIONS.find((item) => item.key === key)?.label ?? key;

// A Pending invitation past its expiry is Expired, whatever was stored.
export function inviteStatus(invite, now) {
  return invite.status === "Pending" && new Date(invite.expiresAt).getTime() < now ? "Expired" : invite.status;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function inviteEmailError(email, members, invites, now) {
  const value = email.trim().toLowerCase();
  if (!value) return "Enter an email address.";
  if (!EMAIL.test(value)) return "Enter a valid email address, like name@company.com.";
  if (members.some((member) => member.status !== "Removed" && member.email.toLowerCase() === value))
    return "This person is already in your team.";
  if (invites.some((invite) => invite.email === value && inviteStatus(invite, now) === "Pending"))
    return "This person already has an invitation waiting. Resend it from Invitations.";
  return "";
}

// Role options for selects: default roles, then custom roles (shown with the role they start from).
export function roleOptions(roles, { withAdmin = true } = {}) {
  return [
    ...Object.keys(DEFAULT_ROLES)
      .filter((role) => withAdmin || role !== "Admin")
      .map((role) => ({ value: role, label: role })),
    ...roles.map((role) => ({ value: role.id, label: `${role.name} (custom)` })),
  ];
}

// Turns a role option back into { role, customRole }.
export function fromRoleOption(value, roles) {
  const custom = roles.find((role) => role.id === value);
  return custom ? { role: custom.base, customRole: custom.id } : { role: value, customRole: null };
}

export const initials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

// "5 min ago", "3 hours ago", "2 days ago", then the date.
export function timeAgo(iso, now) {
  const minutes = Math.round((now - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} ${days === 1 ? "day" : "days"} ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// "in 4 hours", "in 6 days".
export function timeUntil(iso, now) {
  const hours = Math.round((new Date(iso).getTime() - now) / 3600000);
  if (hours < 1) return "in under an hour";
  if (hours < 24) return `in ${hours} ${hours === 1 ? "hour" : "hours"}`;
  const days = Math.round(hours / 24);
  return `in ${days} ${days === 1 ? "day" : "days"}`;
}
