import { Route, Routes } from "react-router-dom";
import AdminRoute from "./AdminRoute";
import AdminLayout from "./AdminLayout";
import AdminDashboard from "./AdminDashboard";
import AdminUsers from "./AdminUsers";
import AdminPlaceholder from "./AdminPlaceholder";
import AdminLogin from "./AdminLogin";
import AdminContentManager from "../pages/admin/AdminContentManager";

export default function AdminApp() {
  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />

      <Route element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route
          path="lessons"
          element={
            <AdminContentManager
              title="English Lessons"
              table="english_lessons"
              fields={[
                { name: "title", label: "Lesson title", required: true },
                { name: "level", label: "Level", type: "select", options: ["Beginner", "Intermediate", "Advanced"], required: true },
                { name: "text", label: "Practice text", type: "textarea", required: true },
                { name: "display_order", label: "Display order", type: "number", required: true },
              ]}
            />
          }
        />
        <Route
          path="exams"
          element={
            <AdminContentManager
              title="Typing Exams"
              table="exams"
              fields={[
                { name: "name", label: "Exam name", required: true },
                { name: "subtitle", label: "Subtitle", required: true },
                { name: "language", label: "Language", required: true },
                { name: "speed", label: "Required speed" },
                { name: "duration", label: "Duration" },
                { name: "marks", label: "Marks" },
                { name: "passing", label: "Passing" },
                { name: "description", label: "Description", type: "textarea", required: true },
                { name: "passage", label: "Practice passage", type: "textarea", required: true },
                { name: "display_order", label: "Display order", type: "number", required: true },
              ]}
            />
          }
        />
        <Route path="results" element={<AdminPlaceholder title="Results" />} />
        <Route path="*" element={<AdminPlaceholder title="Page not found" />} />
      </Route>
    </Routes>
  );
}