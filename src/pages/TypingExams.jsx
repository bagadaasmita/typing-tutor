
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ExamTest from "../components/ExamTest";
import {
  exams,
  comparisonRows,
  faqs,
  MOCK_SECONDS,
} from "../data/examsInfo";
import { printPassage } from "../utils/printPassage";
import { useAuth } from "../store/authStore";
import { useExamList } from "../hooks/useExamPassages";

const minutes = MOCK_SECONDS / 60;

export default function TypingExams() {
  const [selectedId, setSelectedId] = useState(exams[0].id);
  const [testLanguage, setTestLanguage] = useState("english");
  const [printMode, setPrintMode] = useState(false);
  const [running, setRunning] = useState(false);
  const {
    items: gujaratiPassages,
    error: gujaratiError,
    loading: gujaratiLoading,
    retry: retryGujaratiPassages,
  } = useExamList("gujarati");

  const { hash } = useLocation();
  const user = useAuth((s) => s.user);

  // Authentication status
  const isLoggedIn = Boolean(user);

  // User profile details
  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "there";

  const initial = (
    user?.user_metadata?.full_name ||
    user?.email ||
    "U"
  )
    .trim()
    .charAt(0)
    .toUpperCase();

  const exam = exams.find((e) => e.id === selectedId);

  // Scroll to mock test
  const scrollToTest = () =>
    document.getElementById("test")?.scrollIntoView({
      behavior: "smooth",
    });

  // Page title
  useEffect(() => {
    const previous = document.title;

    document.title =
      "Gujarat Typing Exams – Free Online Mock Tests | Typing Tutor";

    return () => {
      document.title = previous;
    };
  }, []);

  // Opening /typing-exams#test scrolls to mock test
  useEffect(() => {
    if (hash === "#test") {
      document.getElementById("test")?.scrollIntoView();
    }
  }, [hash]);

  const card = "bg-white border border-gray-200 rounded-xl";

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">

      {/* Profile Section - Logged-in users only */}
      {isLoggedIn && (
        <div className="mb-6 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-5 shadow-md">

          <div className="relative shrink-0">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl font-bold text-blue-700">
              {initial}
            </span>

            <span
              className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-white bg-green-400"
              aria-hidden="true"
            />
          </div>

          <p className="min-w-0 truncate text-xl font-bold text-white">
            Hello, {displayName}
          </p>

        </div>
      )}

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-sm text-gray-500">
        <Link to="/" className="hover:text-blue-600">
          Home
        </Link>
        {" "}› Typing Exams
      </nav>

      {/* Hero Section */}
      <header className="mt-4">

        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
          Gujarat Typing Exams: Free Online Mock Tests
        </h1>

        <p className="mt-3 text-gray-600 max-w-3xl">
          Many government posts include a typing test. Compare the
          exams below, then take a free{" "}
          <b>{minutes}-minute mock test</b> for any of them.
          It works like the real test and shows your speed (WPM)
          and accuracy at the end.
        </p>

        <button
          type="button"
          onClick={scrollToTest}
          className="mt-5 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
        >
          Take a Mock Test
        </button>

        <ul className="mt-6 flex flex-wrap gap-2 text-sm">
          {[
            `${exams.length} exams covered`,
            `${minutes}-minute mock test`,
            "WPM & accuracy score",
            "Free to practise",
          ].map((t) => (
            <li
              key={t}
              className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-medium"
            >
              {t}
            </li>
          ))}
        </ul>

      </header>

      {/* Exam Comparison */}
      <section className="mt-12">

        <h2 className="text-2xl font-bold text-gray-900">
          Exams that require a typing test
        </h2>

        <p className="mt-2 text-gray-600">
          A quick side-by-side comparison of the typing tests
          covered on this page:
        </p>

        <div className="mt-4 overflow-x-auto">

          <table className={`${card} w-full text-sm text-left`}>

            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">

                <th scope="col" className="p-3">
                  <span className="sr-only">Detail</span>
                </th>

                {exams.map((e) => (
                  <th
                    key={e.id}
                    scope="col"
                    className="p-3 font-semibold text-gray-900"
                  >
                    {e.name}
                  </th>
                ))}

              </tr>
            </thead>

            <tbody>
              {comparisonRows.map(([label, key]) => (
                <tr
                  key={key}
                  className="border-b border-gray-100 last:border-0"
                >

                  <th
                    scope="row"
                    className="p-3 font-medium text-gray-600 whitespace-nowrap"
                  >
                    {label}
                  </th>

                  {exams.map((e) => (
                    <td
                      key={e.id}
                      className="p-3 text-gray-800"
                    >
                      {e[key]}
                    </td>
                  ))}

                </tr>
              ))}
            </tbody>

          </table>

        </div>

        <p className="mt-3 text-sm text-gray-500">
          Exam patterns can change. Always check the latest official
          recruitment notification.
        </p>

      </section>

      {/* Mock Test Section */}
      <section
        id="test"
        className={`${card} mt-12 p-6 scroll-mt-20`}
      >

        <h2 className="text-2xl font-bold text-gray-900">
          Take a free {minutes}-minute mock test
        </h2>

        <p className="mt-2 text-gray-600">
          Choose a language and exam passage, then start the test. Type
          as fast and accurately as you can to see your speed and accuracy.
        </p>

        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Typing test language">
          {[
            ["english", "English"],
            ["gujarati", "Gujarati"],
          ].map(([language, label]) => (
            <button
              key={language}
              type="button"
              onClick={() => setTestLanguage(language)}
              aria-pressed={testLanguage === language}
              className={`px-4 py-2 rounded-lg border font-medium ${
                testLanguage === language
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {testLanguage === "english" ? (
          <>
            <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,320px)_1fr] items-end">
              <label className="block text-sm font-medium text-gray-700">

                Choose exam

                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
                >
                  {exams.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>

              </label>

              <div className="flex flex-wrap gap-3">

                <button
                  type="button"
                  onClick={() => setRunning(true)}
                  className="px-5 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                >
                  Start {minutes}-Minute Test
                </button>

                <button
                  type="button"
                  onClick={() => printPassage(exam.name, exam.passage)}
                  className="px-5 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50"
                >
                  🖨 Print reference passage
                </button>

              </div>
            </div>

            <label className="mt-5 flex items-start gap-3 text-sm text-gray-700 cursor-pointer">

              <input
                type="checkbox"
                checked={printMode}
                onChange={(e) => setPrintMode(e.target.checked)}
                className="mt-1 h-4 w-4"
              />

              <span>
                <b>Print mode</b>: like the real exam, the on-screen
                passage is hidden and you type from your{" "}
                <i>printed</i> copy. Print the passage first, then start.
              </span>

            </label>
          </>
        ) : (
          <div className="mt-5">
            {gujaratiError ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <p>Gujarati passages could not be loaded: {gujaratiError}</p>
                <button type="button" onClick={retryGujaratiPassages} className="mt-2 font-semibold underline">
                  Try again
                </button>
              </div>
            ) : gujaratiLoading ? (
              <p className="text-sm text-gray-500">Loading Gujarati passages...</p>
            ) : gujaratiPassages.length === 0 ? (
              <p className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                No Gujarati exam passages are published yet. An administrator can add and publish them from Admin → Exam passages.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {gujaratiPassages.map((passage) => (
                  <article key={passage.id} className="rounded-lg border border-gray-200 p-4">
                    <h3 className="gu font-semibold text-gray-900">{passage.title}</h3>
                    <p className="mt-1 text-sm text-gray-600">{passage.exam_name}</p>
                    <p className="mt-1 text-xs text-gray-500">
                      {Math.round(passage.duration_seconds / 60)} min
                    </p>
                    <Link
                      to={`/typing-exams/${passage.id}`}
                      className="mt-3 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                      Start Gujarati test
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

      </section>

      {/* About Each Exam */}
      <section className="mt-12">

        <h2 className="text-2xl font-bold text-gray-900">
          About each exam
        </h2>

        <p className="mt-2 text-gray-600">
          Tap a card to load that exam into the mock test above.
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">

          {exams.map((e) => (
            <article
              key={e.id}
              className={`${card} p-5 flex flex-col ${
                e.id === selectedId ? "ring-2 ring-blue-500" : ""
              }`}
            >

              <button
                type="button"
                onClick={() => {
                  setSelectedId(e.id);
                  scrollToTest();
                }}
                className="text-left"
              >

                <h3 className="text-lg font-bold text-gray-900">
                  {e.name}
                </h3>

                <p className="text-sm text-blue-600">
                  {e.subtitle}
                </p>

              </button>

              <p className="mt-3 text-sm text-gray-600 flex-1">
                {e.description}
              </p>

              {e.id === "hc-assistant" && (
                <Link
                  to="/gujarati-typing"
                  className="mt-3 text-sm font-medium text-blue-600 hover:underline"
                >
                  Practise Gujarati typing →
                </Link>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">

                <span className="text-xs text-gray-500">
                  English mock · {minutes} min
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(e.id);
                    setRunning(true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg font-medium hover:bg-blue-700"
                >
                  Take mock test
                </button>

              </div>

            </article>
          ))}

        </div>

      </section>

      {/* FAQ - Only Before Login */}
      {!isLoggedIn && (
        <section className="mt-12">

          <h2 className="text-2xl font-bold text-gray-900">
            Frequently asked questions
          </h2>

          <div className="mt-4 space-y-3">

            {faqs.map((f) => (
              <details
                key={f.q}
                className={`${card} p-4 group`}
              >

                <summary className="cursor-pointer font-semibold text-gray-900">
                  {f.q}
                </summary>

                <p className="mt-2 text-gray-600">
                  {f.a}
                </p>

              </details>
            ))}

          </div>

        </section>
      )}

      {/* Mock Test Modal */}
      {running && (
        <ExamTest
          exam={exam}
          printMode={printMode}
          onClose={() => setRunning(false)}
        />
      )}

    </div>
  );
}
