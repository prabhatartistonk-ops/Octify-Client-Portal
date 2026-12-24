 
export const DEFAULT_ACCENT = "octify";

export const ACCENTS = [
  { id: "octify", label: "Octify blue", hex: "#3b6fd8" },
  { id: "indigo", label: "Indigo", hex: "#4f46e5" },
  { id: "violet", label: "Violet", hex: "#7c3aed" },
  { id: "fuchsia", label: "Fuchsia", hex: "#c026d3" },
  { id: "pink", label: "Pink", hex: "#db2777" },
  { id: "sky", label: "Sky", hex: "#0284c7" },
  { id: "cyan", label: "Cyan", hex: "#0891b2" },
  { id: "teal", label: "Teal", hex: "#0d9488" },
  { id: "emerald", label: "Emerald", hex: "#059669" },
  { id: "slate", label: "Slate", hex: "#475569" },
];

const LIGHT_SURFACES = ["#ffffff", "#f4f4f5", "#fafafa"];
const DARK_SURFACES = ["#161618", "#1e1e21", "#111113"];
const DARK_TEXT = "#111113";

const isHex = (value) => /^#[0-9a-f]{6}$/i.test(value ?? "");

export function normaliseHex(value) {
  const text = String(value ?? "")
    .trim()
    .toLowerCase();
  const hex = text.startsWith("#") ? text : `#${text}`;
  if (/^#[0-9a-f]{3}$/.test(hex)) return `#${[...hex.slice(1)].map((c) => c + c).join("")}`;
  return isHex(hex) ? hex : null;
}

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
const mix = (a, b, amount) => toHex(toRgb(a).map((v, i) => v + (toRgb(b)[i] - v) * amount));

function luminance(hex) {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
 
function readable(hex, surfaces, toward, ratio = 4.5) {
  for (let step = 0; step <= 20; step += 1) {
    const shade = mix(hex, toward, step * 0.05);
    if (surfaces.every((surface) => contrast(shade, surface) >= ratio)) return shade;
  }
  return toward;
}

const onColour = (fill) => (contrast("#ffffff", fill) >= 4.5 ? "#ffffff" : DARK_TEXT);
const alpha = (hex, value) => `rgb(${toRgb(hex).join(" ")} / ${value})`;

export function accentTokens(hex) {
  const darkBrand = readable(hex, [DARK_SURFACES[0]], "#ffffff", 3);
  return {
    light: {
      "--brand": hex,
      "--brand-hover": mix(hex, "#000000", 0.1),
      "--brand-soft": mix(hex, "#ffffff", 0.9),
      "--brand-fg": readable(hex, LIGHT_SURFACES, "#000000"),
      "--on-brand": onColour(hex),
      "--glow-1": alpha(hex, 0.07),
      "--glow-2": alpha(hex, 0.04),
    },
    dark: {
      "--brand": darkBrand,
      "--brand-hover": mix(darkBrand, "#ffffff", 0.1),
      "--brand-soft": mix(hex, DARK_SURFACES[0], 0.82),
      "--brand-fg": readable(hex, DARK_SURFACES, "#ffffff"),
      "--on-brand": onColour(darkBrand),
      "--glow-1": alpha(darkBrand, 0.14),
      "--glow-2": alpha(darkBrand, 0.06),
    },
  };
}

export function accentHex(accent, customColor) {
  if (accent === "custom") return normaliseHex(customColor);
  return ACCENTS.find((item) => item.id === accent)?.hex ?? null;
}

const STYLE_ID = "octify-accent";
const block = (selector, tokens) =>
  `${selector}{${Object.entries(tokens)
    .map(([name, value]) => `${name}:${value}`)
    .join(";")}}`;

// The selectors outrank :root and [data-theme="dark"] in tokens.css, so the order of style tags doesn't matter.
export function applyAccent(accent, customColor) {
  if (typeof document === "undefined") return;
  document.getElementById(STYLE_ID)?.remove();
  const hex = accentHex(accent, customColor);
  if (!hex || accent === DEFAULT_ACCENT) return;
  const tokens = accentTokens(hex);
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = block("html:root", tokens.light) + block('html:root[data-theme="dark"]', tokens.dark);
  document.head.appendChild(style);
}
