import { FINAL_STATUSES } from "../data/verificationsConfig";

// Splits the selection into records the action can apply to and records it must skip, with the reason.
export function splitEligible(records, check) {
  const eligible = [];
  const skipped = [];
  records.forEach((record) => {
    const reason = check(record);
    if (reason) skipped.push({ record, reason });
    else eligible.push(record);
  });
  return { eligible, skipped };
}

export const assignCheck = (record) => (record.status === "review" ? null : "Only Manual Review cases can be assigned");

// Records are kept for the retention period; only finished sessions can be put forward for deletion (PR-279 to PR-286).
export const deleteCheck = (record) =>
  record.deletion
    ? "Deletion already requested"
    : FINAL_STATUSES.includes(record.status)
      ? null
      : "Session isn't finished yet";
