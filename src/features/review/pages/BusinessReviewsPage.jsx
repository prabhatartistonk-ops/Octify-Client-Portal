import { useAuthStore } from "../../auth/stores/useAuthStore";
import BusinessListPage from "../../business/pages/BusinessListPage";
import { ReviewNav } from "../components/ReviewNav";
import { getReviewAccess } from "../utils/access";

// Business cases waiting for a reviewer, inside Manual Review (PRD 61.2, PR-452: unresolved items go to review).
export default function BusinessReviewsPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <>
      <ReviewNav access={getReviewAccess(user?.role, user?.id)} />
      <BusinessListPage mode="review" basePath="/review/kyb" />
    </>
  );
}
