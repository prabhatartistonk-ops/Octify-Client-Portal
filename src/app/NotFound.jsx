import { Link } from "react-router-dom";
import { buttonClasses } from "../components/ui/buttonClasses";

export function NotFound() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <span className="text-5xl font-semibold text-brand-fg">404</span>
      <h1 className="text-xl font-semibold">That page isn't here.</h1>
      <p className="text-muted">Check the address or go back to your dashboard.</p>
      <Link to="/dashboard" className={buttonClasses()}>
        Back to dashboard
      </Link>
    </section>
  );
}
