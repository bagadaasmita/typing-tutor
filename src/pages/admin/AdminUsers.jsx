import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  const loadUsers = async () => {
    const { data, error: loadError } = await supabase
      .from("profiles")
      .select("id, full_name, phone, role, status, created_at")
      .order("created_at", { ascending: false });
    if (loadError) setError(loadError.message);
    else setUsers(data || []);
  };

  useEffect(() => {
    let active = true;

    const fetchUsers = async () => {
      const { data, error: loadError } = await supabase
        .from("profiles")
        .select("id, full_name, phone, role, status, created_at")
        .order("created_at", { ascending: false });
      if (!active) return;
      if (loadError) setError(loadError.message);
      else setUsers(data || []);
    };

    fetchUsers();
    return () => { active = false; };
  }, []);

  const updateUser = async (id, values) => {
    setError("");
    const { error: updateError } = await supabase
      .from("profiles")
      .update(values)
      .eq("id", id);
    if (updateError) setError(updateError.message);
    else loadUsers();
  };

  const filtered = users.filter((user) =>
    `${user.full_name || ""} ${user.phone || ""}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Users</h1>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search name or phone"
        className="mt-5 w-full max-w-md rounded-lg border border-slate-300 px-3 py-2"
      />
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
              <th className="p-3">Joined</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((user) => (
              <tr key={user.id} className="border-b last:border-0">
                <td className="p-3">{user.full_name || "-"}</td>
                <td className="p-3">{user.phone || "-"}</td>
                <td className="p-3">
                  <select
                    value={user.role || "student"}
                    onChange={(event) => updateUser(user.id, { role: event.target.value })}
                    className="rounded border border-slate-300 px-2 py-1"
                  >
                    <option value="student">Student</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="p-3">
                  <select
                    value={user.status || "active"}
                    onChange={(event) => updateUser(user.id, { status: event.target.value })}
                    className="rounded border border-slate-300 px-2 py-1"
                  >
                    <option value="active">Active</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </td>
                <td className="p-3">{user.created_at ? new Date(user.created_at).toLocaleDateString() : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
