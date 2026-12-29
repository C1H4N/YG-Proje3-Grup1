import { existsSync } from "node:fs";

// .env isteğe bağlıdır; dosya yoksa aşağıdaki varsayılanlar kullanılır.
if (existsSync(".env")) process.loadEnvFile(".env");

export const ayarlar = {
  port: Number(process.env.PORT || 3000),
  veriTabaniYolu: process.env.VERI_TABANI_YOLU || "data/app.db",
  aiAnahtari: process.env.AI_API_KEY?.trim() ?? "",
  aiModeli: process.env.AI_MODEL?.trim() || "gemini-3.5-flash-lite",
};
