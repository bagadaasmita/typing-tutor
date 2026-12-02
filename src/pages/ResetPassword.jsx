import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function ResetPassword() {
  // "checking" -> "ready" (a valid reset link was opened) or "invalid"
  const [status, setStatus] = useState("checking");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    // Supabase reads the reset link in the address bar and creates a temporary session
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setStatus(data.session ? "ready" : "invalid");
      setEmail(data.session?.user?.email ?? "");
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session)) setStatus("ready");
      if (session?.user?.email) setEmail(session.user.email);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirm) return setError("The two passwords do not match.");
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) return setError(err.message);
    setDone(true);
  };

  const input =
    "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none";
  const readonlyInput = "mt-1 w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 text-gray-700";

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Choose a new password</h1>

        {status === "checking" && <p className="mt-4 text-sm text-gray-600">Checking your reset link…</p>}

        {status === "invalid" && (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-red-600">This reset link is invalid or has expired.</p>
            <Link to="/forgot-password" className="inline-block font-medium text-blue-600 hover:underline">
              Request a new link
            </Link>
          </div>
        )}

        {status === "ready" && done && (
          <div className="mt-4 space-y-4">
            <div role="status" className="rounded-lg bg-green-700 px-4 py-3 text-sm text-white">
              Your password has been updated. You are signed in.
            </div>
            <Link
              to="/"
              className="inline-block rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
            >
              Go to home
            </Link>
          </div>
        )}

        {status === "ready" && !done && (
          <form onSubmit={submit} className="mt-4 space-y-4">
            {email && (
              <label className="block text-sm font-medium text-gray-700">
                Email
                <input type="email" value={email} readOnly autoComplete="username" className={readonlyInput} />
              </label>
            )}
            <label className="block text-sm font-medium text-gray-700">
              New password
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={input}
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Confirm new password
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={input}
              />
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {busy ? "Saving…" : "Update password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}