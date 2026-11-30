import { Link } from "react-router-dom";
import Faq from "../components/Faq";
import GujaratiDemoTyper from "../components/GujaratiDemoTyper";
import { gujaratiDrills } from "../data/gujaratiLessons";
import { useAuth } from "../store/authStore";

const levels = [
  { tag: "Beginner", title: "Kakko & Barakhadi", text: "Learn Gujarati letters and vowel forms with short, guided phonetic drills." },
  { tag: "Intermediate", title: "Words & sentences", text: "Practise common Gujarati words, numbers, conjuncts and everyday sentences." },
  { tag: "Advanced", title: "Paragraphs & speed", text: "Type longer Gujarati passages and build speed while keeping accuracy high." },
];

const tips = [
  "Focus on accuracy first. A steady rhythm helps you build speed naturally.",
  "Type the phonetic prompt exactly as shown, including capital letters and punctuation.",
  "Watch the Gujarati output as you type to connect each phonetic key with its script.",
  "Practise a little every day. Short, focused sessions build stronger typing habits.",
  "Use the live speed, accuracy and error stats to track your improvement.",
];

export default function GujaratiLanding() {
  const user = useAuth((state) => state.user);

  // Frontend only: reads the existing login state
  const isLoggedIn = Boolean(user);
  const displayName =
    user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split("@")[0] || "there";
  const initial = (user?.user_metadata?.full_name || user?.email || "U").trim().charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      {/* Profile Section for logged-in users */}
      {isLoggedIn && (
        <div className="mb-6 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-5 shadow-md">
          <div className="relative shrink-0">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl font-bold text-blue-700">
              {initial}
            </span>
            <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-white bg-green-400" aria-hidden="true" />
          </div>
          <p className="min-w-0 truncate text-xl font-bold text-white">Hello, {displayName}</p>
        </div>
      )}

      <nav className="text-sm text-gray-500">
        <Link to="/" className="hover:underline">Home</Link> › Gujarati Typing
      </nav>

      <h1 className="mt-4 text-3xl font-extrabold text-gray-900 md:text-4xl">
        {isLoggedIn ? "Your Gujarati Typing Practice" : "Free Gujarati Typing Practice Online — Beginner to Advanced"}
      </h1>
      
      <p className="mt-3 max-w-3xl text-lg text-gray-600">
        {isLoggedIn
          ? "Your account is active, so every Gujarati lesson is unlocked and ready. Pick up where you left off, or warm up with a quick drill below."
          : "Learn Gujarati typing with phonetic English-letter prompts. Practise Gujarati letters, words and sentences, see the Gujarati script appear as you type, and track your speed and accuracy in your browser."}
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/gujarati" className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700">
          Start Typing Practice
        </Link>
        {!user && (
          <Link
            to="/register"
            state={{ from: "/gujarati" }}
            className="rounded-lg border border-blue-600 bg-white px-6 py-3 font-semibold text-blue-600 hover:bg-blue-50"
          >
            Create Free Account
          </Link>
        )}
      </div>

      {/* What is it (visitors only) */}
      {!isLoggedIn && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900">What is Gujarati typing practice?</h2>
          <p className="mt-3 text-gray-600">
            Practise Gujarati typing by entering phonetic spellings with English letters. As you type, the matching
            Gujarati script appears, helping you connect sounds, letters and words without needing a Gujarati keyboard.
          </p>
          <p className="mt-3 text-gray-600">
            Lessons progress from Kakko and Barakhadi to common words, conjuncts, numbers and full sentences. Start
            slowly, build accuracy, and let your typing speed improve with practice.
          </p>
        </section>
      )}

      {/* Demo/Warm up section */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900">
          {isLoggedIn ? "Warm up with a quick drill" : "Try Gujarati typing right now: free, no signup"}
        </h2>
        <p className="mb-4 mt-2 text-gray-600">
          {isLoggedIn
            ? "Pick a drill, click the box and start typing the phonetic prompt. Your Gujarati output, speed and accuracy update live. When you are warmed up, go on to your lessons."
            : "Pick a drill, click the box and start typing the phonetic prompt. Your Gujarati output, speed and accuracy update live. This is a quick taste of the full course."}
        </p>
        <GujaratiDemoTyper drills={gujaratiDrills} />
      </section>

      {/* Lessons/Levels section */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900">
          {isLoggedIn ? "Your Gujarati Lessons" : "Lessons from beginner to advanced"}
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {levels.map((item) => (
            <div key={item.title} className="rounded-xl border border-gray-200 bg-white p-5">
              <span className="text-xs font-semibold uppercase text-blue-600">{item.tag}</span>
              {isLoggedIn && (
                <span className="ml-2 rounded-full bg-green-700 px-2 py-0.5 text-xs font-semibold text-white">&#10003; Unlocked</span>
              )}
              <h3 className="mt-1 font-semibold text-gray-900">{item.title}</h3>
              <p className="mt-1 text-sm text-gray-600">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tips section */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900">How to improve your Gujarati typing speed</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-gray-600">
          {tips.map((tip) => <li key={tip}>{tip}</li>)}
        </ul>
      </section>

      {/* Final CTA */}
      <section className="mt-12 rounded-2xl bg-blue-600 px-4 py-10 text-center text-white">
        <h2 className="text-2xl font-bold">{isLoggedIn ? "Ready for your next Gujarati lesson?" : "Ready to improve your Gujarati typing?"}</h2>
        <p className="mt-1 text-blue-100">
          {isLoggedIn ? "Jump back in and try to beat your last speed." : "Start your first lesson and practise at your own pace."}
        </p>
        <Link to="/gujarati" className="mt-5 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-blue-600 hover:bg-blue-50">
          Start Gujarati Typing Practice
        </Link>
      </section>
    </div>
  );
}