import { Routes, Route } from "react-router-dom";
import AdminRoute from "./AdminRoute";
import AdminLayout from "./AdminLayout";
import AdminDashboard from "./AdminDashboard";
import AdminUsers from "./AdminUsers";
import LessonsManager from "./LessonsManager";
import ExamPassagesManager from "./ExamPassagesManager";
import AdminPlaceholder from "./AdminPlaceholder";

export default function AdminApp() {
  return (
    <AdminRoute>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="lessons" element={<LessonsManager />} />
          <Route path="exams" element={<ExamPassagesManager />} />
          <Route path="results" element={<AdminPlaceholder title="Results" />} />
          <Route path="*" element={<AdminPlaceholder title="Page not found" />} />
        </Route>
      </Routes>
    </AdminRoute>
  );
}
