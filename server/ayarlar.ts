import { existsSync } from "node:fs";

// .env isteğe bağlıdır; dosya yoksa aşağıdaki varsayılanlar kullanılır.
if (existsSync(".env")) process.loadEnvFile(".env");

export const ayarlar = {
  port: Number(process.env.PORT || 3000),
  veriTabaniYolu: process.env.VERI_TABANI_YOLU || "data/app.db",
};
