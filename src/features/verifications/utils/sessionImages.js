import { documentImage, faceImage } from "../../../lib/demoImages";
import { DOCUMENT_TYPES } from "../data/verificationsConfig";

// Demo pictures for one session: document sides, the live selfie, a liveness frame and the document photo.
export function sessionImages(record, customer) {
  const name = record.customerName && record.customerName !== "—" ? record.customerName : record.id;
  const doc = DOCUMENT_TYPES[record.documentType];
  const card = {
    name,
    country: record.country,
    label: doc?.label ?? "Identity document",
    dob: customer?.dateOfBirth ?? "1990-01-01",
    passport: record.documentType === "passport",
  };
  return {
    front: documentImage(card),
    back: doc?.sides === 2 ? documentImage({ ...card, side: "back" }) : null,
    selfie: faceImage({ name, kind: "selfie" }),
    liveness: faceImage({ name, kind: "liveness" }),
    documentPhoto: faceImage({ name, kind: "document" }),
  };
}
