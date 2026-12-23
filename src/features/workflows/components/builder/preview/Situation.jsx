import { SITUATION_CONTENT } from "./previewContent";

// A problem screen any customer can meet, such as a blocked camera or an expired link.
export function Situation({ kind }) {
  const content = SITUATION_CONTENT[kind];
  const Icon = content.icon;
  return (
    <div className="m-auto flex flex-col items-center text-center">
      <span className="grid size-12 place-items-center rounded-full bg-zinc-100 text-zinc-600">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold">{content.title}</h3>
      <p className="mt-1 max-w-60 text-sm text-zinc-600">{content.text}</p>
      <span className="mt-4 rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium">{content.action}</span>
    </div>
  );
}
