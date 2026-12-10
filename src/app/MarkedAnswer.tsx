import type { Feedback } from "@/lib/marker";

type Markup = NonNullable<Feedback["answer_markup"]>[number];

const LABELS: Record<Markup["status"], string> = {
  keep: "Keep",
  develop: "Develop",
  fix: "Fix",
};

function escape(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Finds each marked-up sentence in the answer, in order, allowing for
// differences in spacing and capitals. Anything not found is shown plain.
function segments(answer: string, markup: Markup[]) {
  const found: { start: number; end: number; item: Markup }[] = [];
  let from = 0;
  for (const item of markup) {
    const quote = item.quote.trim();
    if (quote.length < 3) continue;
    const pattern = new RegExp(escape(quote).replace(/\s+/g, "\\s+"), "gi");
    pattern.lastIndex = from;
    const match = pattern.exec(answer);
    if (!match) continue;
    found.push({ start: match.index, end: match.index + match[0].length, item });
    from = match.index + match[0].length;
  }
  const parts: { text: string; item?: Markup }[] = [];
  let at = 0;
  for (const f of found) {
    if (f.start > at) parts.push({ text: answer.slice(at, f.start) });
    parts.push({ text: answer.slice(f.start, f.end), item: f.item });
    at = f.end;
  }
  if (at < answer.length) parts.push({ text: answer.slice(at) });
  return parts;
}

// The student's own answer, colour-coded so they can see what to leave alone
// and what to change.
export default function MarkedAnswer({ answer, markup }: { answer: string; markup?: Markup[] | null }) {
  if (!markup?.length) return null;
  const parts = segments(answer, markup);
  if (!parts.some((p) => p.item)) return null;
  const notes = parts.filter((p) => p.item && p.item.status !== "keep" && p.item.note.trim());

  return (
    <div className="marked-answer">
      <h3>Your answer, marked up</h3>
      <p className="marked-key">
        <span className="mk mk-keep">Keep</span> already earning marks, leave it
        {" · "}
        <span className="mk mk-develop">Develop</span> build on this
        {" · "}
        <span className="mk mk-fix">Fix</span> rewrite this
      </p>
      <p className="marked-text">
        {parts.map((p, i) => {
          if (!p.item) return <span key={i}>{p.text}</span>;
          const n = notes.indexOf(p) + 1;
          return (
            <mark key={i} className={`mk mk-${p.item.status}`} title={p.item.note || LABELS[p.item.status]}>
              {p.text}
              {n > 0 && <sup>{n}</sup>}
            </mark>
          );
        })}
      </p>
      {notes.length > 0 && (
        <ol className="marked-notes">
          {notes.map((p, i) => (
            <li key={i}>
              <strong>{LABELS[p.item!.status]}:</strong> {p.item!.note}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
