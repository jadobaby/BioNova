import { db } from "@/db";
import { users } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { updateProfileSchema } from "@/lib/validation";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json({ error: "غير مصرح" }, { status: 401 });
    }

    const [profile] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        level: users.level,
        wilaya: users.wilaya,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, user.userId))
      .limit(1);

    if (!profile) {
      return Response.json({ error: "المستخدم غير موجود" }, { status: 404 });
    }

    return Response.json({ user: profile });
  } catch (error) {
    console.error("Get profile error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return Response.json({ error: "غير مصرح" }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "بيانات غير صالحة" }, { status: 400 });
    }

    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "لا توجد حقول للتحديث" },
        { status: 400 }
      );
    }

    const { name, level, wilaya, currentPassword, newPassword } = parsed.data;

    const updates: Partial<{
      name: string;
      level: string | null;
      wilaya: string | null;
      password: string;
    }> = {};

    if (name) updates.name = name;
    if (level !== undefined) updates.level = level || null;
    if (wilaya !== undefined) updates.wilaya = wilaya || null;

    // Handle password change
    if (newPassword) {
      if (!currentPassword) {
        return Response.json(
          { error: "كلمة المرور الحالية مطلوبة" },
          { status: 400 }
        );
      }

      const [currentUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, user.userId))
        .limit(1);

      const valid = await bcrypt.compare(currentPassword, currentUser.password);
      if (!valid) {
        return Response.json(
          { error: "كلمة المرور الحالية غير صحيحة" },
          { status: 400 }
        );
      }

      updates.password = await bcrypt.hash(newPassword, 10);
    }

    const [updated] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, user.userId))
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        level: users.level,
        wilaya: users.wilaya,
      });

    return Response.json({ user: updated });
  } catch (error) {
    console.error("Update profile error:", error);
    return Response.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
