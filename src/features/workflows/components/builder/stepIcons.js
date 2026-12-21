import {
  Building2,
  CalendarClock,
  FileSearch,
  Fingerprint,
  Home,
  IdCard,
  Landmark,
  ListChecks,
  Mail,
  MonitorSmartphone,
  ScanFace,
  ShieldCheck,
  Smartphone,
  Video,
} from "lucide-react";

// One icon per step, used in the library, the step list and the preview.
export const STEP_ICONS = {
  consent: ShieldCheck,
  document: IdCard,
  ocr: FileSearch,
  liveness: Fingerprint,
  face: ScanFace,
  email: Mail,
  phone: Smartphone,
  device: MonitorSmartphone,
  questionnaire: ListChecks,
  age: CalendarClock,
  address: Home,
  government: Landmark,
  kyb: Building2,
  video: Video,
};
