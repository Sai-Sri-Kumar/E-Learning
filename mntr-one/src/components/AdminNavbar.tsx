import { useAdminAuth } from "../contexts/AdminAuthContext"  ;

export default function AdminNavbar() {
  const { admin, logout } = useAdminAuth();

  return (
    <header className="flex h-14 items-center justify-between border-b px-4">
        <div>
            <h1 className="text-3xl font-semibold">mntr.</h1>
        </div>
      <div className="flex items-center justify-center gap-3">
          <span className="font-medium">Welcome, {admin?.email}</span>
          <button
            onClick={logout}
            className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
          >
            Logout
          </button>
      </div>
    </header>
  );
}
