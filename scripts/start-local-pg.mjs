#!/usr/bin/env node
/**
 * تشغيل PostgreSQL محلي مضمّن (بدون تثبيت نظامي) — مفيد للتطوير.
 *
 * المتطلبات: npm install embedded-postgres
 * التشغيل:  node scripts/start-local-pg.mjs
 *
 * يبدأ PostgreSQL على المنفذ 5432 وينشئ قاعدة app_db
 * ثم يبقى الخادم قيد التشغيل (اضغط Ctrl+C للإيقاف).
 */
import EmbeddedPostgres from "embedded-postgres";

const PORT = Number(process.env.PGPORT || 5432);
const DATABASE_DIR = process.env.PGDATA || "/tmp/bionova-pgdata";

const pg = new EmbeddedPostgres({
  databaseDir: DATABASE_DIR,
  user: "postgres",
  password: "postgres",
  port: PORT,
  persistent: true,
});

try {
  await pg.initialise();
} catch (e) {
  console.log("initdb: تم تخطيه (دليل البيانات موجود بالفعل)");
}

await pg.start();
console.log(`✅ PostgreSQL يعمل على المنفذ ${PORT}`);

try {
  await pg.createDatabase("app_db");
  console.log("✅ قاعدة البيانات app_db جاهزة");
} catch {
  // موجودة بالفعل
}

console.log("DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:" + PORT + "/app_db");
console.log("اضغط Ctrl+C للإيقاف...");

const keepAlive = setInterval(() => {}, 1000);
const shutdown = async () => {
  clearInterval(keepAlive);
  await pg.stop();
  process.exit(0);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
