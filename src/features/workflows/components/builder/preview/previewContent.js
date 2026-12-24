import { Camera, CameraOff, CircleCheck, Clock, Globe, Info, RotateCcw, Send, WifiOff, XCircle } from "lucide-react";

// What the customer is told on each step.
export const INSTRUCTIONS = {
  consent: "Read how your data is used, then agree to continue.",
  document: "Place your document on a flat surface in good light. The photo is taken automatically.",
  ocr: "We read the details from your document.",
  liveness: "Look at the camera and follow the instructions on screen.",
  face: "We compare your face with the photo on your document.",
  email: "Enter the code we sent to your email.",
  phone: "Enter the code we sent to your phone.",
  device: "Nothing to do. We check your device and connection in the background.",
  questionnaire: "Answer a few questions.",
  age: "We estimate your age from your selfie.",
  address: "Add a recent bill or bank statement that shows your name and address.",
  government: "We confirm your details with an official source, with your permission.",
  kyb: "Add your company details, documents, owners and the people who can sign for it.",
  video: "Pick a time for a short video call.",
};

// Rough minutes per step for the welcome screen estimate (PR-071, "where validated"). PROPOSAL.
export const MINUTES = {
  document: 2,
  liveness: 1,
  face: 0.5,
  email: 1,
  phone: 1,
  questionnaire: 2,
  address: 2,
  kyb: 8,
  video: 2,
};
export const CAPTURE_STEPS = ["document", "liveness", "face", "age", "address"];

export const END_ICONS = {
  submitted: Send,
  processing: Clock,
  completed: CircleCheck,
  additional: RotateCcw,
  unsuccessful: XCircle,
};
export const END_TONES = {
  submitted: "text-brand-fg",
  processing: "text-amber-500",
  completed: "text-emerald-600",
  additional: "text-brand-fg",
  unsuccessful: "text-red-500",
};

// What customers see when something goes wrong (PR-418 to PR-425).
export const SITUATIONS = [
  { value: "none", label: "Normal" },
  { value: "camera", label: "Camera permission denied" },
  { value: "noCamera", label: "No camera found" },
  { value: "unsupported", label: "Browser not supported" },
  { value: "interrupted", label: "Camera interrupted" },
  { value: "captureFailed", label: "Photo couldn't be taken" },
  { value: "retry", label: "Photo not usable" },
  { value: "offline", label: "Weak connection" },
  { value: "expired", label: "Session expired" },
  { value: "unavailable", label: "A check is unavailable" },
  { value: "storage", label: "Files still saving" },
];

// What the customer is told in each situation (PR-075, PR-077, PR-078). Wording never reveals fraud checks.
export const SITUATION_CONTENT = {
  camera: {
    icon: CameraOff,
    title: "We can't use your camera",
    text: "Allow camera access in your browser settings, then try again. You can also continue on another device with the same link.",
    action: "Try again",
  },
  offline: {
    icon: WifiOff,
    title: "Your connection is weak",
    text: "We've saved your progress. We'll keep trying to send your photos, and nothing is sent twice.",
    action: "Retry now",
  },
  retry: {
    icon: Info,
    title: "Let's try that again",
    text: "We couldn't use that photo. Move somewhere brighter and keep the whole document in the frame.",
    action: "Retake",
  },
  noCamera: {
    icon: CameraOff,
    title: "We can't find a camera",
    text: "Connect a camera, or open the same link on your phone. Your progress is saved.",
    action: "Continue on phone",
  },
  unsupported: {
    icon: Globe,
    title: "This browser can't take photos",
    text: "Open the link in a recent version of Chrome, Safari, Edge or Firefox.",
    action: "Copy link",
  },
  interrupted: {
    icon: CameraOff,
    title: "The camera stopped",
    text: "Another app may have used the camera, or the screen locked. Your earlier steps are saved.",
    action: "Start camera again",
  },
  captureFailed: {
    icon: Camera,
    title: "The photo wasn't taken",
    text: "Hold your phone steady and try again. Nothing was sent.",
    action: "Try again",
  },
  expired: {
    icon: Clock,
    title: "This link has expired",
    text: "For your security, links stop working after a while. Nothing you shared was used. Ask for a new link to start again.",
    action: "Ask for a new link",
  },
  unavailable: {
    icon: Info,
    title: "One check isn't available right now",
    text: "Your details are saved and the check runs as soon as it's back. You don't need to do anything.",
    action: "Continue",
  },
  storage: {
    icon: Clock,
    title: "Still saving your files",
    text: "Please keep this page open. We'll only say you're done once everything is safely saved.",
    action: "Keep waiting",
  },
};
