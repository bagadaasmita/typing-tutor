import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../store/authStore";

export default function AdminRoute({ children }) {
  const { user, profile, loading, profileReady } = useAuth();

  // Wait until we know who the user is and what role they have
  if (loading || !profileReady) {
    return <div className="py-24 text-center text-gray-500">Checking access...</div>;
  }

  // Not logged in: open the login page on the Admin tab
  if (!user) {
    return <Navigate to="/login" replace state={{ from: "/admin", role: "admin" }} />;
  }

  // Logged in but not an admin
  if (profile?.role !== "admin") {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Access denied</h1>
        <p className="mt-2 text-gray-600">This area is for administrators only.</p>
        <Link to="/" className="inline-block mt-6 px-5 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
          Back to the website
        </Link>
      </div>
    );
  }

  return children;
}