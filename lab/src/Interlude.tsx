import { lessons } from "./Lessons";
import { Sheet } from "./Sheet";
import type { Note } from "./engine/reading";
export function Interlude({
  note,
  close,
  open,
}: {
  note: Note;
  close: () => void;
  open: () => void;
}) {
  const [title, ch, q, why] = lessons[note.index];
  return (
    <Sheet title={"第 " + note.round + " 回合 · " + title} close={close}>
      <div className="interlude">
        <p>{note.prompt}</p>
        <blockquote>
          “{q}
          {q.endsWith("。") ? "" : "……"}”
          <cite>马克思《资本论》第一卷　第 {Number(ch)} 章</cite>
        </blockquote>
        <p>{why}</p>
        <div className="interButtons">
          <button onClick={open}>研读与答题</button>
          <button onClick={close}>继续经营 →</button>
        </div>
      </div>
    </Sheet>
  );
}
