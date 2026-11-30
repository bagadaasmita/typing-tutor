import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

function StatCard({ icon, label, value, hint }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="text-2xl">{icon}</div>
      <div className="mt-3 text-3xl font-bold text-gray-900">{value ?? "—"}</div>
      <div className="text-sm text-gray-600">{label}</div>
      {hint && <div className="mt-1 text-xs text-gray-400">{hint}</div>}
    </div>
  );
}

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: null,
    newUsers: null,
    admins: null,
    sessions: null,
    english: null,
    gujarati: null,
  });
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        const count = { count: "exact", head: true };

        const [u, n, a, s, en, gu, r] = await Promise.all([
          supabase.from("profiles").select("*", count),
          supabase.from("profiles").select("*", count).gte("created_at", weekAgo),
          supabase.from("profiles").select("*", count).eq("role", "admin"),
          supabase.from("results").select("*", count),
          supabase.from("lessons").select("*", count).eq("language", "english"),
          supabase.from("lessons").select("*", count).eq("language", "gujarati"),
          supabase
            .from("profiles")
            .select("id, full_name, email, phone, created_at")
            .order("created_at", { ascending: false })
            .limit(5),
        ]);

        if (!active) return;

        setStats({
          users: u.error ? null : u.count,
          newUsers: n.error ? null : n.count,
          admins: a.error ? null : a.count,
          sessions: s.error ? null : s.count,
          english: en.error ? null : en.count,
          gujarati: gu.error ? null : gu.count,
        });
        setRecent(r.data ?? []);

        const firstError = [u, n, a, s, en, gu, r].find((x) => x.error);
        setError(firstError ? firstError.error.message : "");
      } catch (e) {
        if (active) setError(e.message || "Could not reach Supabase.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const refresh = () => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  const lessonTotal = stats.english === null || stats.gujarati === null ? null : stats.english + stats.gujarati;

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-gray-500">A quick look at how the platform is doing.</p>
        </div>
        <button
          onClick={refresh}
          disabled={loading}
          className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-60"
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
          Some numbers could not be loaded: {error}
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon="👥" label="Total users" value={stats.users} />
        <StatCard icon="🆕" label="New this week" value={stats.newUsers} hint="Last 7 days" />
        <StatCard icon="🛡️" label="Admins" value={stats.admins} />
        <StatCard
          icon="📚"
          label="Lessons"
          value={lessonTotal}
          hint={lessonTotal === null ? undefined : `${stats.english} English · ${stats.gujarati} Gujarati`}
        />
        <StatCard icon="⌨️" label="Typing sessions" value={stats.sessions} hint="Saved results" />
      </div>

      <div className="mt-8 bg-white border border-gray-200 rounded-xl">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Newest members</h2>
        </div>

        {recent.length === 0 ? (
          <p className="p-5 text-sm text-gray-500">{loading ? "Loading..." : "No users yet."}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th className="px-5 py-2 font-medium">Name</th>
                  <th className="px-5 py-2 font-medium">Email</th>
                  <th className="px-5 py-2 font-medium">Phone</th>
                  <th className="px-5 py-2 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((p) => (
                  <tr key={p.id} className="border-t border-gray-100">
                    <td className="px-5 py-3 text-gray-900">{p.full_name || "—"}</td>
                    <td className="px-5 py-3 text-gray-600">{p.email || "—"}</td>
                    <td className="px-5 py-3 text-gray-600">{p.phone || "—"}</td>
                    <td className="px-5 py-3 text-gray-600">{p.created_at ? formatDate(p.created_at) : "—"}</td>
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