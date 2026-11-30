import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

const emptyValues = (fields) =>
  fields.reduce(
    (values, field) => ({
      ...values,
      [field.name]: field.type === "number" ? 0 : "",
    }),
    { is_active: true }
  );

export default function AdminContentManager({ title, table, fields }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(() => emptyValues(fields));
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadItems = async () => {
    const { data, error: loadError } = await supabase
      .from(table)
      .select("*")
      .order("display_order", { ascending: true });
    if (loadError) setError(loadError.message);
    else setItems(data || []);
  };

  useEffect(() => {
    let active = true;

    const fetchItems = async () => {
      const { data, error: loadError } = await supabase
        .from(table)
        .select("*")
        .order("display_order", { ascending: true });
      if (!active) return;
      if (loadError) setError(loadError.message);
      else setItems(data || []);
    };

    fetchItems();
    return () => { active = false; };
  }, [table]);

  const openCreate = () => {
    setForm(emptyValues(fields));
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setForm(fields.reduce((values, field) => ({ ...values, [field.name]: item[field.name] ?? "" }), { is_active: item.is_active }));
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: event.target.type === "number" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    let result;
    if (editingId) {
      result = await supabase.from(table).update(form).eq("id", editingId);
    } else {
      result = await supabase.from(table).insert(form);
    }

    setSaving(false);
    if (result.error) setError(result.error.message);
    else {
      setShowForm(false);
      setEditingId(null);
      await loadItems();
    }
  };

  const toggleActive = async (item) => {
    const { error: updateError } = await supabase
      .from(table)
      .update({ is_active: !item.is_active })
      .eq("id", item.id);
    if (updateError) setError(updateError.message);
    else loadItems();
  };

  const deleteItem = async (item) => {
    if (!window.confirm(`Delete "${item.title || item.name}"?`)) return;
    const { error: deleteError } = await supabase.from(table).delete().eq("id", item.id);
    if (deleteError) setError(deleteError.message);
    else loadItems();
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <button type="button" onClick={openCreate} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          Add new
        </button>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">{editingId ? "Edit item" : "Create item"}</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {fields.map((field) => (
              <label key={field.name} className="text-sm font-medium text-slate-700">
                {field.label}
                {field.type === "textarea" ? (
                  <textarea
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    required={field.required}
                    rows={4}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                  />
                ) : field.type === "select" ? (
                  <select
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    required={field.required}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                  >
                    {field.options.map((option) => <option key={option}>{option}</option>)}
                  </select>
                ) : (
                  <input
                    type={field.type || "text"}
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    required={field.required}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                  />
                )}
              </label>
            ))}
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))}
            />
            Active
          </label>
          <div className="mt-5 flex gap-3">
            <button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
              {saving ? "Saving..." : "Save"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <article key={item.id} className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="min-w-0">
              <h2 className="font-bold text-slate-900">{item.title || item.name}</h2>
              <p className="mt-1 text-sm text-slate-500">
                {item.level || item.language || "Typing exam"} · Order {item.display_order}
              </p>
              <p className={`mt-2 text-xs font-medium ${item.is_active ? "text-green-600" : "text-slate-400"}`}>
                {item.is_active ? "Active" : "Hidden"}
              </p>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => toggleActive(item)} className="rounded border border-slate-300 px-3 py-1.5 text-sm">
                {item.is_active ? "Hide" : "Activate"}
              </button>
              <button type="button" onClick={() => openEdit(item)} className="rounded border border-blue-300 px-3 py-1.5 text-sm text-blue-700">
                Edit
              </button>
              <button type="button" onClick={() => deleteItem(item)} className="rounded border border-red-300 px-3 py-1.5 text-sm text-red-700">
                Delete
              </button>
            </div>
          </article>
        ))}
        {!items.length && !error && <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">No items found.</p>}
      </div>
    </div>
  );
}
