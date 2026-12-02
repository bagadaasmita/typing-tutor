import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  // "user" or "admin". Coming from the admin area opens the Admin tab.
  const [mode, setMode] = useState(location.state?.role === "admin" ? "admin" : "user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isAdmin = mode === "admin";

  const switchMode = (next) => {
    setMode(next);
    setError("");
  };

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

    // Admin login: the account must have the admin role
    if (isAdmin) {
      const { data: row, error: roleError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (roleError || row?.role !== "admin") {
        await supabase.auth.signOut();
        setLoading(false);
        return setError("This account does not have admin access. Use the User tab to log in as a learner.");
      }

      setLoading(false);
      return navigate("/admin");
    }

    setLoading(false);
    navigate(redirectTo);
  };

  const inputClass =
    "w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500";

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
        {/* Choose how to log in */}
        <div className="grid grid-cols-2 gap-2">
          {[
            ["user", "Login as User"],
            ["admin", "Login as Admin"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => switchMode(value)}
              className={`px-3 py-2 rounded-lg text-sm font-medium border ${
                mode === value
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <h1 className="mt-6 text-2xl font-bold text-gray-900">{isAdmin ? "Admin login" : "Welcome back"}</h1>
        <p className="text-gray-500 mt-1">
          {isAdmin ? "Sign in to manage users, lessons and exams." : "Log in to continue practising."}
        </p>

        {error && <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {isAdmin ? "Admin email" : "Email Address"}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder={isAdmin ? "admin@example.com" : "you@example.com"}
              autoComplete="username"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="Your password"
              autoComplete="current-password"
            />
            <div className="mt-2 text-right">
              <Link to="/forgot-password" className="text-sm font-medium text-blue-600 hover:underline">
                Forgot password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Logging in..." : isAdmin ? "Log In as Admin" : "Log In"}
          </button>
        </form>

        {isAdmin ? (
          <p className="mt-6 text-sm text-center text-gray-500">Admin access is given by an existing administrator.</p>
        ) : (
          <p className="mt-6 text-sm text-center text-gray-600">
            New here?{" "}
            <Link to="/register" state={location.state} className="text-blue-600 font-medium hover:underline">
              Create an account
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}