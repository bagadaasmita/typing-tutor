import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../store/authStore";

const PAGE_SIZE = 15;

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function AdminUsers() {
  const me = useAuth((s) => s.user);

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);

  // "loading" is true until the data for the current filters has arrived
  const key = `${query}|${roleFilter}|${page}|${reloadKey}`;
  const loading = loadedKey !== key;

  // Wait 400 ms after the admin stops typing, then search
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(0);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  // Load one page of users
  useEffect(() => {
    let active = true;

    async function load() {
      try {
        let q = supabase
          .from("profiles")
          .select("id, full_name, email, phone, role, created_at", { count: "exact" })
          .order("created_at", { ascending: false })
          .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

        if (roleFilter !== "all") q = q.eq("role", roleFilter);

        // Remove characters that would break the search filter
        const term = query.replace(/[,()%*\\]/g, " ").trim();
        if (term) {
          q = q.or(`full_name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`);
        }

        const { data, count, error } = await q;
        if (!active) return;

        if (error) {
          setError(error.message);
          setRows([]);
          setTotal(0);
        } else {
          setError("");
          setRows(data);
          setTotal(count ?? 0);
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
  }, [key, page, query, roleFilter]);

  const changeRole = async (person) => {
    const makeAdmin = person.role !== "admin";
    const who = person.full_name || person.email;
    const ok = window.confirm(
      makeAdmin
        ? `Make ${who} an admin? They will be able to manage the whole site.`
        : `Remove admin access from ${who}?`
    );
    if (!ok) return;

    setBusyId(person.id);
    setNotice("");
    setError("");

    const newRole = makeAdmin ? "admin" : "user";
    const { data, error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", person.id)
      .select("id, role");

    setBusyId(null);

    if (error) return setError(error.message);
    if (!data || data.length === 0) {
      return setError("The change was not saved. You may not have permission.");
    }

    setRows((list) => list.map((p) => (p.id === person.id ? { ...p, role: newRole } : p)));
    setNotice(`${who} is now ${makeAdmin ? "an admin" : "a regular user"}.`);
  };

  const from = total === 0 ? 0 : page * PAGE_SIZE + 1;
  const to = Math.min((page + 1) * PAGE_SIZE, total);
  const hasNext = (page + 1) * PAGE_SIZE < total;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="mt-1 text-gray-500">Everyone who has registered, and who can manage the site.</p>
        </div>
        <button
          onClick={() => setReloadKey((k) => k + 1)}
          disabled={loading}
          className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-60"
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* Search and filter */}
      <div className="mt-5 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email or phone"
          className="flex-1 min-w-[220px] border border-gray-300 rounded-lg px-4 py-2 bg-white focus:outline-none focus:border-blue-500"
        />
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(0);
          }}
          className="border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-blue-500"
        >
          <option value="all">All roles</option>
          <option value="admin">Admins</option>
          <option value="user">Regular users</option>
        </select>
      </div>

      {error && <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
      {notice && <div className="mt-4 p-3 rounded-lg bg-green-50 text-green-700 text-sm">{notice}</div>}

      <div className="mt-4 bg-white border border-gray-200 rounded-xl overflow-hidden">
        {rows.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">{loading ? "Loading..." : "No users found."}</p>
        ) : (
          <div className={`overflow-x-auto ${loading ? "opacity-60" : ""}`}>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Name</th>
                  <th className="px-4 py-2.5 font-medium">Email</th>
                  <th className="px-4 py-2.5 font-medium">Phone</th>
                  <th className="px-4 py-2.5 font-medium">Role</th>
                  <th className="px-4 py-2.5 font-medium">Joined</th>
                  <th className="px-4 py-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const isMe = p.id === me?.id;
                  return (
                    <tr key={p.id} className="border-t border-gray-100">
                      <td className="px-4 py-3 text-gray-900">
                        {p.full_name || "—"}
                        {isMe && <span className="ml-2 text-xs text-gray-400">(you)</span>}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{p.email || "—"}</td>
                      <td className="px-4 py-3 text-gray-600">{p.phone || "—"}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            p.role === "admin" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {p.role === "admin" ? "Admin" : "User"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{p.created_at ? formatDate(p.created_at) : "—"}</td>
                      <td className="px-4 py-3 text-right">
                        {isMe ? (
                          <span className="text-xs text-gray-400">Can't change yourself</span>
                        ) : (
                          <button
                            onClick={() => changeRole(p)}
                            disabled={busyId === p.id}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md border disabled:opacity-60 ${
                              p.role === "admin"
                                ? "border-red-300 text-red-600 hover:bg-red-50"
                                : "border-blue-300 text-blue-600 hover:bg-blue-50"
                            }`}
                          >
                            {busyId === p.id ? "Saving..." : p.role === "admin" ? "Remove admin" : "Make admin"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-gray-100 text-sm text-gray-600">
          <span>
            {total === 0 ? "0 users" : `Showing ${from}–${to} of ${total}`}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0 || loading}
              className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              ← Previous
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={!hasNext || loading}
              className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}