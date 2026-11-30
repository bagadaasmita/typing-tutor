import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../store/authStore";

const navItems = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/english-lessons", label: "English Lessons" },
  { to: "/admin/gujarati-lessons", label: "Gujarati Lessons" },
  { to: "/admin/exams", label: "Typing Exams" },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const { profile, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-slate-50 md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-slate-200 bg-slate-900 px-4 py-4 text-white md:min-h-screen md:border-b-0 md:border-r">
        <div className="mb-5 flex items-center justify-between md:block">
          <NavLink to="/" className="text-lg font-bold text-white">Typing Tutor</NavLink>
          <span className="text-xs text-slate-400 md:block md:mt-1">Admin Panel</span>
        </div>

        <nav className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3 py-2 text-sm ${isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800"}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 hidden border-t border-slate-700 pt-4 md:block">
          <p className="truncate text-sm font-medium">{profile?.full_name || "Admin"}</p>
          <button type="button" onClick={handleLogout} className="mt-3 text-sm text-slate-300 hover:text-white">
            Logout
          </button>
        </div>
      </aside>

      <main className="min-w-0 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
