import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Upload,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileText,
  Image as ImageIcon,
  Video,
} from "lucide-react";

/* ===================== TYPES ===================== */
type LessonType = "video" | "image" | "document";

type Lesson = {
  title: string;
  duration: string; // mm:ss
  type: LessonType;
  file: File | null;
  description: string;
  links: string[];
};

type Section = {
  title: string;
  open: boolean;
  lessons: Lesson[];
};

/* ===================== PAGE ===================== */
export default function CreateCourse() {
  const navigate = useNavigate();

  /* ---------- COURSE STATE ---------- */
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");

  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ---------- CLEANUP ---------- */
  useEffect(() => {
    return () => {
      if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    };
  }, [thumbnailPreview]);

  /* ---------- HELPERS ---------- */
  const createLesson = (): Lesson => ({
    title: "New Lesson",
    duration: "5:00",
    type: "video",
    file: null,
    description: "",
    links: [],
  });

  /* ---------- TAGS ---------- */
  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));

  /* ---------- SECTIONS ---------- */
  const addSection = () =>
    setSections([
      ...sections,
      { title: "New Section", open: true, lessons: [] },
    ]);

  const toggleSection = (i: number) => {
    const copy = [...sections];
    copy[i].open = !copy[i].open;
    setSections(copy);
  };

  const deleteSection = (i: number) => {
    const copy = [...sections];
    copy.splice(i, 1);
    setSections(copy);
  };

  const addLesson = (s: number) => {
    const copy = [...sections];
    copy[s].lessons.push(createLesson());
    setSections(copy);
  };

  const updateLesson = (
    s: number,
    l: number,
    key: keyof Lesson,
    value: any
  ) => {
    const copy = [...sections];
    copy[s].lessons[l][key] = value;
    setSections(copy);
  };

  const deleteLesson = (s: number, l: number) => {
    const copy = [...sections];
    copy[s].lessons.splice(l, 1);
    setSections(copy);
  };

  const addLessonLink = (s: number, l: number) => {
    const copy = [...sections];
    copy[s].lessons[l].links.push("");
    setSections(copy);
  };

  const updateLessonLink = (
    s: number,
    l: number,
    i: number,
    value: string
  ) => {
    const copy = [...sections];
    copy[s].lessons[l].links[i] = value;
    setSections(copy);
  };

  const deleteLessonLink = (s: number, l: number, i: number) => {
    const copy = [...sections];
    copy[s].lessons[l].links.splice(i, 1);
    setSections(copy);
  };

  /* ---------- VALIDATION ---------- */
  const validateForm = (): string | null => {
    if (!title.trim()) return "Course title is required";
    if (sections.length === 0) return "Add at least one section";
    
    for (let s = 0; s < sections.length; s++) {
      const section = sections[s];
      if (!section.title.trim()) return `Section ${s + 1} needs a title`;
      if (section.lessons.length === 0) return `Section "${section.title}" needs at least one lesson`;
      
      for (let l = 0; l < section.lessons.length; l++) {
        const lesson = section.lessons[l];
        if (!lesson.title.trim()) return `Lesson ${l + 1} in "${section.title}" needs a title`;
        if (!lesson.file) return `Lesson "${lesson.title}" needs a file`;
      }
    }
    
    return null;
  };

  /* ---------- SUBMIT ---------- */
  const handleCreateCourse = async () => {
    try {
      setError(null);
      setLoading(true);

      // Validate form
      const validationError = validateForm();
      if (validationError) {
        throw new Error(validationError);
      }

      const curriculum = sections.map((section) => ({
        title: section.title,
        lessons: section.lessons.map((lesson) => {
          const [m, s] = lesson.duration.split(":").map(Number);
          return {
            title: lesson.title,
            duration: Math.ceil(m + (s ? s / 60 : 0)),
            type: lesson.type,
            description: lesson.description,
            links: lesson.links.filter(link => link.trim()), // Remove empty links
          };
        }),
      }));

      const formData = new FormData();
      formData.append(
        "course",
        JSON.stringify({
          title,
          caption,
          description,
          tags,
          visibility: "everyone",
          accessRule: price ? "payment" : "open",
          price: price ? Number(price) : undefined,
          curriculum,
        })
      );

      if (thumbnail) formData.append("thumbnail", thumbnail);

      sections.forEach((section, sIndex) => {
        section.lessons.forEach((lesson, lIndex) => {
          if (lesson.file) {
            formData.append(`lessonFile-${sIndex}-${lIndex}`, lesson.file);
          }
        });
      });

      console.log("Submitting course creation...");

      const res = await fetch("/api/admin/courses", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      console.log("Response status:", res.status);
      console.log("Response content-type:", res.headers.get("content-type"));

      // Check if response is JSON
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response:", text);
        throw new Error("Server returned an invalid response. Please check server logs.");
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create course");
      }

      console.log("Course created successfully:", data);
      navigate("/admin/courses");
    } catch (err: any) {
      console.error("Create course error:", err);
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- FILE UPLOAD UI ---------- */
  const UploadBox = ({
    lesson,
    onChange,
  }: {
    lesson: Lesson;
    onChange: (f: File | null) => void;
  }) => {
    const icon =
      lesson.type === "video" ? (
        <Video size={16} />
      ) : lesson.type === "image" ? (
        <ImageIcon size={16} />
      ) : (
        <FileText size={16} />
      );

    const accept =
      lesson.type === "video"
        ? "video/*"
        : lesson.type === "image"
        ? "image/*"
        : ".pdf,.doc,.docx";

    return (
      <label className="flex items-center gap-3 rounded-md border border-dashed px-3 py-2 text-sm cursor-pointer hover:bg-gray-50">
        {icon}
        <span className="flex-1 text-gray-600 truncate">
          {lesson.file ? lesson.file.name : "Upload file"}
        </span>
        <Upload size={14} />
        <input
          type="file"
          hidden
          accept={accept}
          onChange={(e) => onChange(e.target.files?.[0] || null)}
        />
      </label>
    );
  };

  /* ===================== UI ===================== */
  return (
    <div className="p-4 space-y-4 overflow-y-auto">
      <h1 className="text-2xl font-bold">Create Course</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT PANEL */}
        <div className="space-y-4 rounded-xl border bg-white p-4">
          {/* Thumbnail */}
          <label className="relative flex h-40 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed overflow-hidden">
            {thumbnailPreview ? (
              <img
                src={thumbnailPreview}
                className="h-full w-full object-cover"
                alt="Thumbnail preview"
              />
            ) : (
              <div className="text-center text-gray-400">
                <Upload className="mx-auto mb-2" />
                <p className="text-sm">Click to upload thumbnail</p>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setThumbnail(f);
                  setThumbnailPreview(URL.createObjectURL(f));
                }
              }}
            />
          </label>

          <input
            className="w-full rounded border px-3 py-2"
            placeholder="Course title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <input
            className="w-full rounded border px-3 py-2"
            placeholder="Short caption"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />

          <textarea
            className="w-full rounded border px-3 py-2"
            rows={4}
            placeholder="Course description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <input
            className="w-full rounded border px-3 py-2"
            placeholder="Price (₹)"
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />

          {/* Tags */}
          <div>
            <div className="text-sm font-medium mb-1">Tags</div>
            <div className="flex gap-2">
              <input
                className="flex-1 rounded border px-2 py-1 text-sm"
                placeholder="Enter tag"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
              />
              <button
                onClick={addTag}
                className="rounded bg-blue-600 px-3 text-sm text-white hover:bg-blue-700"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs"
                >
                  {tag}
                  <button
                    onClick={() => removeTag(tag)}
                    className="hover:text-red-600"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL – CURRICULUM */}
        <div className="space-y-4 rounded-xl border bg-white p-4">
          <div className="flex justify-between">
            <h2 className="font-semibold">Curriculum</h2>
            <button
              onClick={addSection}
              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
            >
              <Plus size={14} /> Add Section
            </button>
          </div>

          {sections.length === 0 && (
            <div className="text-center text-gray-400 py-8">
              <p className="text-sm">No sections yet</p>
              <p className="text-xs mt-1">Click "Add Section" to get started</p>
            </div>
          )}

          {sections.map((section, sIndex) => (
            <div key={sIndex} className="border rounded">
              <div className="flex justify-between items-center bg-gray-50 px-3 py-2">
                <input
                  className="bg-transparent flex-1 outline-none"
                  placeholder={`Section ${sIndex + 1} title`}
                  value={section.title}
                  onChange={(e) => {
                    const copy = [...sections];
                    copy[sIndex].title = e.target.value;
                    setSections(copy);
                  }}
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => deleteSection(sIndex)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 size={16} />
                  </button>
                  <button onClick={() => toggleSection(sIndex)}>
                    {section.open ? <ChevronUp /> : <ChevronDown />}
                  </button>
                </div>
              </div>

              {section.open && (
                <div className="p-3 space-y-4">
                  {section.lessons.length === 0 && (
                    <div className="text-center text-gray-400 py-4 text-sm">
                      No lessons yet
                    </div>
                  )}

                  {section.lessons.map((lesson, lIndex) => (
                    <div key={lIndex} className="rounded border p-3 space-y-2">
                      <div className="flex gap-2">
                        <input
                          className="flex-1 rounded border px-2 py-1"
                          placeholder="Lesson title"
                          value={lesson.title}
                          onChange={(e) =>
                            updateLesson(sIndex, lIndex, "title", e.target.value)
                          }
                        />
                        <button
                          onClick={() => deleteLesson(sIndex, lIndex)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          className="rounded border px-2 py-1 text-sm"
                          value={lesson.type}
                          onChange={(e) =>
                            updateLesson(
                              sIndex,
                              lIndex,
                              "type",
                              e.target.value as LessonType
                            )
                          }
                        >
                          <option value="video">Video</option>
                          <option value="image">Image</option>
                          <option value="document">Document</option>
                        </select>

                        <input
                          className="rounded border px-2 py-1 text-sm"
                          placeholder="mm:ss"
                          value={lesson.duration}
                          onChange={(e) =>
                            updateLesson(sIndex, lIndex, "duration", e.target.value)
                          }
                        />
                      </div>

                      <UploadBox
                        lesson={lesson}
                        onChange={(file) =>
                          updateLesson(sIndex, lIndex, "file", file)
                        }
                      />

                      <textarea
                        className="w-full rounded border px-2 py-1 text-sm"
                        rows={2}
                        placeholder="Lesson description"
                        value={lesson.description}
                        onChange={(e) =>
                          updateLesson(
                            sIndex,
                            lIndex,
                            "description",
                            e.target.value
                          )
                        }
                      />

                      <div>
                        <div className="text-xs font-medium mb-1">
                          Related links
                        </div>

                        {lesson.links.map((link, i) => (
                          <div key={i} className="flex gap-2 mb-2">
                            <input
                              className="flex-1 rounded border px-2 py-1 text-sm"
                              placeholder="https://..."
                              value={link}
                              onChange={(e) =>
                                updateLessonLink(sIndex, lIndex, i, e.target.value)
                              }
                            />
                            <button
                              onClick={() => deleteLessonLink(sIndex, lIndex, i)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}

                        <button
                          onClick={() => addLessonLink(sIndex, lIndex)}
                          className="text-xs text-blue-600 hover:text-blue-700"
                        >
                          + Add link
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={() => addLesson(sIndex)}
                    className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                  >
                    <Plus size={14} /> Add Lesson
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex justify-end gap-2">
        <button
          onClick={() => navigate("/admin/courses")}
          className="rounded border border-gray-300 px-6 py-2 text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          disabled={loading}
          onClick={handleCreateCourse}
          className="rounded bg-blue-600 px-6 py-2 text-white disabled:opacity-50 hover:bg-blue-700"
        >
          {loading ? "Creating..." : "Create Course"}
        </button>
      </div>
    </div>
  );
}