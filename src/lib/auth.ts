import jwt from "jsonwebtoken";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      "JWT_SECRET is required. Set it in .env.local (e.g. a long random string)."
    );
  }
  return secret;
}

const JWT_SECRET = getJwtSecret();

export function signToken(payload: { userId: string; email: string }) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string; email: string };
  } catch {
    return null;
  }
}

export function getTokenFromHeader(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  return authHeader.slice(7);
}

export function getUserFromRequest(request: Request) {
  const token = getTokenFromHeader(request);
  if (!token) return null;
  return verifyToken(token);
}

/**
 * التحقق من أن المستخدم الحالي يملك صلاحيات المشرف (admin).
 * يتحقق من الدور في قاعدة البيانات وليس من التوكن فقط،
 * حتى لا يمكن تزوير صلاحيات المشرف بتغيير التوكن.
 */
export async function isAdmin(request: Request): Promise<boolean> {
  const user = getUserFromRequest(request);
  if (!user) return false;

  const [dbUser] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, user.userId))
    .limit(1);

  return dbUser?.role === "admin";
}
