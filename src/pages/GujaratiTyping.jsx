import { useState } from "react";
import GujaratiTypingBox from "../components/GujaratiTypingBox";
import { useLessons } from "../hooks/useLessons";

export default function GujaratiTyping() {
  const { lessons, loading, offline } = useLessons("gujarati");
  const [index, setIndex] = useState(0);

  if (loading) {
    return <div className="py-24 text-center text-gray-500">Loading lessons...</div>;
  }

  if (lessons.length === 0) {
    return <div className="py-24 text-center text-gray-500">No lessons yet. Please check back soon.</div>;
  }

  const current = Math.min(index, lessons.length - 1);
  const lesson = lessons[current];
  const hasNext = current < lessons.length - 1;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid gap-6 lg:grid-cols-[300px_1fr]">
      {/* Lesson list */}
      <aside className="bg-white border border-gray-200 rounded-xl p-3 h-fit lg:sticky lg:top-20 max-h-[80vh] overflow-y-auto">
        <h2 className="font-bold text-gray-900 px-2 py-2">Gujarati Lessons</h2>
        <ul className="space-y-1">
          {lessons.map((l, i) => (
            <li key={l.id}>
              <button
                onClick={() => setIndex(i)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                  i === current ? "bg-blue-600 text-white" : "hover:bg-gray-100 text-gray-700"
                }`}
              >
                <div className="gu font-medium">
                  {l.number}. {l.title}
                </div>
                <div className={`text-xs ${i === current ? "text-blue-100" : "text-gray-400"}`}>{l.level}</div>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Typing area */}
      <section>
        {offline && (
          <p className="mb-3 p-2 rounded-lg bg-yellow-50 text-yellow-800 text-xs">
            Showing the built-in lessons because the server could not be reached.
          </p>
        )}
        <h1 className="gu text-2xl font-bold text-gray-900 mb-1">
          Lesson {lesson.number}: {lesson.title}
        </h1>
        <p className="text-sm text-gray-500 mb-4">{lesson.level} · Phonetic typing</p>

        {/* key={lesson.id} resets the box whenever the lesson changes */}
        <GujaratiTypingBox
          key={lesson.id}
          lesson={lesson}
          onNext={hasNext ? () => setIndex(current + 1) : undefined}
          track={{ kind: "lesson", language: "gujarati", lessonId: lesson.id, title: lesson.title }}
        />
      </section>
    </div>
  );
}