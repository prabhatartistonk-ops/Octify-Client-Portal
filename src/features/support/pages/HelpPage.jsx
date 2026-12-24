import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Clock, Search } from "lucide-react";
import { cn } from "../../../lib/utils";
import { ARTICLES } from "../data/articles";
import { HELP_CATEGORIES } from "../data/supportConfig";

const ALL = "all";

// 14.6 Knowledge base (PR-344): searchable help articles by topic.
export default function HelpPage() {
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");
  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return ARTICLES.filter(
      (article) =>
        (category === ALL || article.category === category) &&
        (!term || `${article.title} ${article.summary}`.toLowerCase().includes(term)),
    );
  }, [category, query]);

  return (
    <div className="flex flex-col gap-5">
      <label className="relative block">
        <span className="sr-only">Search help articles</span>
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search help, like webhook 503 or invite"
          className="h-12 w-full rounded-2xl border border-line-strong bg-surface pr-4 pl-12 text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
        />
      </label>
      <div className="flex scrollbar-none gap-2 overflow-x-auto" role="group" aria-label="Topics">
        {[[ALL, "All topics"], ...Object.entries(HELP_CATEGORIES)].map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={category === value}
            onClick={() => setCategory(value)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors",
              category === value
                ? "border-brand bg-brand-soft font-medium text-brand-fg"
                : "border-line text-ink-soft hover:bg-surface-muted",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <BookOpen className="size-6 text-muted" aria-hidden="true" />
          <p className="font-semibold">No articles match</p>
          <p className="max-w-sm text-sm text-muted">
            Try other words, or{" "}
            <Link
              to="/support/tickets"
              state={{ newTicket: true }}
              className="font-semibold text-brand-fg hover:underline"
            >
              open a ticket
            </Link>
            .
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map((article) => (
            <li key={article.id}>
              <Link
                to={`/support/help/${article.id}`}
                className="flex h-full flex-col gap-2 rounded-2xl border border-line bg-surface p-5 transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-card"
              >
                <span className="text-xs font-medium text-brand-fg">{HELP_CATEGORIES[article.category]}</span>
                <span className="font-semibold text-ink">{article.title}</span>
                <span className="text-sm text-ink-soft">{article.summary}</span>
                <span className="mt-auto flex items-center gap-1 pt-2 text-xs text-muted">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {article.minutes} min read
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
