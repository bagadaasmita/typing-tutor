import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../store/authStore";

export default function AdminRoute({ children }) {
  const { user, role, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="py-24 text-center text-gray-500">Loading admin panel...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (role !== "admin" || profile?.status === "disabled") {
    return <Navigate to="/" replace />;
  }

  return children;
}
