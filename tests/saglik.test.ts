import request from "supertest";
import { expect, test } from "vitest";
import { uygulamaOlustur } from "../server/uygulama.js";
import { testVeriTabani } from "./yardimci.js";

test("sağlık ucu veri tabanına ulaşır", async () => {
  const yanit = await request(uygulamaOlustur(testVeriTabani())).get("/api/saglik");
  expect(yanit.status).toBe(200);
  expect(yanit.body.durum).toBe("calisiyor");
});

test("bilinmeyen uç JSON 404 döndürür", async () => {
  const yanit = await request(uygulamaOlustur(testVeriTabani())).get("/api/yok");
  expect(yanit.status).toBe(404);
  expect(yanit.body.hata).toBe("Uç bulunamadı.");
});

test("veri tabanı hatasının ayrıntısı istemciye gitmez", async () => {
  const db = testVeriTabani();
  db.close();
  const yanit = await request(uygulamaOlustur(db)).get("/api/saglik");
  expect(yanit.status).toBe(500);
  expect(yanit.body).toEqual({ hata: "Beklenmeyen bir hata oluştu." });
});

test("bozuk JSON gövdesi 400 döndürür", async () => {
  const yanit = await request(uygulamaOlustur(testVeriTabani()))
    .post("/api/saglik")
    .set("Content-Type", "application/json")
    .send("{bozuk");
  expect(yanit.status).toBe(400);
});
