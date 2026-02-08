import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Pencil,
  Trash2,
  Globe,
  EyeOff,
  Layers,
  Plus,
  Loader2,
  AlertCircle,
} from "lucide-react";

/* ---------------- TYPES ---------------- */
type Course = {
  id: string;
  title: string;
  caption?: string;
  tags: string[];
  coverImage?: string;
  price?: number;
  accessRule?: "open" | "invitation" | "payment";
  totalLessons: number;
  totalDuration: number;
  viewsCount: number;
  published: boolean;
  curriculum?: any[];
};

function Courses() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  /* ---------- FETCH COURSES ---------- */
  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/courses", {
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load courses");

      setCourses(data.courses || []);
    } catch (err: any) {
      setError(err.message || "Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  /* ---------- TOGGLE PUBLISH ---------- */
  const togglePublish = async (id: string, current: boolean) => {
    setActionLoading(id);
    setCourses(prev =>
      prev.map(c => (c.id === id ? { ...c, published: !current } : c))
    );

    try {
      const res = await fetch(`/api/admin/courses/toggle-publish/${id}`, {
        method: "PATCH",
        credentials: "include",
      });
      if (!res.ok) throw new Error();
    } catch {
      setCourses(prev =>
        prev.map(c => (c.id === id ? { ...c, published: current } : c))
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ---------- DELETE ---------- */
  const confirmDelete = async () => {
    if (!courseToDelete) return;

    const id = courseToDelete.id;
    setActionLoading(id);
    setCourseToDelete(null);

    try {
      const res = await fetch(`/api/admin/courses/delete/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error();
      setCourses(prev => prev.filter(c => c.id !== id));
    } catch {
      alert("Delete failed");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50/50 p-3">
      {/* ---------- DELETE MODAL ---------- */}
      {courseToDelete && (
        <div className="fixed    inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full   overflow-hidden max-w-sm rounded-2xl bg-white shadow-xl">
            <div className="p-6 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                <AlertCircle size={26} />
              </div>
              <h3 className="mb-2 text-lg font-bold">Delete Course?</h3>
              <p className="text-sm text-gray-500">
                Delete <b>{courseToDelete.title}</b> permanently?
              </p>
            </div>
            <div className="flex border-t">
              <button
                onClick={() => setCourseToDelete(null)}
                className="flex-1 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 border-l py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- HEADER ---------- */}
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Courses</h1>
          <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
            Content Management System
          </p>
        </div>

        <button
          onClick={() => navigate("/admin/courses/create")}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          New Course
        </button>
      </div>

      {/* ---------- CONTENT ---------- */}
      {loading ? (
        <div className="flex h-64 items-center justify-center text-gray-400">
          <Loader2 className="animate-spin" size={32} />
        </div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 p-4 text-red-600">{error}</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map(course => {
            const totalSections = course.curriculum?.length ?? 0;

            return (
              <div
                key={course.id}
                className="group flex h-[400px] flex-col rounded-xl border bg-white p-3 transition hover:shadow-md"
              >
                {/* ---------- IMAGE ---------- */}
                <div className="relative h-1/2 w-full overflow-hidden rounded-lg bg-gray-100">
                  {course.coverImage ? (
                    <img
                      src={course.coverImage}
                      alt={course.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-300">
                      <Layers size={32} />
                    </div>
                  )}
                </div>

                {/* ---------- CONTENT ---------- */}
                <div className="flex flex-1 flex-col pt-3">
                  <div className="flex items-start justify-between">
                    <h3 className="truncate text-sm font-bold">
                      {course.title}
                    </h3>
                    <span className="text-xs font-black">
                      {course.accessRule === "payment" && course.price
                        ? `₹${course.price}`
                        : "FREE"}
                    </span>
                  </div>

                  <p className="mt-1 line-clamp-2 text-[11px] text-gray-500">
                    {course.caption || "No description provided."}
                  </p>

                  {/* ---------- TAG CHIPS ---------- */}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {course.tags && course.tags.length > 0 ? (
                      course.tags.slice(0, 4).map((tag, index) => (
                        <span
                          key={index}
                          className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-700"
                        >
                          {tag}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-gray-400">
                        No tags
                      </span>
                    )}
                  </div>

                  {/* ---------- STATS ---------- */}
                  <div className="mt-3 flex items-center gap-4 border-t pt-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    <div>
                      <span className="text-gray-900">{totalSections}</span>{" "}
                      Lessons
                    </div>
                    <div>
                      <span className="text-gray-900">
                        {course.totalDuration || 0}
                      </span>{" "}
                      Mins
                    </div>
                    <div>
                      <span className="text-gray-900">
                        {course.viewsCount || 0}
                      </span>{" "}
                      Views
                    </div>
                  </div>

                  {/* ---------- ACTIONS ---------- */}
                  <div className="mt-3 flex items-center justify-between pt-3">
                    <button
                      onClick={() =>
                        togglePublish(course.id, course.published)
                      }
                      disabled={actionLoading === course.id}
                      className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-[11px] font-extrabold ${
                        course.published
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {course.published ? (
                        <Globe size={12} />
                      ) : (
                        <EyeOff size={12} />
                      )}
                      {course.published ? "PUBLISHED" : "DRAFT"}
                    </button>

                    <div className="flex gap-1">
                      <button
                        onClick={() =>
                          navigate(`/admin/courses/edit/${course.id}`)
                        }
                        className="rounded-md p-2 text-gray-400 hover:text-blue-600"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => setCourseToDelete(course)}
                        className="rounded-md p-2 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Courses;
