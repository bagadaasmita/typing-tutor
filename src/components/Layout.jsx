import { Link, Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { useAuth } from "../store/authStore";

export default function Layout() {
  const profile = useAuth((s) => s.profile);

  return (
    <div className="min-h-screen flex flex-col">
      {profile?.role === "admin" && (
        <div className="bg-gray-900 text-gray-100 text-sm text-center py-1.5">
          Signed in as admin ·{" "}
          <Link to="/admin" className="underline font-medium hover:text-white">
            Open Admin Panel
          </Link>
        </div>
      )}
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}