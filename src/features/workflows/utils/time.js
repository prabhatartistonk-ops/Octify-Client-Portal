// Call times are stored once (UTC) and shown in the viewer's time zone, or the customer's when given.
export const slotTime = (iso, timeZone) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso));
