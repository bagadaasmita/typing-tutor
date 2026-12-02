import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { transliterate } from "../utils/gujaratiPhonetic";

// Only characters that can be typed on a normal keyboard
const TYPEABLE = /^[\x20-\x7E]+$/;
const EXAM_SUGGESTIONS = ["General practice", "High Court Assistant", "Stenographer", "Junior Clerk"];

const emptyForm = { id: null, examName: "General practice", title: "", minutes: 2, content: "", published: true };

// Remove extra spaces and line breaks
const clean = (s) => s.trim().replace(/\s+/g, " ");

export default function ExamPassagesManager() {
  const [language, setLanguage] = useState("english");
  const [rows, setRows] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(null); // null = the editor is closed
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);

  const key = `${language}|${reloadKey}`;
  const loading = loadedKey !== key;
  const isGujarati = language === "gujarati";

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data, error } = await supabase
          .from("exam_passages")
          .select("id, sort_order, exam_name, title, text_content, roman, duration_seconds, is_published")
          .eq("language", language)
          .order("sort_order", { ascending: true })
          .order("id", { ascending: true });

        if (!active) return;
        if (error) {
          setError(error.message);
          setRows([]);
        } else {
          setError("");
          setRows(data);
        }
      } catch (e) {
        if (active) {
          setError(e.message || "Could not reach Supabase.");
          setRows([]);
        }
      } finally {
        if (active) setLoadedKey(key);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [key, language]);

  const reload = () => setReloadKey((k) => k + 1);

  const switchLanguage = (next) => {
    setLanguage(next);
    setForm(null);
    setError("");
    setNotice("");
  };

  const openNew = () => {
    setError("");
    setNotice("");
    setForm({ ...emptyForm });
  };

  const openEdit = (row) => {
    setError("");
    setNotice("");
    setForm({
      id: row.id,
      examName: row.exam_name,
      title: row.title,
      minutes: Math.max(1, Math.round(row.duration_seconds / 60)),
      content: isGujarati ? row.roman ?? "" : row.text_content,
      published: row.is_published,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const save = async (e) => {
    e.preventDefault();
    setError("");

    const title = form.title.trim();
    const examName = form.examName.trim();
    const content = clean(form.content);
    const minutes = Number(form.minutes);

    if (title.length < 2) return setError("Please enter a title.");
    if (examName.length < 2) return setError("Please enter the exam name, for example General practice.");
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 60) {
      return setError("The time limit must be a whole number of minutes from 1 to 60.");
    }
    if (!content) {
      return setError(isGujarati ? "Please enter the English letters to type." : "Please enter the passage.");
    }
    if (content.length < 20) return setError("The passage is too short. Please enter at least 20 characters.");
    if (content.length > 5000) return setError("The passage is too long. Please keep it under 5000 characters.");
    if (!TYPEABLE.test(content)) {
      return setError(
        "Use only letters, numbers, spaces and normal punctuation. Curly quotes and special symbols cannot be typed on a keyboard."
      );
    }

    const gujaratiText = isGujarati ? transliterate(content) : "";
    if (isGujarati) {
      const leftover = [...new Set(gujaratiText.match(/[A-Za-z]/g) || [])];
      if (leftover.length > 0) {
        return setError(`These letters have no Gujarati sound: ${leftover.join(" ")}. Please change them.`);
      }
    }

    const payload = {
      language,
      exam_name: examName,
      title,
      duration_seconds: minutes * 60,
      text_content: isGujarati ? gujaratiText : content,
      roman: isGujarati ? content : null,
      is_published: form.published,
    };

    setSaving(true);
    let result;
    if (form.id) {
      result = await supabase.from("exam_passages").update(payload).eq("id", form.id).select("id");
    } else {
      const nextOrder = rows.reduce((max, r) => Math.max(max, r.sort_order), 0) + 1;
      result = await supabase
        .from("exam_passages")
        .insert({ ...payload, sort_order: nextOrder })
        .select("id");
    }
    setSaving(false);

    if (result.error) return setError(result.error.message);
    if (!result.data || result.data.length === 0) {
      return setError("The passage was not saved. You may not have permission.");
    }

    setNotice(form.id ? "Passage updated." : "Passage added.");
    setForm(null);
    reload();
  };

  const remove = async (row) => {
    if (!window.confirm(`Delete "${row.title}"? This cannot be undone.`)) return;

    setBusy(true);
    setError("");
    setNotice("");
    const { data, error } = await supabase.from("exam_passages").delete().eq("id", row.id).select("id");
    setBusy(false);

    if (error) return setError(error.message);
    if (!data || data.length === 0) return setError("The passage was not deleted. You may not have permission.");

    setNotice("Passage deleted.");
    reload();
  };

  const togglePublished = async (row) => {
    setBusy(true);
    setError("");
    setNotice("");
    const { data, error } = await supabase
      .from("exam_passages")
      .update({ is_published: !row.is_published })
      .eq("id", row.id)
      .select("id");
    setBusy(false);

    if (error) return setError(error.message);
    if (!data || data.length === 0) return setError("The change was not saved. You may not have permission.");

    reload();
  };

  const move = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;

    const reordered = [...rows];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];

    // Renumber 1, 2, 3... and save only the passages whose number changed
    const changes = reordered
      .map((r, i) => ({ id: r.id, order: i + 1, old: r.sort_order }))
      .filter((c) => c.order !== c.old);

    setBusy(true);
    setError("");
    setNotice("");
    const results = await Promise.all(
      changes.map((c) => supabase.from("exam_passages").update({ sort_order: c.order }).eq("id", c.id).select("id"))
    );
    setBusy(false);

    const failed = results.find((r) => r.error || !r.data || r.data.length === 0);
    if (failed) setError(failed.error?.message || "The new order was not saved. You may not have permission.");
    reload();
  };

  const cleanedContent = form ? clean(form.content) : "";
  const preview = form && isGujarati ? transliterate(cleanedContent) : "";
  const wordCount = cleanedContent ? cleanedContent.split(" ").length : 0;
  const inputClass =
    "w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-blue-500";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Exam passages</h1>
          <p className="mt-1 text-gray-500">Passages for timed typing exams. Learners type them against the clock.</p>
        </div>
        {!form && (
          <button
            onClick={openNew}
            className="px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            + Add {isGujarati ? "Gujarati" : "English"} passage
          </button>
        )}
      </div>

      {/* Language tabs */}
      <div className="mt-5 flex gap-2">
        {[
          ["english", "English"],
          ["gujarati", "Gujarati"],
        ].map(([value, label]) => (
          <button
            key={value}
            onClick={() => switchLanguage(value)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border ${
              language === value
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
      {notice && <div className="mt-4 p-3 rounded-lg bg-green-50 text-green-700 text-sm">{notice}</div>}

      {/* Add / edit form */}
      {form && (
        <form onSubmit={save} className="mt-4 bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">{form.id ? "Edit passage" : "New passage"}</h2>

          <div className="grid gap-4 md:grid-cols-[1fr_1fr_140px]">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={`${inputClass} ${isGujarati ? "gu" : ""}`}
                placeholder="Example: Practice passage 3"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Exam</label>
              <input
                list="exam-suggestions"
                value={form.examName}
                onChange={(e) => setForm({ ...form, examName: e.target.value })}
                className={inputClass}
                placeholder="Example: Stenographer"
              />
              <datalist id="exam-suggestions">
                {EXAM_SUGGESTIONS.map((n) => (
                  <option key={n} value={n} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Time (minutes)</label>
              <input
                type="number"
                min={1}
                max={60}
                value={form.minutes}
                onChange={(e) => setForm({ ...form, minutes: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {isGujarati ? "English letters to type (phonetic)" : "Passage to type"}
            </label>
            <textarea
              rows={7}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className={`${inputClass} font-mono`}
              placeholder={isGujarati ? "Example: kem chho. huM majaamaaM chhuM." : "Paste or type the passage here"}
            />
            <p className="mt-1 text-xs text-gray-500">
              {wordCount} {wordCount === 1 ? "word" : "words"}.{" "}
              {isGujarati
                ? "Capital letters are hard sounds: T Th D Dh N L Sh. Capital M gives ં."
                : "Use letters, numbers, spaces and normal punctuation only. Extra spaces and line breaks are removed."}
            </p>
          </div>

          {isGujarati && (
            <div className="rounded-lg bg-gray-50 border border-gray-200 p-4">
              <div className="text-xs font-semibold text-gray-500 uppercase">
                Gujarati preview (this is what learners will see)
              </div>
              <div className="gu mt-1 min-h-[2.5rem] text-xl leading-relaxed text-gray-900">
                {preview || <span className="text-base text-gray-400">Type the letters above…</span>}
              </div>
            </div>
          )}

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
            />
            Published (learners can see this passage)
          </label>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : form.id ? "Save changes" : "Add passage"}
            </button>
            <button
              type="button"
              onClick={() => setForm(null)}
              className="px-5 py-2 border border-gray-300 text-sm font-medium rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Passage list */}
      <div className="mt-4 bg-white border border-gray-200 rounded-xl overflow-hidden">
        {rows.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">{loading ? "Loading..." : "No passages yet. Add the first one."}</p>
        ) : (
          <div className={`overflow-x-auto ${loading ? "opacity-60" : ""}`}>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium w-10">#</th>
                  <th className="px-4 py-2.5 font-medium">Title</th>
                  <th className="px-4 py-2.5 font-medium">Exam</th>
                  <th className="px-4 py-2.5 font-medium">Text</th>
                  <th className="px-4 py-2.5 font-medium">Words</th>
                  <th className="px-4 py-2.5 font-medium">Time</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium">Order</th>
                  <th className="px-4 py-2.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.id} className="border-t border-gray-100">
                    <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{r.title}</td>
                    <td className="px-4 py-3 text-gray-600">{r.exam_name}</td>
                    <td className={`px-4 py-3 text-gray-600 max-w-[16rem] truncate ${isGujarati ? "gu" : ""}`}>
                      {r.text_content}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{r.text_content.split(" ").length}</td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {Math.round(r.duration_seconds / 60)} min
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          r.is_published ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {r.is_published ? "Published" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button
                        onClick={() => move(i, -1)}
                        disabled={busy || i === 0}
                        className="px-2 py-1 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-40"
                        aria-label="Move up"
                      >
                        ↑
                      </button>{" "}
                      <button
                        onClick={() => move(i, 1)}
                        disabled={busy || i === rows.length - 1}
                        className="px-2 py-1 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-40"
                        aria-label="Move down"
                      >
                        ↓
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                      <button
                        onClick={() => openEdit(r)}
                        disabled={busy}
                        className="px-3 py-1.5 text-xs font-medium border border-blue-300 text-blue-600 rounded-md hover:bg-blue-50 disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => togglePublished(r)}
                        disabled={busy}
                        className="px-3 py-1.5 text-xs font-medium border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-50"
                      >
                        {r.is_published ? "Hide" : "Show"}
                      </button>
                      <button
                        onClick={() => remove(r)}
                        disabled={busy}
                        className="px-3 py-1.5 text-xs font-medium border border-red-300 text-red-600 rounded-md hover:bg-red-50 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}