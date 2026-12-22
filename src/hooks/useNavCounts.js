import { useStorageStore } from "../features/storage/stores/useStorageStore";
import { useSupportStore } from "../features/support/stores/useSupportStore";
import { useTeamStore } from "../features/team/stores/useTeamStore";

// Numbers shown next to menu items: changes waiting for a second person, and tickets waiting for a reply.
export function useNavCounts() {
  const approvals = useTeamStore((state) => state.approvals.filter((item) => item.status === "Waiting").length);
  const storage = useStorageStore((state) => state.pending.filter((item) => item.status === "Waiting").length);
  const tickets = useSupportStore(
    (state) => state.tickets.filter((ticket) => ticket.status === "Waiting for Customer").length,
  );
  return { approvals: approvals + storage, tickets };
}
