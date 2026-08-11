import { db } from "@/db";
import { users } from "@/db/schema";
import { signToken } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "بيانات غير صالحة" },
        { status: 400 }
      );
    }
    
    const { name, email, password, level, wilaya } = body;

    if (!name || !email || !password) {
      return Response.json(
        { error: "جميع الحقول مطلوبة" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        { error: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" },
        { status: 400 }
      );
    }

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
