

const SKIN = ["#F1C7A5", "#E0AC88", "#C68B63", "#9C6644", "#7A4A2E", "#5B3520"];
const HAIR = ["#1F1A17", "#3B2A20", "#5A3B26", "#8A5A35", "#2C2C34", "#6B6B6B"];
const BACKDROP = ["#DCE7F3", "#E6E1F2", "#DDEFE7", "#F3E7DA", "#E9E9EE"];
const BANDS = {
  IN: ["#1E3A8A", "#F59E0B"],
  NG: ["#166534", "#22C55E"],
  GH: ["#7F1D1D", "#EAB308"],
  TZ: ["#0E7490", "#16A34A"], 
  US: ["#1E3A8A", "#B91C1C"],
  JM: ["#14532D", "#EAB308"],
};

// The same text always gives the same picture, so a person looks the same on every screen.

function seedOf(text = "") {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return Math.abs(hash);
}
const pick = (list, seed, offset = 0) => list[(seed >> offset) % list.length];
const escape = (text = "") =>
  String(text).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);
const toUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// A drawn head and shoulders, centred on (cx, cy) at the given size. Not a photo of anyone.

function person(seed, cx, cy, size, { turn = 0, smile = true } = {}) {
  const skin = pick(SKIN, seed);
  const hair = pick(HAIR, seed, 3);
  const shirt = pick(["#334155", "#1D4ED8", "#0F766E", "#9D174D", "#7C2D12", "#4C1D95"], seed, 6);
  const longHair = (seed >> 9) % 2 === 0;
  const s = size / 100;
  const x = (value) => cx + (value + turn * 4) * s;
  const y = (value) => cy + value * s;
  return `
    <path d="M${cx - 46 * s} ${y(62)} Q${cx} ${y(18)} ${cx + 46 * s} ${y(62)} L${cx + 46 * s} ${y(70)} L${cx - 46 * s} ${y(70)} Z" fill="${shirt}"/>
    <rect x="${cx - 9 * s}" y="${y(12)}" width="${18 * s}" height="${16 * s}" fill="${skin}"/>
    ${longHair ? `<path d="M${x(-27)} ${y(-8)} Q${x(-30)} ${y(30)} ${x(-18)} ${y(34)} L${x(18)} ${y(34)} Q${x(30)} ${y(30)} ${x(27)} ${y(-8)} Z" fill="${hair}"/>` : ""}
    <ellipse cx="${x(0)}" cy="${y(-6)}" rx="${22 * s}" ry="${27 * s}" fill="${skin}"/>
    <path d="M${x(-23)} ${y(-10)} Q${x(-22)} ${y(-38)} ${x(0)} ${y(-36)} Q${x(22)} ${y(-38)} ${x(23)} ${y(-10)} Q${x(10)} ${y(-24)} ${x(-23)} ${y(-10)} Z" fill="${hair}"/>
    <circle cx="${x(-8)}" cy="${y(-6)}" r="${2.2 * s}" fill="#1F2937"/>
    <circle cx="${x(8)}" cy="${y(-6)}" r="${2.2 * s}" fill="#1F2937"/>
    <path d="M${x(-1)} ${y(-2)} L${x(-3)} ${y(5)} L${x(1)} ${y(5)}" stroke="#00000033" stroke-width="${1.2 * s}" fill="none"/>
    <path d="M${x(-7)} ${y(10)} Q${x(0)} ${y(smile ? 15 : 11)} ${x(7)} ${y(10)}" stroke="#7F1D1D" stroke-width="${1.6 * s}" fill="none" stroke-linecap="round"/>`;
}
function specimen(width, height) {
  return `<text x="${width / 2}" y="${height / 2}" text-anchor="middle" dominant-baseline="middle" transform="rotate(-18 ${width / 2} ${height / 2})" font-family="Arial, sans-serif" font-size="${Math.round(width / 7)}" font-weight="700" fill="#DC2626" fill-opacity="0.13" letter-spacing="6">SPECIMEN</text>`;
}

function fakeNumber(seed, length = 10) {
  const digits = String(seed).padEnd(length, "7").slice(0, length);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

/*
  The front or back of an identity document, drawn as a generic card (or a passport page).
  No real document's design is copied: just a coloured band, the portrait and the usual fields.
*/

export function documentImage({
  name = "Demo Person",
  country = "IN",
  label = "Identity card",
  side = "front",
  dob = "1990-01-01",
  passport = false,
}) {
  const seed = seedOf(name);
  const [band, accent] = BANDS[country] ?? ["#334155", "#64748B"];
  const width = 640;
  const height = 404;
  const number = fakeNumber(seed);
  const [first, ...rest] = name.split(" ");
  const surname = rest.join(" ") || first;

  if (side === "back") {
    const bars = Array.from({ length: 46 }, (_, index) => {
      const wide = (seed >> (index % 20)) & 1 ? 5 : 2;
      return `<rect x="${60 + index * 11}" y="270" width="${wide}" height="70" fill="#111827"/>`;
    }).join("");
    return toUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
      <rect width="${width}" height="${height}" rx="22" fill="#F8FAFC"/>
      <rect width="${width}" height="56" rx="22" fill="${band}"/><rect y="34" width="${width}" height="22" fill="${band}"/>
      <text x="32" y="36" font-family="Arial" font-size="20" font-weight="700" fill="#fff">${escape(label)} · back</text>
      <text x="32" y="100" font-family="Arial" font-size="15" fill="#64748B">ADDRESS</text>
      <text x="32" y="126" font-family="Arial" font-size="19" fill="#0F172A">Demo address, House ${(seed % 90) + 10}</text>
      <text x="32" y="152" font-family="Arial" font-size="19" fill="#0F172A">Sample Street, Demo City</text>
      <text x="32" y="198" font-family="Arial" font-size="15" fill="#64748B">ISSUED</text>
      <text x="32" y="222" font-family="Arial" font-size="19" fill="#0F172A">2021-03-${String((seed % 27) + 1).padStart(2, "0")}</text>
      ${bars}
      ${specimen(width, height)}
    </svg>`);
  }

  // Passports keep the bottom strip for the machine-readable lines, so their fields sit closer together.
  const rows = passport ? [104, 158, 212, 266] : [110, 174, 238, 302];
  const photoHeight = passport ? 214 : 270;
  const field = (name, value, x, y, bold = false, mono = false) =>
    `<text x="${x}" y="${y}" font-family="Arial" font-size="15" fill="#64748B">${name}</text>
     <text x="${x}" y="${y + 30}" font-family="${mono ? "Courier New, monospace" : "Arial"}" font-size="${bold ? 26 : 22}" font-weight="${bold ? 700 : 400}" fill="#0F172A">${escape(value)}</text>`;
  const mrz = passport
    ? `<rect x="0" y="318" width="${width}" height="86" fill="#F1F5F9"/>
       <text x="28" y="352" font-family="Courier New, monospace" font-size="21" fill="#0F172A" letter-spacing="2">P&lt;${country}${escape(surname.toUpperCase())}&lt;&lt;${escape(first.toUpperCase())}&lt;&lt;&lt;&lt;&lt;&lt;&lt;</text>
       <text x="28" y="384" font-family="Courier New, monospace" font-size="21" fill="#0F172A" letter-spacing="2">${String(seed).slice(0, 9)}&lt;${country}${dob.replaceAll("-", "").slice(2)}&lt;&lt;DEMO&lt;&lt;&lt;&lt;</text>`
    : "";
  return toUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" rx="22" fill="#F8FAFC"/>
    <rect width="${width}" height="64" rx="22" fill="${band}"/><rect y="40" width="${width}" height="24" fill="${band}"/>
    <rect y="64" width="${width}" height="6" fill="${accent}"/>
    <text x="32" y="42" font-family="Arial" font-size="22" font-weight="700" fill="#fff">${escape(label)}</text>
    <text x="${width - 32}" y="42" text-anchor="end" font-family="Arial" font-size="18" font-weight="700" fill="#ffffffcc">${country} · DEMO</text>
    <rect x="32" y="92" width="176" height="${photoHeight}" rx="10" fill="${pick(BACKDROP, seed)}"/>
    <svg x="32" y="92" width="176" height="${photoHeight}" viewBox="0 0 176 ${photoHeight}">${person(seed, 88, photoHeight * 0.56, photoHeight * 0.78, { smile: false })}</svg>
    ${field("SURNAME", surname.toUpperCase(), 236, rows[0], true)}
    ${field("GIVEN NAME", first.toUpperCase(), 236, rows[1], true)}
    ${field("DATE OF BIRTH", dob, 236, rows[2])}
    ${field("EXPIRES", "2031-12-31", 440, rows[2])}
    ${field("DOCUMENT NO.", number, 236, rows[3], true, true)}
    ${mrz}
    ${specimen(width, height)}
  </svg>`);
}

// A live selfie, a liveness frame with the face guide, or the portrait cut from the document.
export function faceImage({ name = "Demo Person", kind = "selfie" }) {
  const seed = seedOf(name);
  const width = 600;
  const height = 400;
  const room = kind === "document" ? pick(BACKDROP, seed) : pick(["#E7E5E4", "#E2E8F0", "#ECE7DF", "#E4E9E2"], seed, 4);
  const guide =
    kind === "liveness"
      ? `<ellipse cx="300" cy="190" rx="118" ry="150" fill="none" stroke="#22C55E" stroke-width="5" stroke-dasharray="14 10"/>
         <rect x="210" y="356" width="180" height="30" rx="15" fill="#0F172Acc"/>
         <text x="300" y="377" text-anchor="middle" font-family="Arial" font-size="16" fill="#fff">Turn your head left</text>`
      : "";
  const lamp = kind === "document" ? "" : `<circle cx="520" cy="70" r="90" fill="#ffffff" fill-opacity="0.35"/>`;
  return toUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="${room}"/>
    ${lamp}
    <rect x="0" y="300" width="${width}" height="100" fill="#00000010"/>
    ${person(seed, 300, 215, 270, { turn: kind === "liveness" ? -1.5 : 0, smile: kind !== "document" })}
    ${guide}
    ${specimen(width, height)}
  </svg>`);
}

// A page of a business document, such as a certificate of incorporation or a register of owners.
export function paperImage({ title = "Business document", business = "Demo Business Ltd", lines = 7 }) {
  const seed = seedOf(title + business);
  const width = 480;
  const height = 640;
  const bars = Array.from({ length: lines }, (_, index) => {
    const length = 300 - ((seed >> index) % 5) * 34;
    return `<rect x="60" y="${300 + index * 30}" width="${length}" height="10" rx="5" fill="#CBD5E1"/>`;
  }).join("");
  return toUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="#FFFDF8"/>
    <rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="#CBD5E1" stroke-width="3"/>
    <circle cx="${width / 2}" cy="104" r="34" fill="none" stroke="#94A3B8" stroke-width="4"/>
    <text x="${width / 2}" y="112" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#64748B">✦</text>
    <text x="${width / 2}" y="186" text-anchor="middle" font-family="Georgia, serif" font-size="25" font-weight="700" fill="#0F172A">${escape(title)}</text>
    <text x="${width / 2}" y="226" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#334155">${escape(business)}</text>
    <text x="${width / 2}" y="256" text-anchor="middle" font-family="Arial" font-size="13" fill="#64748B">Reference DEMO-${(seed % 900000) + 100000}</text>
    ${bars}
    <path d="M70 560 C95 530 110 590 135 552 S175 540 190 560" stroke="#1E3A8A" stroke-width="3" fill="none"/>
    <line x1="60" y1="574" x2="210" y2="574" stroke="#94A3B8" stroke-width="2"/>
    <circle cx="370" cy="555" r="44" fill="none" stroke="#B91C1C" stroke-width="4" stroke-opacity="0.6"/>
    <text x="370" y="560" text-anchor="middle" font-family="Arial" font-size="13" font-weight="700" fill="#B91C1C" fill-opacity="0.7">DEMO SEAL</text>
    ${specimen(width, height)}
  </svg>`);
}

// A screenshot someone attached to a support ticket: a window with a title and a few lines.
export function screenshotImage({ title = "Screenshot" }) {
  const seed = seedOf(title);
  const width = 640;
  const height = 400;
  const rows = Array.from({ length: 5 }, (_, index) => {
    const length = 420 - ((seed >> index) % 4) * 70;
    const danger = index === 2 ? "#FCA5A5" : "#E2E8F0";
    return `<rect x="48" y="${150 + index * 42}" width="${length}" height="18" rx="9" fill="${danger}"/>`;
  }).join("");
  return toUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="#F1F5F9"/>
    <rect x="16" y="16" width="${width - 32}" height="${height - 32}" rx="14" fill="#fff" stroke="#E2E8F0" stroke-width="2"/>
    <rect x="16" y="16" width="${width - 32}" height="44" rx="14" fill="#F8FAFC"/>
    <circle cx="44" cy="38" r="6" fill="#F87171"/><circle cx="64" cy="38" r="6" fill="#FBBF24"/><circle cx="84" cy="38" r="6" fill="#34D399"/>
    <rect x="120" y="28" width="380" height="20" rx="10" fill="#E2E8F0"/>
    <text x="48" y="112" font-family="Arial" font-size="22" font-weight="700" fill="#0F172A">${escape(title)}</text>
    ${rows}
  </svg>`);
}
