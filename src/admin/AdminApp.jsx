import { Routes, Route } from "react-router-dom";
import AdminRoute from "./AdminRoute";
import AdminLayout from "./AdminLayout";
import AdminDashboard from "./AdminDashboard";
import AdminUsers from "./AdminUsers";
import LessonsManager from "./LessonsManager";
import ExamPassagesManager from "./ExamPassagesManager";
import AdminPlaceholder from "./AdminPlaceholder";

// The Results page is optional: it is used only if the file src/admin/AdminResults.jsx exists
const optional = import.meta.glob("./AdminResults.jsx", { eager: true });
const AdminResults = optional["./AdminResults.jsx"]?.default;

export default function AdminApp() {
  return (
    <AdminRoute>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="lessons" element={<LessonsManager />} />
          <Route path="exams" element={<ExamPassagesManager />} />
          <Route
            path="results"
            element={AdminResults ? <AdminResults /> : <AdminPlaceholder title="Results" />}
          />
          <Route path="*" element={<AdminPlaceholder title="Page not found" />} />
        </Route>
      </Routes>
    </AdminRoute>
  );
}