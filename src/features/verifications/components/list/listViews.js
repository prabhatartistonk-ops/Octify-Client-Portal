import { CircleCheck, Clock, History, List, ListChecks, X } from "lucide-react";

export const VIEWS = [
  { id: "review", label: "Needs review", icon: ListChecks, statuses: ["review"] },
  { id: "all", label: "All", icon: List },
  {
    id: "progress",
    label: "In progress",
    icon: Clock,
    statuses: ["pending", "inProgress", "processing", "resubmission"],
  },
  { id: "approved", label: "Approved", icon: CircleCheck, statuses: ["approved"] },
  { id: "rejected", label: "Rejected", icon: X, statuses: ["rejected"] },
  { id: "closed", label: "Abandoned and expired", icon: History, statuses: ["abandoned", "expired", "cancelled"] },
];

export const ALL = { value: "all", label: "All", triggerLabel: "All" };
export const withAll = (options, label) => [{ ...ALL, label }, ...options];
export const DEFAULT_FILTERS = {
  query: "",
  range: "all",
  status: "all",
  risk: "all",
  country: "all",
  documentType: "all",
  workflow: "all",
  reviewer: "all",
};
