import { Admin } from "../models/admin.model";
import { createSession, verifySession } from "../utils/session";

/* ---------- cookie helper ---------- */
function getCookie(req: Request, name: string): string | null {
  const cookie = req.headers.get("cookie");
  if (!cookie) return null;

  return (
    cookie
      .split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith(name + "="))
      ?.split("=")[1] ?? null
  );
}

/* ==================================
   ROUTES
================================== */
export const adminAuthRoutes = {
  /* ---------- LOGIN ---------- */
"/api/admin/login": {
  async POST(req: Request) {
    const { email, password } = await req.json();

    const user = await Admin.findOne({
      email: email.toLowerCase(),
    });

    if (!user || !(await user.comparePassword(password))) {
      return Response.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    // ✅ BOTH admin & instructor are allowed here
    if (!["admin", "instructor"].includes(user.role)) {
      return Response.json(
        { message: "Invalid account role" },
        { status: 403 }
      );
    }

    const token = await createSession({
      id: user._id.toString(),
      role: user.role,
    });

    const headers = new Headers();
    headers.append(
      "Set-Cookie",
      `admin_session=${token}; HttpOnly; Path=/; SameSite=Strict; Max-Age=86400`
    );

    return new Response(
      JSON.stringify({
        user: { email: user.email, role: user.role },
      }),
      { headers }
    );
  },
},


  /* ---------- ME ---------- */
"/api/admin/me": {
  async GET(req: Request) {
    const token = getCookie(req, "admin_session");
    if (!token) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const payload = await verifySession(token);
    console.log("PAYLOAD:", payload);
    if (!payload) {
      return Response.json({ message: "Invalid session" }, { status: 401 });
    }

    const user = await Admin.findById(payload.id).select("email role courses");
    if (!user) {
      return Response.json({ message: "User not found" }, { status: 404 });
    }

   return Response.json({
  admin: {
    email: user.email,
    role: user.role,
    courses: user.courses,
  },
});

  },
},


  /* ---------- USERS ---------- */
  "/api/admin/users": {
    async GET(req: Request) {
      const token = getCookie(req, "admin_session");
      if (!token) return Response.json({ message: "Unauthorized" }, { status: 401 });

      const payload = await verifySession(token);
      if (!payload || payload.role !== "admin") {
        return Response.json({ message: "Unauthorized" }, { status: 401 });
      }

      const users = await Admin.find()
        .select("_id email role courses")
        .sort({ createdAt: -1 });

      return Response.json({
        users: users.map((u) => ({
          id: u._id.toString(),
          email: u.email,
          role: u.role,
          courses: u.courses,
        })),
      });
    },
  },

  /* ---------- CREATE ADMIN / INSTRUCTOR ---------- */
"/api/admin/create": {
  async POST(req: Request) {
    try {
      /* ---------- AUTH ---------- */
      const token = getCookie(req, "admin_session");
      if (!token) {
        return Response.json({ message: "Unauthorized" }, { status: 401 });
      }

      const payload = await verifySession(token);
      if (!payload || payload.role !== "admin") {
        return Response.json({ message: "Unauthorized" }, { status: 401 });
      }

      /* ---------- BODY ---------- */
      const { email, password, role, courses } = await req.json();

      if (!email || !password || !role) {
        return Response.json(
          { message: "Missing required fields" },
          { status: 400 }
        );
      }

      if (role === "instructor" && (!courses || courses.length === 0)) {
        return Response.json(
          { message: "Instructor must have courses" },
          { status: 400 }
        );
      }

      /* ---------- DUPLICATE CHECK ---------- */
      const existing = await Admin.findOne({
        email: email.toLowerCase(),
      });

      if (existing) {
        return Response.json(
          { message: "User already exists" },
          { status: 409 }
        );
      }

      /* ---------- CREATE ---------- */
      const user = await Admin.create({
        email: email.toLowerCase(),
        password, // hashed by schema pre-save
        role,
        courses: role === "instructor" ? courses : [],
      });

      /* ---------- RESPONSE ---------- */
      return Response.json(
        {
          user: {
            id: user._id.toString(),
            email: user.email,
            role: user.role,
            courses: user.courses,
          },
        },
        { status: 201 }
      );
    } catch (err) {
      console.error("ADMIN CREATE ERROR:", err);
      return Response.json(
        { message: "Internal server error" },
        { status: 500 }
      );
    }
  },
},

  /* ---------- UPDATE / DELETE ---------- */
  "/api/admin/users/:id": {
    async PUT(req: Request) {
      const token = getCookie(req, "admin_session");
      if (!token) return Response.json({ message: "Unauthorized" }, { status: 401 });

      const payload = await verifySession(token);
      if (!payload || payload.role !== "admin") {
        return Response.json({ message: "Unauthorized" }, { status: 401 });
      }

      const { role, courses } = await req.json();
      const user = await Admin.findByIdAndUpdate(
        req.params.id,
        { role, courses },
        { new: true }
      ).select("_id email role courses");

      return Response.json({
        user: {
          id: user!._id.toString(),
          email: user!.email,
          role: user!.role,
          courses: user!.courses,
        },
      });
    },

    async DELETE(req: Request) {
      const token = getCookie(req, "admin_session");
      if (!token) return Response.json({ message: "Unauthorized" }, { status: 401 });

      const payload = await verifySession(token);
      if (!payload || payload.role !== "admin") {
        return Response.json({ message: "Unauthorized" }, { status: 401 });
      }

      await Admin.findByIdAndDelete(req.params.id);
      return Response.json({ message: "User deleted" });
    },
  },
};
