import { Route, Routes } from "react-router-dom";
import BookingDetailPage from "./BookingDetailPage";
import VideoKycPage from "./VideoKycPage";
import WorkflowBuilderPage from "./WorkflowBuilderPage";
import WorkflowListPage from "./WorkflowListPage";

// Workflows and Video KYC: screen guide sections 7, 8 and 9.5 to 9.6.
export default function WorkflowsPage() {
  return (
    <Routes>
      <Route index element={<WorkflowListPage />} />
      <Route path="video-kyc" element={<VideoKycPage />} />
      <Route path="video-kyc/bookings/:bookingId" element={<BookingDetailPage />} />
      <Route path=":id" element={<WorkflowBuilderPage />} />
      <Route path=":id/:section" element={<WorkflowBuilderPage />} />
    </Routes>
  );
}
