import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../store/authStore";

export default function AdminLogin() {
  const navigate = useNavigate();
  const profile = useAuth((s) => s.profile);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Already logged in as an admin: go straight to the panel
  if (profile?.role === "admin") return <Navigate to="/admin" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) return setError("Please enter your email and password.");

    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setLoading(false);
      return setError(error.message);
    }

    // Logged in, but is this account an admin?
    const { data: row, error: roleError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();

    if (roleError || row?.role !== "admin") {
      await supabase.auth.signOut();
      setLoading(false);
      return setError("This account does not have admin access.");
    }

    setLoading(false);
    navigate("/admin");
  };

  const inputClass =
    "w-full border border-gray-600 bg-gray-900 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500";

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-white font-bold text-2xl">
            Typing Tutor <span className="text-blue-400">Admin</span>
          </div>
          <p className="mt-1 text-sm text-gray-400">Sign in to manage the website</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6">
          {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Admin email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="admin@example.com"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                placeholder="Your password"
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Checking..." : "Log in to Admin"}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-sm">
          <Link to="/" className="text-gray-400 hover:text-white">
            ← Back to the website
          </Link>
        </p>
      </div>
    </div>
  );
}