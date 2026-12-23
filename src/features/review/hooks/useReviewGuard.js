import { useState } from "react";
import { useVerificationsStore } from "../../verifications/stores/useVerificationsStore";

/*
  Refuses a review save when someone changed the record after this screen opened it (PR-209).
  `guarded(action)` runs the action only if the record is still the version seen; otherwise it reports who
  changed it. `reload()` accepts the latest version so the reviewer can decide again.
*/
export function useReviewGuard(record) {
  const [seenVersion, setSeenVersion] = useState(record?.updatedAt ?? null);
  const [conflict, setConflict] = useState(null);
  const latestVersion = () => useVerificationsStore.getState().changes[record.id]?.updatedAt ?? null;

  function guarded(action) {
    if ((record.updatedAt ?? null) !== seenVersion) {
      setConflict(record.notes?.at(-1)?.author ?? record.reviewLog?.at(-1)?.reviewer ?? "Another reviewer");
      return false;
    }
    action();
    setSeenVersion(latestVersion());
    return true;
  }

  return {
    conflict,
    guarded,
    markSeen: () => setSeenVersion(latestVersion()),
    reload: () => {
      setSeenVersion(record.updatedAt ?? null);
      setConflict(null);
    },
  };
}
