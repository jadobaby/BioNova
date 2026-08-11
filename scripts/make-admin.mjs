#!/usr/bin/env node
/**
 * منح صلاحيات المشرف (admin) لمستخدم عبر بريده الإلكتروني.
 *
 * الاستخدام:
 *   npm run make-admin -- someone@example.com
 *
 * أو مع قاعدة بيانات مختلفة:
 *   DATABASE_URL=postgresql://... npm run make-admin -- someone@example.com
 */
import pg from "pg";

const { Pool } = pg;

const email = process.argv[2];

if (!email) {
  console.error("الاستخدام: npm run make-admin -- <email>");
  process.exit(1);
}

const databaseUrl =
  process.env.DATABASE_URL ||
  "postgresql://postgres:postgres@127.0.0.1:5432/app_db";

const pool = new Pool({ connectionString: databaseUrl });

try {
  const result = await pool.query(
    "UPDATE users SET role = 'admin' WHERE email = $1 RETURNING id, name, email, role",
    [email]
  );

  if (result.rowCount === 0) {
    console.error(`✗ لا يوجد مستخدم بالبريد: ${email}`);
    process.exit(1);
  }

  const user = result.rows[0];
  console.log(`✓ تم منح صلاحيات المشرف لـ: ${user.name} (${user.email})`);
  console.log("  الدور الحالي:", user.role);
} catch (error) {
  console.error("✗ حدث خطأ:", error.message);
  process.exit(1);
} finally {
  await pool.end();
}
