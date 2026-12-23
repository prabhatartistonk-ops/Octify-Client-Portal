import { useState } from "react";
import { Button } from "../../../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../../../components/ui/Card";
import { Textarea } from "../../../../components/ui/Textarea";
import { formatDateTime } from "../../../../lib/formatters";

// Internal notes on the case. Only the team sees them.
export function NotesCard({ notes, canAdd, onAdd }) {
  const [note, setNote] = useState("");
  return (
    <Card>
      <CardHeader title="Internal notes" description="Only your team sees these." />
      <CardBody className="flex flex-col gap-4">
        {notes?.length ? (
          <ul className="flex flex-col gap-3">
            {notes.map((item, index) => (
              <li key={`${item.at}-${index}`} className="rounded-xl bg-surface-muted/60 px-4 py-3">
                <p className="text-sm text-ink">{item.text}</p>
                <p className="mt-1 text-xs text-muted">
                  {item.author} · {formatDateTime(item.at)}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No notes yet.</p>
        )}
        {canAdd && (
          <form
            className="flex flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!note.trim()) return;
              onAdd(note.trim());
              setNote("");
            }}
          >
            <Textarea
              label="Add a note"
              name="note"
              rows={2}
              maxLength={500}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <Button type="submit" variant="outline" size="sm" className="self-end" disabled={!note.trim()}>
              Add note
            </Button>
          </form>
        )}
      </CardBody>
    </Card>
  );
}
