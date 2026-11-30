import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../store/authStore";

const items = [
  { to: "/admin", label: "Dashboard", icon: "📊", end: true },
  { to: "/admin/users", label: "Users", icon: "👥" },
  { to: "/admin/lessons", label: "Lessons", icon: "📚" },
  { to: "/admin/exams", label: "Exam passages", icon: "📝" },
  { to: "/admin/results", label: "Results", icon: "📈" },
];

export default function AdminLayout() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const name = profile?.full_name || user?.email;

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
      isActive ? "bg-blue-600 text-white" : "text-gray-300 hover:bg-gray-800"
    }`;

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      {/* Sidebar (becomes a top bar on small screens) */}
      <aside className="bg-gray-900 lg:w-60 lg:h-screen lg:sticky lg:top-0 lg:flex lg:flex-col">
        <div className="px-4 py-4 text-white font-bold text-lg">
          Typing Tutor <span className="text-blue-400">Admin</span>
        </div>

        <nav className="px-2 pb-3 flex lg:flex-col gap-1 overflow-x-auto">
          {items.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.end} className={linkClass}>
              <span>{it.icon}</span>
              {it.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:block mt-auto p-3 border-t border-gray-800">
          <Link to="/" className="text-sm text-gray-400 hover:text-white">
            ← View website
          </Link>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 min-w-0">
        <header className="bg-white border-b border-gray-200 px-4 h-14 flex items-center justify-between">
          <span className="text-sm text-gray-500 truncate">
            Signed in as <b className="text-gray-800">{name}</b>
          </span>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-sm text-gray-600 hover:text-blue-600 lg:hidden">
              Website
            </Link>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-sm font-medium border border-gray-300 rounded-md hover:bg-gray-100"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}