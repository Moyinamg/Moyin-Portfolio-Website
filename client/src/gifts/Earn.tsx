import { useState } from "react";
import { countFor, questions, levels, type Answer } from "@shared/paradise";
import { gifts, type Kind } from "@shared/gifts";
import { imageOf } from "./Collection";

function shuffled<T>(arr: T[]) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
export function Challenge({
  kind,
  win,
}: {
  kind: Kind;
  win: (answers: Answer[]) => void;
}) {
  const count = countFor(kind);
  const [round] = useState(() =>
    shuffled(
      questions.map(([prompt, a, b, c, hint], id) => ({
        id,
        prompt,
        hint,
        choices: shuffled([a, b, c]),
      })),
    ).slice(0, count),
  );
  const [done, set] = useState<Answer[]>([]),
    [miss, mark] = useState("");
  const q = round[done.length];
  return (
    <section className="challenge">
      <small>
        {levels[count - 1]} · {gifts[kind][0]}
      </small>
      <progress value={done.length} max={count} aria-label="Correct answers" />
      <div aria-live="polite">
        <p>
          {done.length > 0 ? "That’s right! " : ""}Question {done.length + 1} of{" "}
          {count}
        </p>
        <h3>{q.prompt}</h3>
      </div>
      {q.choices.map((answer, i) => (
        <button
          key={q.id + answer}
          autoFocus={i === 0}
          onClick={() => {
            if (answer !== questions[q.id][1]) {
              mark(answer);
              return;
            }
            const results = [...done, { id: q.id, answer }];
            mark("");
            if (results.length === count) win(results);
            else set(results);
          }}
        >
          <b>{"ABC"[i]}</b>
          {answer}
        </button>
      ))}
      <p role="status">
        {miss ? "Try again. " + q.hint : "Take your time. Every gift is free."}
      </p>
    </section>
  );
}
export function Award({ kind, next }: { kind: Kind; next: () => void }) {
  return (
    <section className="award">
      <small>{levels[countFor(kind) - 1]} · Virtual ownership</small>
      <img alt="" src={imageOf(kind)} />
      <h3>{gifts[kind][0]}</h3>
      <p>
        You earned this virtual gift. Make it yours before passing it to Moyin.
      </p>
      <button className="send" onClick={next}>
        Personalize gift
      </button>
    </section>
  );
}
