import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
  contentUrl?: string; // Existing file URL
  description: string;
  links: string[];
};

type Section = {
  title: string;
  open: boolean;
  lessons: Lesson[];
};

/* ===================== PAGE ===================== */
export default function EditCourse() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  /* ---------- COURSE STATE ---------- */
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [published, setPublished] = useState(false);

  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [existingThumbnail, setExistingThumbnail] = useState<string | null>(null);

  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ---------- FETCH COURSE DATA ---------- */
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setFetchLoading(true);
        const res = await fetch(`/api/admin/courses/${id}`, {
          credentials: "include",
        });

        if (!res.ok) throw new Error("Failed to fetch course");

        const data = await res.json();
        const course = data.course;

        // Populate form fields
        setTitle(course.title || "");
        setCaption(course.caption || "");
        setDescription(course.description || "");
        setPrice(course.price?.toString() || "");
        setPublished(course.published || false);
        setTags(course.tags || []);
        setExistingThumbnail(course.coverImage || null);

        // Populate curriculum
        if (course.curriculum && Array.isArray(course.curriculum)) {
          const populatedSections = course.curriculum.map((section: any) => ({
            title: section.title || "Untitled Section",
            open: false,
            lessons: section.lessons.map((lesson: any) => {
              // Convert duration from minutes to mm:ss format
              const totalMinutes = lesson.duration || 0;
              const minutes = Math.floor(totalMinutes);
              const seconds = Math.round((totalMinutes - minutes) * 60);
              const durationStr = `${minutes}:${seconds.toString().padStart(2, "0")}`;

              return {
                title: lesson.title || "Untitled Lesson",
                duration: durationStr,
                type: lesson.type || "video",
                file: null,
                contentUrl: lesson.contentUrl || "",
                description: lesson.description || "",
                links: lesson.links || [],
              };
            }),
          }));
          setSections(populatedSections);
        }
      } catch (err: any) {
        setError(err.message);
        console.error("Fetch course error:", err);
      } finally {
        setFetchLoading(false);
      }
    };

    if (id) {
      fetchCourse();
    }
  }, [id]);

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

  /* ---------- SUBMIT ---------- */
  const handleUpdateCourse = async () => {
    try {
      setError(null);
      setLoading(true);

      if (!title.trim()) throw new Error("Course title is required");

      const curriculum = sections.map((section) => ({
        title: section.title,
        lessons: section.lessons.map((lesson) => {
          const [m, s] = lesson.duration.split(":").map(Number);
          return {
            title: lesson.title,
            duration: Math.ceil(m + (s ? s / 60 : 0)),
            type: lesson.type,
            contentUrl: lesson.contentUrl, // Keep existing URL if no new file
            description: lesson.description,
            links: lesson.links,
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
          published,
          curriculum,
        })
      );

      // Only append thumbnail if a new one is selected
      if (thumbnail) {
        formData.append("thumbnail", thumbnail);
      }

      // Only append lesson files that have been changed
      sections.forEach((section, sIndex) => {
        section.lessons.forEach((lesson, lIndex) => {
          if (lesson.file) {
            formData.append(`lessonFile-${sIndex}-${lIndex}`, lesson.file);
          }
        });
      });

      const res = await fetch(`/api/admin/courses/update/${id}`, {
        method: "PUT",
        credentials: "include",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to update course");

      navigate("/admin/courses");
    } catch (err: any) {
      setError(err.message);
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

    const displayText = lesson.file
      ? lesson.file.name
      : lesson.contentUrl
      ? "File uploaded (click to replace)"
      : "Upload file";

    return (
      <label className="flex items-center gap-3 rounded-md border border-dashed px-3 py-2 text-sm cursor-pointer hover:bg-gray-50">
        {icon}
        <span className="flex-1 text-gray-600 truncate">{displayText}</span>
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

  /* ---------- LOADING STATE ---------- */
  if (fetchLoading) {
    return (
      <div className="p-4 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  /* ===================== UI ===================== */
  return (
    <div className="p-4 space-y-4 overflow-y-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Edit Course</h1>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="rounded"
            />
            Published
          </label>
        </div>
      </div>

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
            ) : existingThumbnail ? (
              <img
                src={existingThumbnail}
                className="h-full w-full object-cover"
                alt="Current thumbnail"
              />
            ) : (
              <Upload />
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
            placeholder="Course title"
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
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />

          {/* Tags */}
          <div>
            <div className="text-sm font-medium mb-1">Tags</div>
            <div className="flex gap-2">
              <input
                className="flex-1 rounded border px-2 py-1 text-sm"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTag()}
              />
              <button
                onClick={addTag}
                className="rounded bg-blue-600 px-3 text-sm text-white"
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
                  <button onClick={() => removeTag(tag)}>✕</button>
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
              className="flex items-center gap-1 text-sm text-blue-600"
            >
              <Plus size={14} /> Add Section
            </button>
          </div>

          {sections.map((section, sIndex) => (
            <div key={sIndex} className="border rounded">
              <div className="flex justify-between items-center bg-gray-50 px-3 py-2">
                <input
                  className="bg-transparent flex-1 outline-none"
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
                  {section.lessons.map((lesson, lIndex) => (
                    <div key={lIndex} className="rounded border p-3 space-y-2">
                      <div className="flex gap-2">
                        <input
                          className="flex-1 rounded border px-2 py-1"
                          value={lesson.title}
                          onChange={(e) =>
                            updateLesson(sIndex, lIndex, "title", e.target.value)
                          }
                        />
                        <button onClick={() => deleteLesson(sIndex, lIndex)}>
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
                              value={link}
                              onChange={(e) =>
                                updateLessonLink(sIndex, lIndex, i, e.target.value)
                              }
                            />
                            <button onClick={() => deleteLessonLink(sIndex, lIndex, i)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}

                        <button
                          onClick={() => addLessonLink(sIndex, lIndex)}
                          className="text-xs text-blue-600"
                        >
                          + Add link
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={() => addLesson(sIndex)}
                    className="flex items-center gap-1 text-sm text-blue-600"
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
          onClick={handleUpdateCourse}
          className="rounded bg-blue-600 px-6 py-2 text-white disabled:opacity-50"
        >
          {loading ? "Updating..." : "Update Course"}
        </button>
      </div>
    </div>
  );
}