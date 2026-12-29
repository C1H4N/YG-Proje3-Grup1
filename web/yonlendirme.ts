import { createRouter, createWebHistory } from "vue-router";
import DanismanSayfasi from "./danisman/DanismanSayfasi.vue";
import KullaniciSecimi from "./KullaniciSecimi.vue";
import GecmisSayfasi from "./ogrenci/GecmisSayfasi.vue";
import OneriIstemeSayfasi from "./oneri/OneriIstemeSayfasi.vue";
import OneriSayfasi from "./oneri/OneriSayfasi.vue";
import OgrenciDuzeni from "./ogrenci/OgrenciDuzeni.vue";
import OnerilerSayfasi from "./ogrenci/OnerilerSayfasi.vue";
import PanoSayfasi from "./ogrenci/PanoSayfasi.vue";
import PlanSayfasi from "./ogrenci/PlanSayfasi.vue";
import ProfilSayfasi from "./ogrenci/ProfilSayfasi.vue";
import { kullaniciBirak, rol } from "./oturum";
import YonetimSayfasi from "./yonetim/YonetimSayfasi.vue";

declare module "vue-router" {
  interface RouteMeta {
    baslik?: string;
    /** Sayfayı yalnızca bu demo rol açabilir. */
    rol?: "ogrenci" | "danisman";
  }
}

export const yonlendirme = createRouter({
  history: createWebHistory(),
  scrollBehavior: (_hedef, _onceki, konum) => konum ?? { top: 0 },
  routes: [
    { path: "/", component: KullaniciSecimi, meta: { baslik: "Kullanıcı seçimi" } },
    {
      path: "/ogrenci",
      component: OgrenciDuzeni,
      meta: { rol: "ogrenci" },
      redirect: "/pano",
      children: [
        { path: "/pano", component: PanoSayfasi, meta: { baslik: "Pano" } },
        { path: "/gecmis", component: GecmisSayfasi, meta: { baslik: "Akademik geçmiş" } },
        { path: "/plan", component: PlanSayfasi, meta: { baslik: "Dönem planı" } },
        { path: "/oneriler", component: OnerilerSayfasi, meta: { baslik: "Öneri geçmişi" } },
        { path: "/oneriler/yeni", component: OneriIstemeSayfasi, meta: { baslik: "AI ders önerisi" } },
        { path: "/oneriler/:oneriId(\\d+)", component: OneriSayfasi, meta: { baslik: "AI ders önerisi" } },
        { path: "/profil", component: ProfilSayfasi, meta: { baslik: "Akademik profil" } },
      ],
    },
    {
      path: "/danisman/:ogrenciId(\\d+)?",
      component: DanismanSayfasi,
      meta: { baslik: "Danışman görünümü", rol: "danisman" },
    },
    { path: "/yonetim", component: YonetimSayfasi, meta: { baslik: "Ders ve dönem yönetimi" } },
    { path: "/:yol(.*)*", redirect: "/" },
  ],
});

yonlendirme.beforeEach((hedef) => (hedef.meta.rol && hedef.meta.rol !== rol.value ? "/" : true));
yonlendirme.afterEach((hedef, _onceki, engel) => {
  // Kullanıcı sayfada kalmayı seçtiyse başlık da değişmez.
  if (engel) return;
  // Seçim, başlangıç sayfasına varınca silinir; daha önce silinirse planda kalan öğrenci kaydedemez.
  if (hedef.path === "/") kullaniciBirak();
  document.title = `${hedef.meta.baslik ?? "Başlangıç"} · Ders Planlama`;
});
