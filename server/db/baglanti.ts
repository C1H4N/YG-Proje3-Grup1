import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

export type VeriTabani = Database.Database;

export function baglan(yol: string): VeriTabani {
  if (yol !== ":memory:") mkdirSync(dirname(yol), { recursive: true });
  const db = new Database(yol);
  // SQLite yabancı anahtarları varsayılan olarak denetlemez; her bağlantıda açılmalıdır.
  db.pragma("foreign_keys = ON");
  return db;
}
