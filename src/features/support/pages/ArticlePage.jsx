import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, Lightbulb, ThumbsDown, ThumbsUp } from "lucide-react";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { ARTICLES } from "../data/articles";
import { HELP_CATEGORIES } from "../data/supportConfig";
import { useSupportStore } from "../stores/useSupportStore";

// 14.6 One help article, with related articles and a way to a ticket.
export default function ArticlePage() {
  const { articleId } = useParams();
  const helpful = useSupportStore((state) => state.helpful[articleId]);
  const rate = useSupportStore((state) => state.rate);
  const article = ARTICLES.find((item) => item.id === articleId);
  if (!article) return <Navigate to="/support/help" replace />;
  const related = ARTICLES.filter((item) => item.category === article.category && item.id !== article.id).slice(0, 3);

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,46rem)_18rem]">
      <article className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <Link
          to="/support/help"
          className="flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All articles
        </Link>
        <p className="text-xs font-medium text-brand-fg">{HELP_CATEGORIES[article.category]}</p>
        <h2 className="-mt-2 text-2xl font-semibold text-ink">{article.title}</h2>
        <p className="text-ink-soft">{article.summary}</p>
        {article.body.map((block, index) =>
          block.steps ? (
            <ol key={index} className="flex flex-col gap-2">
              {block.steps.map((step, number) => (
                <li key={step} className="flex gap-3 text-sm text-ink">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-semibold text-ink-soft">
                    {number + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          ) : block.tip ? (
            <p key={index} className="flex gap-2.5 rounded-xl bg-info-soft px-4 py-3 text-sm text-info">
              <Lightbulb className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {block.tip}
            </p>
          ) : (
            <p key={index} className="text-sm leading-relaxed text-ink">
              {block.p}
            </p>
          ),
        )}
        <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-sm">
          {helpful == null ? (
            <>
              <span className="text-ink-soft">Did this help?</span>
              {[
                [true, ThumbsUp, "Yes"],
                [false, ThumbsDown, "No"],
              ].map(([value, Icon, label]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => rate(article.id, value)}
                  className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-ink-soft hover:bg-surface-muted"
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </>
          ) : helpful ? (
            <span className="text-success">Thanks for letting us know.</span>
          ) : (
            <span className="flex flex-wrap items-center gap-3 text-ink-soft">
              Sorry it didn't help.
              <Link
                to="/support/tickets"
                state={{ newTicket: true }}
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                Open a ticket
              </Link>
            </span>
          )}
        </div>
      </article>
      {related.length > 0 && (
        <aside className="rounded-2xl border border-line bg-surface p-5">
          <h3 className="text-sm font-semibold text-ink">Related</h3>
          <ul className="mt-3 flex flex-col gap-2.5">
            {related.map((item) => (
              <li key={item.id}>
                <Link to={`/support/help/${item.id}`} className="text-sm text-brand-fg hover:underline">
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
