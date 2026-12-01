import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useGujaratiExam } from "../hooks/useGujaratiExam";
import StatsBar from "./StatsBar";

const formatTime = (s) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, "0")}`;
};

// [what you type, what you get]
const guide = [
  ["ka", "ક"], ["kha", "ખ"], ["kaa", "કા"], ["ki", "કિ"], ["kee", "કી"], ["ku", "કુ"],
  ["koo", "કૂ"], ["ke", "કે"], ["ko", "કો"], ["kaM", "કં"], ["Ta", "ટ"], ["Na", "ણ"],
  ["La", "ળ"], ["Sha", "ષ"], ["ksha", "ક્ષ"], ["jnya", "જ્ઞ"], ["tra", "ત્ર"],
];

// passage = { title, exam_name, text_content, roman, duration_seconds }
export default function GujaratiExam({ passage }) {
  const target = passage.text_content;
  const limit = passage.duration_seconds;

  const [showKeys, setShowKeys] = useState(false);
  const inputRef = useRef(null);
  const boxRef = useRef(null);
  const nextRef = useRef(null);
  const outRef = useRef(null);

  const { typed, output, handleChange, finish, reset, elapsed, finished, started, score } = useGujaratiExam(
    target,
    limit
  );

  // The next word to type is the one after the last word typed correctly
  const nextIdx = score.targetMatched.lastIndexOf(true) + 1;

  // Keep the next word in view inside the passage box
  useEffect(() => {
    const box = boxRef.current;
    const word = nextRef.current;
    if (!box || !word) return;
    if (word.offsetTop < box.scrollTop || word.offsetTop > box.scrollTop + box.clientHeight - 56) {
      box.scrollTop = Math.max(0, word.offsetTop - 56);
    }
  }, [nextIdx]);

  // Keep the latest typed word in view in the output box
  useEffect(() => {
    if (outRef.current) outRef.current.scrollTop = outRef.current.scrollHeight;
  }, [output.length]);

  const handleReset = () => {
    reset();
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const timeLeft = Math.max(0, limit - elapsed);
  const allDone = score.completed === 100 && score.mistakes === 0;

  const results = [
    { label: "Net speed (WPM)", value: score.net },
    { label: "Gross speed (WPM)", value: score.gross },
    { label: "Accuracy", value: `${score.accuracy}%` },
    { label: "Correct words", value: `${score.correct} of ${score.attempted}` },
    { label: "Wrong words", value: score.mistakes },
    { label: "Passage completed", value: `${score.completed}%` },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <nav className="text-sm text-gray-500">
        <Link to="/typing-exams" className="hover:underline">
          Typing Exams
        </Link>{" "}
        › {passage.exam_name}
      </nav>

      <h1 className="gu mt-3 text-2xl md:text-3xl font-bold text-gray-900">{passage.title}</h1>
      <p className="mt-1 text-sm text-gray-500">
        Time limit: {formatTime(limit)} · {score.targetWords.length} words · Phonetic typing
      </p>

      <div className="mt-5">
        <StatsBar wpm={score.net} accuracy={score.accuracy} errors={score.mistakes} time={timeLeft} />
      </div>

      {/* 1. The passage to type */}
      <p className="mt-5 text-xs font-semibold text-gray-400 uppercase">Type this passage</p>
      <div ref={boxRef} className="relative mt-1 max-h-56 overflow-y-auto bg-white border border-gray-200 rounded-xl p-5">
        <p className="gu text-2xl leading-loose select-none">
          {score.targetWords.map((w, i) => {
            let cls = "text-gray-500";
            if (score.targetMatched[i]) cls = "text-green-600";
            else if (!finished && i === nextIdx) cls = "text-gray-900 bg-blue-100 rounded px-1";
            return (
              <span key={i}>
                <span ref={i === nextIdx ? nextRef : null} className={cls}>
                  {w}
                </span>{" "}
              </span>
            );
          })}
        </p>
      </div>

      {/* 2. Where the learner types (English letters) */}
      <label className="mt-5 block text-xs font-semibold text-gray-400 uppercase">
        Type here using English letters
      </label>
      <textarea
        ref={inputRef}
        autoFocus
        rows={3}
        value={typed}
        disabled={finished}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
        onPaste={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        maxLength={target.length * 4}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        placeholder="Type the sounds, for example: kem chho"
        className="mt-1 w-full border-2 border-gray-200 rounded-xl px-4 py-3 font-mono text-base resize-none focus:outline-none focus:border-blue-500 disabled:opacity-60"
      />

      {/* 3. The Gujarati produced so far */}
      <p className="mt-4 text-xs font-semibold text-gray-400 uppercase">Your Gujarati</p>
      <div
        ref={outRef}
        className="gu mt-1 min-h-[4.5rem] max-h-44 overflow-y-auto bg-white border border-gray-200 rounded-xl p-4 text-2xl leading-loose"
      >
        {score.doneWords.length === 0 && !score.pending ? (
          <span className="text-base text-gray-400">Your Gujarati appears here…</span>
        ) : (
          <>
            {score.doneWords.map((w, i) => (
              <span key={i}>
                <span
                  className={score.typedMatched[i] ? "text-green-600" : "text-red-600 bg-red-100 rounded px-0.5"}
                >
                  {w}
                </span>{" "}
              </span>
            ))}
            {score.pending && <span className="text-gray-800 border-b-2 border-blue-400">{score.pending}</span>}
          </>
        )}
      </div>

      {!finished && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={showKeys} onChange={(e) => setShowKeys(e.target.checked)} />
            Show the English letters (practice help)
          </label>
          <button
            type="button"
            onClick={finish}
            disabled={!started}
            className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit Test
          </button>
        </div>
      )}

      {showKeys && !finished && passage.roman && (
        <div className="mt-2 p-3 rounded-lg bg-gray-50 border border-gray-200 font-mono text-sm text-gray-700 break-words">
          {passage.roman}
        </div>
      )}

      {!started && !finished && (
        <p className="mt-3 text-sm text-gray-500 text-center">
          Click the typing box and start. The timer starts with your first key. Backspace is allowed.
        </p>
      )}

      {/* How to type */}
      {!finished && (
        <details className="mt-4 bg-white border border-gray-200 rounded-lg p-4">
          <summary className="font-medium text-gray-900 cursor-pointer">How do I type Gujarati letters?</summary>
          <p className="mt-2 text-sm text-gray-600">
            Type the sound in English letters. Capital letters are the hard sounds: T, D, N, L and Sh. A capital M gives
            the dot (ં). Typing two consonants together joins them, so <b>tra</b> gives ત્ર.
          </p>
          <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-2">
            {guide.map(([typeIt, getIt]) => (
              <div key={typeIt} className="border border-gray-200 rounded-md p-2 text-center">
                <div className="font-mono text-xs text-gray-500">{typeIt}</div>
                <div className="gu text-lg text-gray-900">{getIt}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm">
            <Link to="/gujarati-typing" className="text-blue-600 hover:underline">
              Learn Gujarati phonetic typing
            </Link>
          </p>
        </details>
      )}

      {finished && (
        <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-6">
          <h2 className="text-xl font-bold text-green-700 text-center">
            {allDone ? "Passage completed!" : elapsed >= limit ? "Time's up!" : "Test finished"}
          </h2>
          <p className="mt-1 text-sm text-gray-600 text-center">Time used: {formatTime(elapsed)}</p>

          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
            {results.map((r) => (
              <div key={r.label} className="bg-white border border-gray-200 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-gray-900">{r.value}</div>
                <div className="text-xs text-gray-500">{r.label}</div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-3 justify-center">
            <button
              onClick={handleReset}
              className="px-5 py-2 border border-blue-600 text-blue-600 rounded-lg font-medium hover:bg-blue-50"
            >
              Take the test again
            </button>
            <Link to="/typing-exams" className="px-5 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
              More exams
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}