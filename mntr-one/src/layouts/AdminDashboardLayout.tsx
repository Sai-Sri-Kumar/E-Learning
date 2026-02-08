import { Outlet } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar";
import AdminSidebar from "../components/AdminSidebar";
function AdminDashboardLayout() {
  return (
    <div className="flex h-screen w-full flex-col">

        <div className="w-full h-14">
            <AdminNavbar />
        </div>
        <div className="flex  h-[calc(100vh-3.5rem)] w-full">
            <AdminSidebar />
            <main className="w-full h-[calc(100vh-3.5rem)] overflow-hidden">
                <Outlet />
            </main>
        </div>     
    </div>
  );
}

export default AdminDashboardLayout;
