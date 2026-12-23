import type { RequestHandler } from "express";

/**
 * `/ogrenciler/:id` altındaki uçlarda demo kullanıcıyı denetler (docs/p3-08-api.md, 1. bölüm).
 * Öğrenci yalnızca kendi verisine erişir; danışman herkesi okur, hiçbir şeyi değiştiremez (KK-03).
 */
export const demoKullaniciDenetimi: RequestHandler = (istek, yanit, sonraki) => {
  const kullanici = istek.get("X-Demo-Kullanici") ?? "";
  if (!/^(danisman|ogrenci:[1-9]\d*)$/.test(kullanici)) {
    yanit.status(401).json({ hata: "Önce bir demo kullanıcı seçin." });
    return;
  }
  const izinli = kullanici === "danisman" ? istek.method === "GET" : kullanici === `ogrenci:${istek.params.id}`;
  if (!izinli) {
    yanit.status(403).json({ hata: "Bu işlem için yetkiniz yok." });
    return;
  }
  sonraki();
};
