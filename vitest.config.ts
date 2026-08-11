import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // المحركات النقية لا تحتاج قاعدة بيانات، لكن chunking يستورد الوحدة
    // التي تتطلب DATABASE_URL عند الاستيراد — نزودها بقيمة افتراضية
    env: {
      DATABASE_URL: "postgresql://postgres:postgres@127.0.0.1:5432/app_db",
      JWT_SECRET: "test-secret",
    },
  },
});
