import { getAvatarUrl } from "@/lib/utils";
import { useEffect, useState } from "react";

/* ----------------------------------
   CONSTANTS & TYPES
----------------------------------- */
const COURSES = [
  "Data Structures",
  "Algorithms",
  "Operating Systems",
  "DBMS",
  "Computer Networks",
  "React",
  "Node.js",
  "System Design",
];

type Role = "admin" | "instructor";

type User = {
  id: string;
  email: string;
  role: Role;
  courses?: string[];
};

/* ---------- Loader ---------- */
function Spinner() {
  return (
    <div className="flex items-center justify-center py-6">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-black" />
    </div>
  );
}

/* ==================================
   COMPONENT
================================== */
function Accounts() {
  /* ---------- list ---------- */
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  /* ---------- create ---------- */
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<Role>("instructor");
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* ---------- edit ---------- */
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editRole, setEditRole] = useState<Role>("instructor");
  const [editCourses, setEditCourses] = useState<string[]>([]);
  const [editLoading, setEditLoading] = useState(false);

  /* ---------- delete popup ---------- */
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  /* ---------- fetch users ---------- */
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/users", {
          credentials: "include",
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.message || "Failed to fetch users");
          return;
        }

        setUsers(data.users);
      } catch {
        setError("Failed to load users");
      } finally {
        setLoadingUsers(false);
      }
    })();
  }, []);

  /* ---------- helpers ---------- */
  const toggleCourse = (course: string) => {
    setSelectedCourses((prev) =>
      prev.includes(course)
        ? prev.filter((c) => c !== course)
        : [...prev, course]
    );
  };

  /* ---------- create user ---------- */
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (role === "instructor" && selectedCourses.length === 0) {
      setError("Select at least one course");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/create", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          role,
          courses: role === "instructor" ? selectedCourses : [],
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to create user");
        return;
      }

      setUsers((prev) => [data.user, ...prev]);

      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setRole("instructor");
      setSelectedCourses([]);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- delete ---------- */
  const openDelete = (user: User) => {
    setDeleteUser(user);
  };

  const confirmDelete = async () => {
    if (!deleteUser) return;

    setDeleteLoading(true);

    try {
      const res = await fetch(`/api/admin/users/${deleteUser.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!res.ok) {
        alert("Delete failed");
        return;
      }

      setUsers((prev) => prev.filter((u) => u.id !== deleteUser.id));
      setDeleteUser(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  /* ---------- edit ---------- */
  const openEdit = (user: User) => {
    setEditingUser(user);
    setEditRole(user.role);
    setEditCourses(user.courses || []);
  };

  const handleUpdate = async () => {
    if (!editingUser) return;

    if (editRole === "instructor" && editCourses.length === 0) {
      alert("Select at least one course");
      return;
    }

    setEditLoading(true);

    try {
      const res = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: editRole,
          courses: editRole === "instructor" ? editCourses : [],
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Update failed");
        return;
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === editingUser.id ? data.user : u))
      );

      setEditingUser(null);
    } finally {
      setEditLoading(false);
    }
  };

  /* ==================================
     UI
  ================================== */
  return (
    <div className="flex h-full gap-6 p-4">
      {/* ---------- USERS TABLE ---------- */}
      <div className="flex-[2]">
        <h2 className="mb-3 text-xl font-semibold">Accounts</h2>

        <div className="rounded-lg border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-3 py-2 text-left text-sm">#</th>
                <th className="px-3 py-2 text-left text-sm">Email</th>
                <th className="px-3 py-2 text-left text-sm">Role</th>
                <th className="px-3 py-2 text-left text-sm">Courses</th>
                <th className="px-3 py-2 text-left text-sm">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loadingUsers ? (
                <tr>
                  <td colSpan={5}>
                    <Spinner />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-4">
                    No users found
                  </td>
                </tr>
              ) : (
                users.map((u, i) => (
                  <tr key={u.id} className="border-t">
                    <td className="px-3 py-3 text-sm">{i + 1}</td>
                    <td className="px-3 py-3 text-sm">
                      <div className="flex items-center gap-2">
                        <img
                          src={getAvatarUrl(u.email)}
                          className="h-6 w-6 rounded-sm"
                        />
                        {u.email}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-sm capitalize">{u.role}</td>
                    <td className="px-3 py-3 text-sm text-gray-600">
                      {u.courses?.join(", ") || "—"}
                    </td>
                    <td className="px-3 py-3 text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(u)}
                          className="text-blue-600"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => openDelete(u)}
                          className="text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ---------- CREATE ---------- */}
      <div className="flex-1">
        <h2 className="mb-3 text-xl font-semibold">Create Account</h2>

        <form onSubmit={handleCreate} className="space-y-4 border p-4 rounded-lg">
          <input
            placeholder="Email"
            className="w-full border px-3 py-2 rounded-md text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full border px-3 py-2 rounded-md text-sm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Confirm Password"
            className="w-full border px-3 py-2 rounded-md text-sm"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <select
            className="w-full border px-3 py-2 rounded-md text-sm"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            <option value="instructor">Instructor</option>
            <option value="admin">Admin</option>
          </select>

          {role === "instructor" && (
            <div className="flex flex-wrap gap-2">
              {COURSES.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => toggleCourse(c)}
                  className={`px-3 py-1 rounded-full text-sm border ${
                    selectedCourses.includes(c)
                      ? "bg-black text-white"
                      : "bg-gray-100"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            disabled={loading}
            className="w-full bg-black text-white py-2 rounded-md"
          >
            {loading ? "Creating..." : "Create"}
          </button>
        </form>
      </div>

      {/* ---------- EDIT MODAL ---------- */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white w-[400px] rounded-lg p-4 space-y-4">
            <h3 className="text-lg font-semibold">Edit User</h3>

            <select
              className="w-full border px-3 py-2 rounded-md text-sm"
              value={editRole}
              onChange={(e) => setEditRole(e.target.value as Role)}
            >
              <option value="admin">Admin</option>
              <option value="instructor">Instructor</option>
            </select>

            {editRole === "instructor" && (
              <div className="flex flex-wrap gap-2">
                {COURSES.map((c) => (
                  <button
                    key={c}
                    onClick={() =>
                      setEditCourses((prev) =>
                        prev.includes(c)
                          ? prev.filter((x) => x !== c)
                          : [...prev, c]
                      )
                    }
                    className={`px-3 py-1 rounded-full border text-sm ${
                      editCourses.includes(c)
                        ? "bg-black text-white"
                        : "bg-gray-100"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingUser(null)}
                className="border px-3 py-1 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                disabled={editLoading}
                className="bg-black text-white px-3 py-1 rounded-md"
              >
                {editLoading ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- DELETE MODAL ---------- */}
      {deleteUser && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white w-[420px] rounded-lg p-5 space-y-4">
            <h3 className="text-lg font-semibold text-red-600">
              Delete User
            </h3>

            <p className="text-sm text-gray-700">
              Are you sure you want to delete{" "}
              <span className="font-medium">{deleteUser.email}</span>?<br />
              This action cannot be undone.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteUser(null)}
                disabled={deleteLoading}
                className="px-3 py-1.5 rounded-md border text-sm"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                disabled={deleteLoading}
                className="px-3 py-1.5 rounded-md bg-red-600 text-white text-sm disabled:opacity-50"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Accounts;
