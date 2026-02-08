import { verifySession } from "../utils/session";

export interface SessionUser {
  id: string;
  role: string;
}

export async function requireAuth(req: Request): Promise<SessionUser | null> {
  const cookie = req.headers.get("cookie");
  if (!cookie) return null;

  const match = cookie.match(/admin_session=([^;]+)/);
  if (!match) return null;

  return verifySession(match[1]);
}
