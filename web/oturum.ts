// Seçilen demo kullanıcı (KK-03). Gerçek bir giriş değildir; sayfa yenilenince seçim korunur.
import { computed, ref } from "vue";

const ANAHTAR = "demo-kullanici";
const kayitli = localStorage.getItem(ANAHTAR) ?? "";
/** `X-Demo-Kullanici` başlığının değeri: "ogrenci:1", "danisman" ya da seçim yoksa "" */
export const demoKullanici = ref(/^(danisman|ogrenci:[1-9]\d*)$/.test(kayitli) ? kayitli : "");

export const rol = computed(() => (demoKullanici.value.startsWith("ogrenci:") ? "ogrenci" : demoKullanici.value));
export const ogrenciId = computed(() => Number(demoKullanici.value.split(":")[1] ?? 0));

export function kullaniciSec(kullanici: string): void {
  demoKullanici.value = kullanici;
  localStorage.setItem(ANAHTAR, kullanici);
}

export function kullaniciBirak(): void {
  demoKullanici.value = "";
  localStorage.removeItem(ANAHTAR);
}
