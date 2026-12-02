import { Routes, Route } from "react-router-dom";
import AdminRoute from "./AdminRoute";
import AdminLayout from "./AdminLayout";
import AdminDashboard from "./AdminDashboard";
import AdminUsers from "./AdminUsers";
import AdminLessons from "./AdminLessons";
import AdminExams from "./AdminExams";
import AdminResults from "./AdminResults";
import AdminPlaceholder from "./AdminPlaceholder";

export default function AdminApp() {
  return (
    <AdminRoute>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="lessons" element={<AdminLessons />} />
          <Route path="exams" element={<AdminExams />} />
          <Route path="results" element={<AdminResults />} />
          <Route path="*" element={<AdminPlaceholder title="Page not found" />} />
        </Route>
      </Routes>
    </AdminRoute>
  );
}