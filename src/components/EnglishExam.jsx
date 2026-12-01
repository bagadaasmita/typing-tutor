import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useTypingEngine } from "../hooks/useTypingEngine";
import StatsBar from "./StatsBar";

const formatTime = (s) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, "0")}`;
};

// passage = { title, exam_name, text_content, duration_seconds }
export default function EnglishExam({ passage }) {
  const text = passage.text_content;
  const limit = passage.duration_seconds;

  const inputRef = useRef(null);
  const boxRef = useRef(null);
  const caretRef = useRef(null);

  const { typed, handleChange, finish, reset, wpm, accuracy, errors, elapsed, finished, started } =
    useTypingEngine(text, limit);

  // Keep the letter being typed in view inside the passage box
  useEffect(() => {
    const box = boxRef.current;
    const caret = caretRef.current;
    if (!box || !caret) return;
    if (caret.offsetTop < box.scrollTop || caret.offsetTop > box.scrollTop + box.clientHeight - 48) {
      box.scrollTop = Math.max(0, caret.offsetTop - 48);
    }
  }, [typed.length]);

  // Block keys that would move the cursor or add new lines
  const blockKeys = (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", "Home", "End"].includes(e.key)) {
      e.preventDefault();
    }
  };

  const handleReset = () => {
    reset();
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const timeLeft = Math.max(0, limit - elapsed);
  const completedAll = typed.length === text.length;
  const words = text.split(" ").length;

  // Numbers for the result card
  const uncorrected = typed.split("").filter((ch, i) => ch !== text[i]).length;
  const gross = elapsed >= 1 ? Math.round(typed.length / 5 / (elapsed / 60)) : 0;
  const completed = Math.round((typed.length / text.length) * 100);

  const results = [
    { label: "Net speed (WPM)", value: wpm },
    { label: "Gross speed (WPM)", value: gross },
    { label: "Accuracy", value: `${accuracy}%` },
    { label: "Mistakes made", value: errors },
    { label: "Mistakes left uncorrected", value: uncorrected },
    { label: "Passage completed", value: `${completed}%` },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <nav className="text-sm text-gray-500">
        <Link to="/typing-exams" className="hover:underline">
          Typing Exams
        </Link>{" "}
        › {passage.exam_name}
      </nav>

      <h1 className="mt-3 text-2xl md:text-3xl font-bold text-gray-900">{passage.title}</h1>
      <p className="mt-1 text-sm text-gray-500">
        Time limit: {formatTime(limit)} · {words} words
      </p>

      <div className="mt-5">
        <StatsBar wpm={wpm} accuracy={accuracy} errors={errors} time={timeLeft} />
      </div>

      {/* The passage */}
      <div className="relative mt-4" onClick={() => inputRef.current?.focus()}>
        <div
          ref={boxRef}
          className={`relative max-h-60 overflow-y-auto bg-white border-2 rounded-xl p-5 cursor-text ${
            started && !finished ? "border-blue-400" : "border-gray-200"
          }`}
        >
          <p className="font-mono text-xl leading-relaxed whitespace-pre-wrap break-words select-none">
            {text.split("").map((ch, i) => {
              let cls = "text-gray-400";
              if (i < typed.length) {
                cls = typed[i] === ch ? "text-green-600" : "text-red-600 bg-red-100";
              } else if (i === typed.length && !finished) {
                cls = "text-gray-800 bg-blue-200";
              }
              return (
                <span key={i} ref={i === typed.length ? caretRef : null} className={cls}>
                  {ch}
                </span>
              );
            })}
          </p>
        </div>

        <textarea
          ref={inputRef}
          autoFocus
          value={typed}
          disabled={finished}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={blockKeys}
          onPaste={(e) => e.preventDefault()}
          onDrop={(e) => e.preventDefault()}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          className="absolute inset-0 w-full h-full opacity-0 resize-none pointer-events-none"
        />
      </div>

      {!started && !finished && (
        <p className="mt-3 text-sm text-gray-500 text-center">
          Click the passage and start typing. The timer starts with your first key. Backspace is allowed.
        </p>
      )}

      {!finished && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={finish}
            disabled={!started}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit Test
          </button>
        </div>
      )}

      {finished && (
        <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-6">
          <h2 className="text-xl font-bold text-green-700 text-center">
            {completedAll ? "Passage completed!" : elapsed >= limit ? "Time's up!" : "Test submitted"}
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