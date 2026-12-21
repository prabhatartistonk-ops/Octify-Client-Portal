const CELLS = 21;

function isFinder(x, y) {
  return [
    [0, 0],
    [CELLS - 7, 0],
    [0, CELLS - 7],
  ].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
}

function finderCell(x, y) {
  const fx = x >= CELLS - 7 ? CELLS - 7 : 0;
  const fy = y >= CELLS - 7 ? CELLS - 7 : 0;
  return Math.max(Math.abs(x - fx - 3), Math.abs(y - fy - 3)) !== 2;
}

// Same text always gives the same pattern.
function cellsFor(value) {
  let seed = [...value].reduce((sum, char) => (sum * 33 + char.charCodeAt(0)) >>> 0, 5);
  const cells = [];
  for (let y = 0; y < CELLS; y += 1) {
    for (let x = 0; x < CELLS; x += 1) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      if (isFinder(x, y) ? finderCell(x, y) : seed / 4294967296 < 0.48) cells.push([x, y]);
    }
  }
  return cells;
}

// Placeholder QR pattern drawn from the link text, until the real QR library is added.
export function QrCode({ value, size = 132 }) {
  return (
    <svg
      viewBox={`-1 -1 ${CELLS + 2} ${CELLS + 2}`}
      width={size}
      height={size}
      className="shrink-0 rounded-lg bg-white fill-black"
      role="img"
      aria-label="QR code to continue on a phone"
    >
      {cellsFor(value).map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
      ))}
    </svg>
  );
}
