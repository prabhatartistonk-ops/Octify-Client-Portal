import { useMemo } from "react";
import { useVerificationsStore } from "../stores/useVerificationsStore";
import { mergeRecords } from "../utils/records";

export function useRecords() {
  const created = useVerificationsStore((state) => state.created);
  const changes = useVerificationsStore((state) => state.changes);
  return useMemo(() => mergeRecords(created, changes), [created, changes]);
}
