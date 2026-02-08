import { Navigate, Outlet } from "react-router-dom";
import { useAdminAuth } from "../contexts/AdminAuthContext";

export default function AdminPublicRoute() {
  const { admin, loading } = useAdminAuth();

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  if (admin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet />;
}
