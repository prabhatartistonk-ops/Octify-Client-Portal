import { useState } from "react";
import { BarChart3, PencilLine, RefreshCw, ShieldOff } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useDevContext } from "../hooks/useDevContext";
import { keyStatus } from "../utils/dev";
import { KeyFormModal, RevokeKeyModal, RotateKeyModal, SecretModal } from "./KeyModals";

// Key dialogs shared by the key list and the key page: create, edit, rotate, revoke and the one-time secret.
export function useKeyDialogs() {
  const [dialog, setDialog] = useState(null);
  const { environment, workspace } = useDevContext();
  const close = () => setDialog(null);
  const modals = (
    <AnimatePresence>
      {dialog?.type === "form" && (
        <KeyFormModal
          keyItem={dialog.key}
          environment={environment}
          workspace={workspace}
          onClose={close}
          onCreated={(secret) => setDialog({ type: "secret", secret, title: "Your new API key" })}
        />
      )}
      {dialog?.type === "rotate" && (
        <RotateKeyModal
          keyItem={dialog.key}
          onClose={close}
          onRotated={(secret) => setDialog({ type: "secret", secret, title: `New secret for ${dialog.key.name}` })}
        />
      )}
      {dialog?.type === "revoke" && <RevokeKeyModal keyItem={dialog.key} onClose={close} />}
      {dialog?.type === "secret" && (
        <SecretModal
          title={dialog.title}
          secret={dialog.secret}
          text="Keep it on your server only. Never put it in browser or mobile app code; those use a session credential instead."
          onClose={close}
        />
      )}
    </AnimatePresence>
  );
  return { open: setDialog, modals };
}

export function keyActions(key, open, navigate, canManage) {
  const usable = ["Active", "Expiring soon"].includes(keyStatus(key));
  return [
    { label: "View usage", icon: BarChart3, onSelect: () => navigate(`/developers/keys/${key.id}`) },
    {
      label: "Edit settings",
      icon: PencilLine,
      onSelect: () => open({ type: "form", key }),
      hidden: !canManage || !usable,
    },
    { label: "Rotate", icon: RefreshCw, onSelect: () => open({ type: "rotate", key }), hidden: !canManage || !usable },
    {
      label: "Revoke",
      icon: ShieldOff,
      danger: true,
      onSelect: () => open({ type: "revoke", key }),
      hidden: !canManage || key.revokedAt,
    },
  ];
}
