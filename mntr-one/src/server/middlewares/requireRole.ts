import { requireAuth } from "./requireAuth";
import type { Role } from "../auth/roles"

export function requireRole(allowedRoles: Role[]) {
  return async (req: Request) => {
    const session = await requireAuth(req);

    if (!session) {
      return {
        ok: false,
        response: Response.json(
          { message: "Unauthorized" },
          { status: 401 }
        ),
      };
    }

    if (!allowedRoles.includes(session.role as Role)) {
      return {
        ok: false,
        response: Response.json(
          { message: "Forbidden" },
          { status: 403 }
        ),
      };
    }

    return { ok: true, session };
  };
}
