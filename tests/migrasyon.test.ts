import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { baglan } from "../server/db/baglanti.js";
import { migrasyonlariUygula, seedYukle } from "../server/db/migrasyon.js";
import { testVeriTabani } from "./yardimci.js";

let klasor: string;
beforeEach(() => {
  klasor = mkdtempSync(join(tmpdir(), "migrasyon-"));
});
afterEach(() => rmSync(klasor, { recursive: true }));

const yaz = (ad: string, sql: string) => writeFileSync(join(klasor, ad), sql);

test("dosyalar sırayla ve yalnızca bir kez uygulanır", () => {
  yaz("002_b.sql", "INSERT INTO a VALUES (1);");
  yaz("001_a.sql", "CREATE TABLE a (id INTEGER) STRICT;");
  const db = baglan(":memory:");
  expect(migrasyonlariUygula(db, klasor)).toEqual(["001_a.sql", "002_b.sql"]);
  expect(migrasyonlariUygula(db, klasor)).toEqual([]);
});

test("hatalı dosya yarım kalmaz", () => {
  yaz("001_a.sql", "CREATE TABLE a (id INTEGER) STRICT; INSERT INTO yok VALUES (1);");
  const db = baglan(":memory:");
  expect(() => migrasyonlariUygula(db, klasor)).toThrow();
  expect(db.prepare("SELECT name FROM sqlite_master WHERE name = 'a'").get()).toBeUndefined();
  expect(db.prepare("SELECT dosya FROM sema_gecmisi").all()).toEqual([]);
});

test("ad kuralına uymayan dosya reddedilir", () => {
  yaz("sema.sql", "SELECT 1;");
  expect(() => migrasyonlariUygula(baglan(":memory:"), klasor)).toThrow("sema.sql");
});

test("yabancı anahtar ihlali reddedilir", () => {
  const db = baglan(":memory:");
  db.exec("CREATE TABLE ust (id INTEGER PRIMARY KEY) STRICT");
  db.exec("CREATE TABLE alt (ust_id INTEGER REFERENCES ust (id)) STRICT");
  expect(() => db.exec("INSERT INTO alt VALUES (99)")).toThrow("FOREIGN KEY");
});

test("projenin şeması ve örnek verisi boş veri tabanına kurulur", () => {
  const db = testVeriTabani();
  seedYukle(db);
  expect(db.pragma("foreign_key_check")).toEqual([]);
});

test("projedeki bütün tablolar STRICT tanımlıdır (KK-07)", () => {
  const gevsek = testVeriTabani()
    .prepare("SELECT name FROM pragma_table_list WHERE schema = 'main' AND type = 'table' AND strict = 0 AND name NOT LIKE 'sqlite_%'")
    .pluck()
    .all();
  expect(gevsek).toEqual([]);
});
