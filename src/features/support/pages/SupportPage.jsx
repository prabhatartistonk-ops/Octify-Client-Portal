import { Navigate, Route, Routes } from "react-router-dom";
import { PageHeader } from "../../../components/ui/PageHeader";
import ArticlePage from "./ArticlePage";
import HelpPage from "./HelpPage";
import TicketDetailPage from "./TicketDetailPage";
import TicketsPage from "./TicketsPage";

// Support, screen guide 14.5 and 14.6 (PR-337 to PR-344).
export default function SupportPage() {
  return (
    <>
      <PageHeader title="Support" description="Help articles, and tickets with the Octify support team." />
      <Routes>
        <Route index element={<Navigate to="tickets" replace />} />
        <Route path="tickets" element={<TicketsPage />} />
        <Route path="tickets/:ticketId" element={<TicketDetailPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="help/:articleId" element={<ArticlePage />} />
        <Route path="*" element={<Navigate to="tickets" replace />} />
      </Routes>
    </>
  );
}
