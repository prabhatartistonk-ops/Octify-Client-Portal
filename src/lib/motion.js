/*
  One place for every animation value in Octify. Components import presets from here instead of writing
  their own numbers, so the whole portal moves the same way.

  Things that open (modal, menu, drawer, tab marker) move on springs: they speed up, then settle softly
  instead of stopping dead. Closing is a short fade so it never holds the user up.
  Only opacity and transform are animated (cheap for the browser), except the collapse, which needs height.
*/

export const SPRING = {
  // Modals, drawers, side panels: soft and calm.
  soft: { type: "spring", stiffness: 260, damping: 26, mass: 0.9 },
  // Menus and tab markers: quick but still smooth.
  snappy: { type: "spring", stiffness: 420, damping: 32 },
};

const DURATION = {
  exit: 0.16,
  fade: 0.24,
  tab: 0.28,
  collapse: 0.34,
};

// Fast start, long gentle finish (ease-out-quint), for things that only fade or slide.
const EASE = {
  out: [0.22, 1, 0.36, 1],
  in: [0.4, 0, 1, 1],
};

const leave = { duration: DURATION.exit, ease: EASE.in };

export const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: DURATION.fade, ease: EASE.out } },
  exit: { opacity: 0, transition: leave },
};

export const modalPanel = {
  initial: { opacity: 0, y: 18, scale: 0.95 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { ...SPRING.soft, opacity: { duration: 0.2 } } },
  exit: { opacity: 0, y: 8, scale: 0.97, transition: leave },
};

// Menus grow out of the trigger: down when below it, up when there's no room below.
export const dropdown = (up = false) => ({
  initial: { opacity: 0, y: up ? 8 : -8, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { ...SPRING.snappy, opacity: { duration: 0.16 } } },
  exit: { opacity: 0, y: up ? 4 : -4, scale: 0.98, transition: { duration: 0.12, ease: EASE.in } },
  style: { transformOrigin: up ? "bottom center" : "top center" },
});

// Sub-menus that open beside the narrow menu.
export const flyout = {
  initial: { opacity: 0, x: -6, scale: 0.98 },
  animate: { opacity: 1, x: 0, scale: 1, transition: { ...SPRING.snappy, opacity: { duration: 0.14 } } },
  exit: { opacity: 0, x: -4, transition: { duration: 0.12, ease: EASE.in } },
  style: { transformOrigin: "left top" },
};

export const drawerLeft = {
  initial: { x: "-100%" },
  animate: { x: 0, transition: { type: "spring", stiffness: 320, damping: 34 } },
  exit: { x: "-100%", transition: { duration: 0.22, ease: EASE.in } },
};

export const drawerRight = {
  initial: { x: "100%" },
  animate: { x: 0, transition: { type: "spring", stiffness: 320, damping: 34 } },
  exit: { x: "100%", transition: { duration: 0.22, ease: EASE.in } },
};

export const panelRight = {
  initial: { opacity: 0, x: 28 },
  animate: { opacity: 1, x: 0, transition: { ...SPRING.soft, opacity: { duration: 0.2 } } },
  exit: { opacity: 0, x: 16, transition: leave },
};

export const collapse = {
  initial: { height: 0, opacity: 0 },
  animate: {
    height: "auto",
    opacity: 1,
    transition: { height: { duration: DURATION.collapse, ease: EASE.out }, opacity: { duration: 0.24, delay: 0.06 } },
  },
  exit: {
    height: 0,
    opacity: 0,
    transition: { height: { duration: 0.24, ease: EASE.in }, opacity: { duration: 0.12 } },
  },
};

export const tabContent = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: { duration: DURATION.tab, ease: EASE.out } },
};

// The marker under the active tab glides to the next tab.
export const tabIndicator = { type: "spring", stiffness: 480, damping: 38 };
