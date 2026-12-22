import { useState } from "react";
import { CirclePause, CirclePlay, Eye, FlaskConical, PencilLine, RefreshCw, Trash2 } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useDevContext } from "../hooks/useDevContext";
import { useDevStore } from "../stores/useDevStore";
import { SecretModal } from "./KeyModals";
import { DeleteEndpointModal, EndpointFormModal, RotateSigningSecretModal, TestEventModal } from "./WebhookModals";

// Endpoint dialogs shared by the endpoint list and the endpoint page.
export function useEndpointDialogs({ onDeleted } = {}) {
  const [dialog, setDialog] = useState(null);
  const { environment, workspace } = useDevContext();
  const close = () => setDialog(null);
  const modals = (
    <AnimatePresence>
      {dialog?.type === "form" && (
        <EndpointFormModal
          endpoint={dialog.endpoint}
          environment={environment}
          workspace={workspace}
          onClose={close}
          onCreated={(secret) => setDialog({ type: "secret", secret, title: "Signing secret for your endpoint" })}
        />
      )}
      {dialog?.type === "test" && <TestEventModal endpoint={dialog.endpoint} onClose={close} />}
      {dialog?.type === "rotate" && (
        <RotateSigningSecretModal
          endpoint={dialog.endpoint}
          onClose={close}
          onRotated={(secret) =>
            setDialog({ type: "secret", secret, title: `New signing secret for ${dialog.endpoint.name}` })
          }
        />
      )}
      {dialog?.type === "delete" && (
        <DeleteEndpointModal
          endpoint={dialog.endpoint}
          onClose={close}
          onDeleted={() => {
            close();
            onDeleted?.();
          }}
        />
      )}
      {dialog?.type === "secret" && (
        <SecretModal
          title={dialog.title}
          secret={dialog.secret}
          text="Use it to check the Octify-Signature header on every event. It can't be shown again; rotate it if it's lost."
          onClose={close}
        />
      )}
    </AnimatePresence>
  );
  return { open: setDialog, modals };
}

export function useEndpointActions(open, navigate, canManage) {
  const saveEndpoint = useDevStore((state) => state.saveEndpoint);
  return (endpoint) => [
    { label: "View", icon: Eye, onSelect: () => navigate(`/developers/webhooks/${endpoint.id}`) },
    { label: "Edit", icon: PencilLine, onSelect: () => open({ type: "form", endpoint }), hidden: !canManage },
    {
      label: "Send test event",
      icon: FlaskConical,
      onSelect: () => open({ type: "test", endpoint }),
      hidden: !canManage,
    },
    {
      label: "Rotate signing secret",
      icon: RefreshCw,
      onSelect: () => open({ type: "rotate", endpoint }),
      hidden: !canManage,
    },
    endpoint.status === "Active"
      ? {
          label: "Turn off",
          icon: CirclePause,
          onSelect: () => saveEndpoint({ ...endpoint, status: "Disabled" }),
          hidden: !canManage,
        }
      : {
          label: "Turn on",
          icon: CirclePlay,
          onSelect: () => saveEndpoint({ ...endpoint, status: "Active" }),
          hidden: !canManage,
        },
    {
      label: "Delete",
      icon: Trash2,
      danger: true,
      onSelect: () => open({ type: "delete", endpoint }),
      hidden: !canManage,
    },
  ];
}
