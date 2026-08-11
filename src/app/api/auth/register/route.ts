import { db } from "@/db";
import { users } from "@/db/schema";
import { signToken } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "بيانات غير صالحة" },
        { status: 400 }
      );
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "جميع الحقول مطلوبة" },
        { status: 400 }
      );
    }

    const { name, email, password, level, wilaya } = parsed.data;

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return Response.json(
        { error: "البريد الإلكتروني مستخدم بالفعل" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [user] = await db
      .insert(users)
      .values({
        name,
        email,
        password: hashedPassword,
        // الأمان: الدور يُفرض دائمًا كأستاذ (teacher) عند التسجيل الذاتي.
        // لا يمكن لأي مستخدم منح نفسه صلاحيات المشرف. تُمنح صلاحيات admin
        // فقط عبر سكربت المشرف: npm run make-admin -- <email>
        role: "teacher",
        level: level || null,
        wilaya: wilaya || null,
      })
      .returning();

    const token = signToken({ userId: user.id, email: user.email });

    return Response.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        level: user.level,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    return Response.json(
      { error: "حدث خطأ أثناء التسجيل" },
      { status: 500 }
    );
  }
}
