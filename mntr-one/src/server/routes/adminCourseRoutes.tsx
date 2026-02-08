import { Course } from "../models/course.model";
import { verifySession } from "../utils/session";

import cloudinary from "cloudinary";

function getCookie(req: Request, name: string): string | null {
  const cookie = req.headers.get("cookie");
  if (!cookie) return null;

  return (
    cookie
      .split(";")
      .map(c => c.trim())
      .find(c => c.startsWith(name + "="))
      ?.split("=")[1] ?? null
  );
}

// Helper function to extract ID from URL
function extractIdFromUrl(req: Request, routePattern: string): string | null {
  try {
    const url = new URL(req.url);
    const pathname = url.pathname;
    
    // Remove :id from pattern to get base path
    const basePath = routePattern.replace('/:id', '');
    
    // Extract everything after the base path
    if (pathname.startsWith(basePath + '/')) {
      const id = pathname.substring(basePath.length + 1);
      return id || null;
    }
    
    return null;
  } catch {
    return null;
  }
}

// Configure Cloudinary
const CLOUDINARY_CONFIG = {
  cloud_name: Bun.env.CLOUDINARY_CLOUD_NAME!,
  api_key: Bun.env.CLOUDINARY_API_KEY!,
  api_secret: Bun.env.CLOUDINARY_API_SECRET!,
};

cloudinary.v2.config(CLOUDINARY_CONFIG);

// Verify configuration
console.log("Cloudinary Config Check:", {
  cloud_name: CLOUDINARY_CONFIG.cloud_name,
  api_key: CLOUDINARY_CONFIG.api_key ? "✓" : "✗",
  api_secret: CLOUDINARY_CONFIG.api_secret ? "✓" : "✗",
});

export function uploadToCloudinary(
  buffer: Buffer,
  folder: string,
  resourceType: "image" | "video" | "raw"
): Promise<string> {
  return new Promise((resolve, reject) => {
    // Convert buffer to base64 data URI
    const base64String = buffer.toString('base64');
    const dataURI = `data:${
      resourceType === 'image' ? 'image/jpeg' :
      resourceType === 'video' ? 'video/mp4' :
      'application/octet-stream'
    };base64,${base64String}`;

    cloudinary.v2.uploader.upload(
      dataURI,
      {
        folder,
        resource_type: resourceType,
        api_key: CLOUDINARY_CONFIG.api_key,
        api_secret: CLOUDINARY_CONFIG.api_secret,
        cloud_name: CLOUDINARY_CONFIG.cloud_name,
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          return reject(error);
        }
        if (!result) {
          return reject(new Error("Upload failed - no result returned"));
        }
        console.log("Upload successful:", result.secure_url);
        resolve(result.secure_url);
      }
    );
  });
}

// Helper function to delete files from Cloudinary
async function deleteFromCloudinary(url: string): Promise<void> {
  try {
    const parts = url.split('/');
    const uploadIndex = parts.indexOf('upload');
    if (uploadIndex === -1) return;

    const pathParts = parts.slice(uploadIndex + 2);
    const publicIdWithExtension = pathParts.join('/');
    const publicId = publicIdWithExtension.replace(/\.[^/.]+$/, '');

    let resourceType: "image" | "video" | "raw" = "image";
    if (url.includes('/video/')) resourceType = "video";
    else if (url.includes('/raw/')) resourceType = "raw";

    await cloudinary.v2.uploader.destroy(publicId, { 
      resource_type: resourceType,
      invalidate: true 
    });
    
    console.log(`Deleted from Cloudinary: ${publicId}`);
  } catch (error) {
    console.error("Error deleting from Cloudinary:", error);
  }
}

/* ======================================================
   ROUTES
====================================================== */
export const adminCourseRoutes = {
  /* ------------------------------------------------------
     CREATE COURSE
  ------------------------------------------------------ */
  "/api/admin/courses": {
    async POST(req: Request) {
      try {
        const token = getCookie(req, "admin_session");
        if (!token)
          return Response.json({ message: "Unauthorized" }, { status: 401 });

        const payload = await verifySession(token);
        if (!payload || payload.role !== "admin")
          return Response.json({ message: "Unauthorized" }, { status: 401 });

        const formData = await req.formData();
        const courseData = formData.get("course") as string;
        
        if (!courseData) {
          return Response.json(
            { message: "Course data is required" },
            { status: 400 }
          );
        }

        const body = JSON.parse(courseData);

        const {
          title,
          caption,
          description,
          tags,
          visibility,
          accessRule,
          price,
          curriculum,
        } = body;

        if (!title || !title.trim()) {
          return Response.json(
            { message: "Course title is required" },
            { status: 400 }
          );
        }

        let coverImage: string | undefined;
        const thumbnail = formData.get("thumbnail") as File | null;

        if (thumbnail) {
          console.log("Uploading thumbnail:", thumbnail.name, thumbnail.type);
          const buffer = Buffer.from(await thumbnail.arrayBuffer());
          
          coverImage = await uploadToCloudinary(
            buffer,
            `courses/${title.replace(/[^a-zA-Z0-9]/g, "_")}/thumbnail`,
            "image"
          );
          console.log("Thumbnail uploaded successfully");
        }

        let totalLessons = 0;
        let totalDuration = 0;

        if (!curriculum || !Array.isArray(curriculum)) {
          return Response.json(
            { message: "Curriculum is required" },
            { status: 400 }
          );
        }

        for (let s = 0; s < curriculum.length; s++) {
          const section = curriculum[s];
          
          if (!section.lessons || !Array.isArray(section.lessons)) {
            return Response.json(
              { message: `Section ${s} must have lessons array` },
              { status: 400 }
            );
          }

          totalLessons += section.lessons.length;

          for (let l = 0; l < section.lessons.length; l++) {
            const lesson = section.lessons[l];
            totalDuration += Number(lesson.duration) || 0;

            const file = formData.get(`lessonFile-${s}-${l}`) as File | null;
            if (!file) {
              return Response.json(
                { message: `Missing file for section ${s}, lesson ${l}` },
                { status: 400 }
              );
            }

            console.log(`Uploading: Section ${s}, Lesson ${l} - Type: ${lesson.type}, File: ${file.name}`);
            const buffer = Buffer.from(await file.arrayBuffer());

            let resourceType: "image" | "video" | "raw";
            let folderName: string;

            if (lesson.type === "video") {
              resourceType = "video";
              folderName = `courses/${title.replace(/[^a-zA-Z0-9]/g, "_")}/videos`;
            } else if (lesson.type === "image") {
              resourceType = "image";
              folderName = `courses/${title.replace(/[^a-zA-Z0-9]/g, "_")}/images`;
            } else if (lesson.type === "document") {
              resourceType = "raw";
              folderName = `courses/${title.replace(/[^a-zA-Z0-9]/g, "_")}/documents`;
            } else {
              resourceType = "raw";
              folderName = `courses/${title.replace(/[^a-zA-Z0-9]/g, "_")}/files`;
            }

            console.log(`  → Resource Type: ${resourceType}, Folder: ${folderName}`);

            lesson.contentUrl = await uploadToCloudinary(
              buffer,
              folderName,
              resourceType
            );
            console.log(`  ✓ Uploaded: ${lesson.contentUrl}`);
          }
        }

        const newCourseData: any = {
          title,
          caption,
          description,
          tags: Array.isArray(tags) ? tags : [],
          coverImage,
          visibility: visibility || "everyone",
          accessRule: accessRule || "open",
          curriculum,
          published: false,
          viewsCount: 0,
          totalLessons,
          totalDuration,
          courseAdmin: payload.id,
        };

        if (price !== undefined && price !== null && price !== "") {
          const parsedPrice = Number(price);
          if (!isNaN(parsedPrice)) {
            newCourseData.price = parsedPrice;
          }
        }

        const course = await Course.create(newCourseData);

        console.log("Course created successfully:", course._id.toString());

        return Response.json(
          { 
            message: "Course created successfully",
            courseId: course._id.toString() 
          },
          { status: 201 }
        );
      } catch (err) {
        console.error("CREATE COURSE ERROR:", err);
        return Response.json(
          { 
            message: "Internal server error",
            error: err instanceof Error ? err.message : "Unknown error"
          },
          { status: 500 }
        );
      }
    },

    async GET(req: Request) {
      try {
        const token = getCookie(req, "admin_session");
        if (!token)
          return Response.json({ message: "Unauthorized" }, { status: 401 });

        const payload = await verifySession(token);
        if (!payload || payload.role !== "admin")
          return Response.json({ message: "Unauthorized" }, { status: 401 });

        const courses = await Course.find()
          .sort({ createdAt: -1 })
          .select(
            "_id title caption tags coverImage price accessRule visibility published totalLessons totalDuration viewsCount createdAt"
          );

        return Response.json(
          {
            courses: courses.map(c => ({
              id: c._id.toString(),
              title: c.title,
              caption: c.caption,
              tags: c.tags,
              coverImage: c.coverImage,
              price: c.price,
              accessRule: c.accessRule,
              visibility: c.visibility,
              published: c.published,
              totalLessons: c.totalLessons,
              totalDuration: c.totalDuration,
              viewsCount: c.viewsCount,
              createdAt: c.createdAt,
            })),
          },
          { status: 200 }
        );
      } catch (err) {
        console.error("GET COURSES ERROR:", err);
        return Response.json(
          { message: "Internal server error" },
          { status: 500 }
        );
      }
    },
  },

  /* ------------------------------------------------------
     GET SINGLE COURSE
  ------------------------------------------------------ */
  "/api/admin/courses/:id": {
    async GET(req: Request) {
      try {
        const token = getCookie(req, "admin_session");
        if (!token)
          return Response.json({ message: "Unauthorized" }, { status: 401 });

        const payload = await verifySession(token);
        if (!payload || payload.role !== "admin")
          return Response.json({ message: "Unauthorized" }, { status: 401 });

        const id = extractIdFromUrl(req, "/api/admin/courses");
        
        if (!id) {
          return Response.json({ message: "Course ID is required" }, { status: 400 });
        }

        console.log("Fetching course with ID:", id);

        const course = await Course.findById(id);
        if (!course) {
          return Response.json({ message: "Course not found" }, { status: 404 });
        }

        return Response.json(
          {
            course: {
              id: course._id.toString(),
              title: course.title,
              caption: course.caption,
              description: course.description,
              tags: course.tags,
              coverImage: course.coverImage,
              price: course.price,
              accessRule: course.accessRule,
              visibility: course.visibility,
              published: course.published,
              curriculum: course.curriculum,
              totalLessons: course.totalLessons,
              totalDuration: course.totalDuration,
              viewsCount: course.viewsCount,
              createdAt: course.createdAt,
            },
          },
          { status: 200 }
        );
      } catch (err) {
        console.error("GET COURSE ERROR:", err);
        return Response.json(
          { 
            message: "Internal server error",
            error: err instanceof Error ? err.message : "Unknown error"
          },
          { status: 500 }
        );
      }
    },
  },

  /* ------------------------------------------------------
     UPDATE COURSE
  ------------------------------------------------------ */
  "/api/admin/courses/update/:id": {
    async PUT(req: Request) {
      try {
        const token = getCookie(req, "admin_session");
        if (!token)
          return Response.json({ message: "Unauthorized" }, { status: 401 });

        const payload = await verifySession(token);
        if (!payload || payload.role !== "admin")
          return Response.json({ message: "Unauthorized" }, { status: 401 });

        // Extract ID from URL
        const id = extractIdFromUrl(req, "/api/admin/courses/update");
        
        if (!id) {
          return Response.json({ message: "Course ID is required" }, { status: 400 });
        }

        console.log("Updating course with ID:", id);

        const existingCourse = await Course.findById(id);
        if (!existingCourse)
          return Response.json({ message: "Course not found" }, { status: 404 });

        const formData = await req.formData();
        const courseData = formData.get("course") as string;
        
        if (!courseData) {
          return Response.json(
            { message: "Course data is required" },
            { status: 400 }
          );
        }

        const body = JSON.parse(courseData);

        const {
          title,
          caption,
          description,
          tags,
          visibility,
          accessRule,
          price,
          curriculum,
          published,
        } = body;

        if (!title || !title.trim()) {
          return Response.json(
            { message: "Course title is required" },
            { status: 400 }
          );
        }

        let coverImage = existingCourse.coverImage;
        const thumbnail = formData.get("thumbnail") as File | null;

        if (thumbnail) {
          console.log("Uploading new thumbnail:", thumbnail.name);
          
          if (existingCourse.coverImage) {
            await deleteFromCloudinary(existingCourse.coverImage);
          }

          const buffer = Buffer.from(await thumbnail.arrayBuffer());
          coverImage = await uploadToCloudinary(
            buffer,
            `courses/${title.replace(/[^a-zA-Z0-9]/g, "_")}/thumbnail`,
            "image"
          );
          console.log("New thumbnail uploaded");
        }

        let totalLessons = 0;
        let totalDuration = 0;

        if (!curriculum || !Array.isArray(curriculum)) {
          return Response.json(
            { message: "Curriculum is required" },
            { status: 400 }
          );
        }

        for (let s = 0; s < curriculum.length; s++) {
          const section = curriculum[s];
          
          if (!section.lessons || !Array.isArray(section.lessons)) {
            return Response.json(
              { message: `Section ${s} must have lessons array` },
              { status: 400 }
            );
          }

          totalLessons += section.lessons.length;

          for (let l = 0; l < section.lessons.length; l++) {
            const lesson = section.lessons[l];
            totalDuration += Number(lesson.duration) || 0;

            const file = formData.get(`lessonFile-${s}-${l}`) as File | null;
            
            if (file) {
              console.log(`Uploading new file: Section ${s}, Lesson ${l} - ${file.name}`);
              
              if (lesson.contentUrl) {
                await deleteFromCloudinary(lesson.contentUrl);
              }

              const buffer = Buffer.from(await file.arrayBuffer());

              let resourceType: "image" | "video" | "raw";
              let folderName: string;

              if (lesson.type === "video") {
                resourceType = "video";
                folderName = `courses/${title.replace(/[^a-zA-Z0-9]/g, "_")}/videos`;
              } else if (lesson.type === "image") {
                resourceType = "image";
                folderName = `courses/${title.replace(/[^a-zA-Z0-9]/g, "_")}/images`;
              } else if (lesson.type === "document") {
                resourceType = "raw";
                folderName = `courses/${title.replace(/[^a-zA-Z0-9]/g, "_")}/documents`;
              } else {
                resourceType = "raw";
                folderName = `courses/${title.replace(/[^a-zA-Z0-9]/g, "_")}/files`;
              }

              lesson.contentUrl = await uploadToCloudinary(
                buffer,
                folderName,
                resourceType
              );
              console.log(`  ✓ Uploaded: ${lesson.contentUrl}`);
            }
          }
        }

        const updateData: any = {
          title,
          caption,
          description,
          tags: Array.isArray(tags) ? tags : [],
          coverImage,
          visibility: visibility || "everyone",
          accessRule: accessRule || "open",
          curriculum,
          published: published || false,
          totalLessons,
          totalDuration,
        };

        if (price !== undefined && price !== null && price !== "") {
          const parsedPrice = Number(price);
          if (!isNaN(parsedPrice)) {
            updateData.price = parsedPrice;
          }
        }

        const updatedCourse = await Course.findByIdAndUpdate(
          id,
          updateData,
          { new: true, runValidators: true }
        );

        console.log("Course updated successfully:", updatedCourse?._id.toString());

        return Response.json(
          { 
            message: "Course updated successfully",
            courseId: updatedCourse?._id.toString() 
          },
          { status: 200 }
        );
      } catch (err) {
        console.error("UPDATE COURSE ERROR:", err);
        return Response.json(
          { 
            message: "Internal server error",
            error: err instanceof Error ? err.message : "Unknown error"
          },
          { status: 500 }
        );
      }
    },
  },

  /* ------------------------------------------------------
     DELETE COURSE
  ------------------------------------------------------ */
  "/api/admin/courses/delete/:id": {
    async DELETE(req: Request) {
      try {
        const token = getCookie(req, "admin_session");
        if (!token)
          return Response.json({ message: "Unauthorized" }, { status: 401 });

        const payload = await verifySession(token);
        if (!payload || payload.role !== "admin")
          return Response.json({ message: "Unauthorized" }, { status: 401 });

        const id = extractIdFromUrl(req, "/api/admin/courses/delete");
        
        if (!id) {
          return Response.json({ message: "Course ID is required" }, { status: 400 });
        }

        console.log("Deleting course with ID:", id);

        const course = await Course.findById(id);
        if (!course)
          return Response.json({ message: "Course not found" }, { status: 404 });

        console.log("Deleting course files from Cloudinary...");

        if (course.coverImage) {
          await deleteFromCloudinary(course.coverImage);
        }

        if (course.curriculum && Array.isArray(course.curriculum)) {
          for (const section of course.curriculum) {
            if (section.lessons && Array.isArray(section.lessons)) {
              for (const lesson of section.lessons) {
                if (lesson.contentUrl) {
                  await deleteFromCloudinary(lesson.contentUrl);
                }
              }
            }
          }
        }

        await Course.findByIdAndDelete(id);

        console.log("Course deleted successfully:", id);

        return Response.json(
          { message: "Course deleted successfully" },
          { status: 200 }
        );
      } catch (err) {
        console.error("DELETE COURSE ERROR:", err);
        return Response.json(
          { message: "Internal server error" },
          { status: 500 }
        );
      }
    },
  },

  /* ------------------------------------------------------
     TOGGLE PUBLISH STATUS
  ------------------------------------------------------ */
  "/api/admin/courses/toggle-publish/:id": {
    async PATCH(req: Request) {
      try {
        const token = getCookie(req, "admin_session");
        if (!token)
          return Response.json({ message: "Unauthorized" }, { status: 401 });

        const payload = await verifySession(token);
        if (!payload || payload.role !== "admin")
          return Response.json({ message: "Unauthorized" }, { status: 401 });

        const id = extractIdFromUrl(req, "/api/admin/courses/toggle-publish");
        
        if (!id) {
          return Response.json({ message: "Course ID is required" }, { status: 400 });
        }

        console.log("Toggling publish status for course:", id);

        const course = await Course.findById(id);
        if (!course)
          return Response.json({ message: "Course not found" }, { status: 404 });

        course.published = !course.published;
        await course.save();

        return Response.json(
          { 
            message: `Course ${course.published ? 'published' : 'unpublished'} successfully`,
            published: course.published
          },
          { status: 200 }
        );
      } catch (err) {
        console.error("TOGGLE PUBLISH ERROR:", err);
        return Response.json(
          { message: "Internal server error" },
          { status: 500 }
        );
      }
    },
  },
};