import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_USER } from "../../../lib/demoData";
import { DEMO_FULL_WORKFLOWS, DEMO_TEST_RUNS } from "../data/workflowsDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

const now = () => new Date().toISOString();
const newId = () => `wf_${Math.random().toString(36).slice(2, 8)}`;

/*
  Workflow changes made in this browser during the UI phase. Demo workflows stay as they are; a changed
  workflow is saved whole in `changed` and replaces the demo one. New and duplicated ones go in `created`.
*/
export const useWorkflowsStore = create(
  persist(
    (set, get) => {
      const find = (id) =>
        get().created.find((item) => item.id === id) ??
        get().changed[id] ??
        DEMO_FULL_WORKFLOWS.find((item) => item.id === id);
      const save = (workflow) =>
        set((state) =>
          state.created.some((item) => item.id === workflow.id)
            ? { created: state.created.map((item) => (item.id === workflow.id ? workflow : item)) }
            : { changed: { ...state.changed, [workflow.id]: workflow } },
        );
      const touch = (workflow, changes) => ({ ...workflow, ...changes, updatedAt: now(), updatedBy: DEMO_USER.id });

      return {
        created: [],
        changed: {},
        testRuns: {},

        createWorkflow: (workflow) => set((state) => ({ created: [workflow, ...state.created] })),

        // Never-published workflows change in place; a published one gets a draft of the next version (PR-058).
        saveConfig: (id, config) => {
          const workflow = find(id);
          if (workflow.status === "Draft" && !workflow.versions.length) save(touch(workflow, { config }));
          else
            save(
              touch(workflow, {
                draft: { fromVersion: workflow.version, config, updatedAt: now(), updatedBy: DEMO_USER.id },
              }),
            );
        },
        saveDetails: (id, details) => save(touch(find(id), details)),
        discardDraft: (id) => save(touch(find(id), { draft: null })),

        publish: (id, note) => {
          const workflow = find(id);
          const version = workflow.version + 1;
          const config = workflow.draft?.config ?? workflow.config;
          save(
            touch(workflow, {
              status: "Published",
              version,
              config,
              draft: null,
              versions: [
                ...workflow.versions,
                { version, publishedAt: now(), publishedBy: DEMO_USER.id, config, note },
              ],
            }),
          );
        },

        setStatus: (id, status) => save(touch(find(id), { status })),

        // A copy gets its own ID and an empty version history (PR-060).
        duplicate: (id, name) => {
          const source = find(id);
          const copy = {
            ...source,
            id: newId(),
            name,
            status: "Draft",
            version: 0,
            config: source.draft?.config ?? source.config,
            draft: null,
            versions: [],
            duplicatedFrom: source.id,
            createdAt: now(),
            updatedAt: now(),
            updatedBy: DEMO_USER.id,
          };
          set((state) => ({ created: [copy, ...state.created] }));
          return copy.id;
        },

        addTestRun: (id, run) =>
          set((state) => ({
            testRuns: {
              ...state.testRuns,
              [id]: [run, ...(state.testRuns[id] ?? DEMO_TEST_RUNS[id] ?? [])].slice(0, 10),
            },
          })),

        resetDemo: () => set({ created: [], changed: {}, testRuns: {} }),
      };
    },
    { name: "octify-workflows", version: 1 },
  ),
);

export function useWorkflows() {
  const created = useWorkflowsStore((state) => state.created);
  const changed = useWorkflowsStore((state) => state.changed);
  return useMemo(
    () => [...created, ...DEMO_FULL_WORKFLOWS.map((item) => changed[item.id] ?? item)],
    [created, changed],
  );
}

// Workflows that can start sessions, with their status so others show as unavailable (PR-059). Steps are listed
// as sessions list them: consent is implied and OCR is part of the document check.
export function useStartableWorkflows(type = "kyc") {
  const workflows = useWorkflows();
  return useMemo(
    () =>
      workflows
        .filter((item) => item.type === type)
        .map((item) => ({
          id: item.id,
          name: item.name,
          version: item.version,
          status: item.status,
          workspaceId: item.workspaceId,
          steps: item.config.steps.map((entry) => entry.key).filter((key) => key !== "consent" && key !== "ocr"),
        })),
    [workflows, type],
  );
}

// Name of any workflow, including ones made or renamed in this browser. For labels outside React state.
export function workflowName(id) {
  const { created, changed } = useWorkflowsStore.getState();
  return (created.find((item) => item.id === id) ?? changed[id] ?? DEMO_FULL_WORKFLOWS.find((item) => item.id === id))
    ?.name;
}

// Test runs of one workflow: this browser's, or the demo history until the first new run.
export const useTestRuns = (id) => useWorkflowsStore((state) => state.testRuns[id] ?? DEMO_TEST_RUNS[id]) ?? [];

syncAcrossTabs(useWorkflowsStore);
