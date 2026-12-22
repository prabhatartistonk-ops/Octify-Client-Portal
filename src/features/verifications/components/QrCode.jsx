import { useMemo } from "react";
import qrcode from "qrcode-generator";

/*
  Scannable QR code for a verification link, so a customer can move from a computer to a phone (PR-066).
  Drawn as one SVG path; the quiet zone is kept so phone cameras read it.
*/
export function QrCode({ value, size = 148, label = "QR code to continue on a phone" }) {
  const { count, path } = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(value);
    qr.make();
    const modules = qr.getModuleCount();
    let d = "";
    for (let row = 0; row < modules; row += 1)
      for (let col = 0; col < modules; col += 1) if (qr.isDark(row, col)) d += `M${col} ${row}h1v1h-1z`;
    return { count: modules, path: d };
  }, [value]);
  return (
    <svg
      viewBox={`-4 -4 ${count + 8} ${count + 8}`}
      width={size}
      height={size}
      className="shrink-0 rounded-lg bg-white"
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <path d={path} fill="#000" />
    </svg>
  );
}
