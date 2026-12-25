"use client";

import { useState } from "react";

const subjects = ["Mathematics", "Physics", "Chemistry"];
const empty = [
  ["", ""],
  ["", ""],
  ["", ""],
];
const example = [
  ["10", "5"],
  ["15", "3"],
  ["18", "2"],
];

export function ScorePlanner() {
  const [entries, setEntries] = useState(empty);
  const [minutes, setMinutes] = useState(60);
  const rows = entries.map(([right, wrong], i) => {
    const correct = Number(right),
      missed = Number(wrong),
      tried = correct + missed;
    return {
      name: subjects[i],
      correct,
      missed,
      tried,
      score: 4 * correct - missed,
      loss: 100 - 4 * correct + missed,
      valid:
        [right, wrong].every((v) => /^\d{1,2}$/.test(v ?? "")) && tried <= 25,
    };
  });
  const complete = rows.every((r) => r.valid);
  const loss = rows.reduce((n, r) => n + r.loss, 0);
  const attempts = rows.reduce((n, r) => n + r.tried, 0);
  const hits = rows.reduce((n, r) => n + r.correct, 0);
  const order = [...rows].sort((a, b) => b.loss - a.loss);
  let assigned = 0;
  return (
    <section
      id="score-planner"
      className="my-12 scroll-mt-24 rounded-3xl border border-current/15 p-5 sm:p-9"
    >
      <h2 className="text-2xl font-bold">
        JEE Main score and revision planner
      </h2>
      <p className="mt-3 max-w-prose">
        Use your answers from 8 April 2026, Shift 2. Each subject has 25
        questions. A correct answer earns 4 marks, a wrong one costs 1 and a
        skip scores 0. Enter zero where needed. Your entries stay in this tab.
      </p>
      <div className="my-5 flex gap-5">
        <button className="underline" onClick={() => setEntries(example)}>
          Try sample scores
        </button>
        <button
          className="underline"
          onClick={() => {
            setEntries(empty);
            setMinutes(60);
          }}
        >
          Reset
        </button>
      </div>
      {rows.map((r, i) => (
        <fieldset key={r.name} className="mb-4">
          <legend className="font-bold">{r.name}</legend>
          <div className="mt-1 flex flex-wrap items-end gap-3">
            {["Correct", "Wrong"].map((label, j) => (
              <label key={label} className="text-sm">
                {label}
                <input
                  className="mt-1 block w-20 rounded-lg border border-current/40 bg-transparent p-2 text-base"
                  inputMode="numeric"
                  maxLength={2}
                  value={entries[i]?.[j] ?? ""}
                  onChange={(e) =>
                    setEntries(
                      entries.map((pair, k) =>
                        k === i
                          ? pair.map((v, l) => (l === j ? e.target.value : v))
                          : pair,
                      ),
                    )
                  }
                />
              </label>
            ))}
            <span className="py-2">
              {r.valid
                ? r.score + " / 100 · " + (25 - r.tried) + " skipped"
                : entries[i]?.every(Boolean)
                  ? "Enter whole numbers totalling 25 or fewer."
                  : ""}
            </span>
          </div>
        </fieldset>
      ))}
      <label>
        Revision time{" "}
        <select
          className="rounded-lg border p-2 text-black bg-white"
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
        >
          {[30, 45, 60, 90, 120].map((m) => (
            <option key={m} value={m}>
              {m} minutes
            </option>
          ))}
        </select>
      </label>
      <div aria-live="polite" className="my-5 rounded-xl bg-current/5 p-4">
        {!complete ? (
          "Fill in all six counts to see your plan."
        ) : (
          <>
            <p className="text-xl font-bold">
              {300 - loss} / 300 ·{" "}
              {attempts
                ? Math.round((100 * hits) / attempts) + "% accuracy"
                : "No attempts"}
            </p>
            {loss === 0 ? (
              <p>
                Full marks. Use your {minutes} minutes to retest the questions
                you guessed, then try a fresh timed set.
              </p>
            ) : (
              <ol>
                {order.map((r) => {
                  const before = Math.round((assigned * minutes) / loss);
                  assigned += r.loss;
                  const block =
                    Math.round((assigned * minutes) / loss) - before;
                  return block > 0 ? (
                    <li className="mt-3" key={r.name}>
                      <strong>
                        {r.name} · {block} min
                      </strong>{" "}
                      —{" "}
                      {r.missed
                        ? "Redo a wrong answer without the solution. Identify the first incorrect step, then check it against the worked answer."
                        : "Try a skipped question untimed. Write the governing rule before substituting numbers."}
                    </li>
                  ) : null;
                })}
              </ol>
            )}
          </>
        )}
      </div>
      <h3 className="font-bold">Why a wrong answer gets more review time</h3>
      <p className="mt-2 max-w-prose">
        Changing a wrong answer to a correct one moves you from −1 to +4, a
        five-mark gain. Solving a skip adds four. We divide your time in
        proportion to those gaps and round to whole minutes. This is a study
        suggestion, not a percentile estimate.
      </p>
      <p className="mt-3 max-w-prose">
        In the sample, Maths has 10 correct, 5 wrong and 10 skipped. That gives
        35 marks and a gap of 65. Physics scores 57 and Chemistry 70. Maths gets
        65 of the 138 missing marks, or 28 minutes in a one-hour session. Spend
        10 minutes reworking errors, 13 on a skip and 5 checking your reasoning.
      </p>
    </section>
  );
}
