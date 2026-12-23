import { AddressFields } from "./AddressFields";
import { AgeFields } from "./AgeFields";
import { ConsentFields } from "./ConsentFields";
import { DeviceFields } from "./DeviceFields";
import { DocumentFields } from "./DocumentFields";
import { EmailFields } from "./EmailFields";
import { FaceFields } from "./FaceFields";
import { GovernmentFields } from "./GovernmentFields";
import { KybFields } from "./KybFields";
import { LivenessFields } from "./LivenessFields";
import { OcrFields } from "./OcrFields";
import { PhoneFields } from "./PhoneFields";
import { QuestionnaireFields } from "./QuestionnaireFields";
import { VideoFields } from "./VideoFields";

// The settings form for each kind of step, by step key.
export const STEP_FIELDS = {
  consent: ConsentFields,
  document: DocumentFields,
  ocr: OcrFields,
  government: GovernmentFields,
  liveness: LivenessFields,
  face: FaceFields,
  email: EmailFields,
  phone: PhoneFields,
  device: DeviceFields,
  questionnaire: QuestionnaireFields,
  age: AgeFields,
  address: AddressFields,
  kyb: KybFields,
  video: VideoFields,
};
