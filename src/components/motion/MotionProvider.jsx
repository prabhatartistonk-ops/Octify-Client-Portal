import { LazyMotion, MotionConfig } from "motion/react";

const loadFeatures = () => import("./motionFeatures").then((module) => module.default);

/*
  Wraps the app once. reducedMotion="user" follows the system "reduce motion" setting: movement is
  switched off and only quick fades remain.
*/
export function MotionProvider({ children }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
