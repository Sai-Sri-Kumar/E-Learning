import { Routes, Route, Navigate } from "react-router-dom";
import { AdminAuthProvider } from "./contexts/AdminAuthContext";

import AdminProtectedRoute from "./guards/AdminProtectedRoute";
import AdminPublicRoute from "./guards/AdminPublicRoute";

import AdminDashboardLayout from "./layouts/AdminDashboardLayout";

import Courses from "./components/Courses";
import CreateCourse from "./components/CreateCourse";
import EditCourse from "./components/EditCourse";
import Accounts from "./components/Accounts";
import AdminLogin from "./pages/AdminLogin";
import HomePage from "./pages/HomePage";
import "../styles/globals.css";

function App() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />

        {/* PUBLIC */}
        <Route element={<AdminPublicRoute />}>
          <Route path="/admin/login" element={<AdminLogin />} />
        </Route>

        {/* PROTECTED */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminDashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<div>Dashboard</div>} />

            <Route path="courses">
              <Route index element={<Courses />} />
              <Route path="create" element={<CreateCourse />} />
              <Route path="edit/:id" element={<EditCourse />} />
            </Route>

            <Route path="accounts" element={<Accounts />} />
          </Route>
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </AdminAuthProvider>
  );
}


export default App;
