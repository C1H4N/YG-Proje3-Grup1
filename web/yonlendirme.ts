import { createRouter, createWebHistory } from "vue-router";
import BaglantiSayfasi from "./BaglantiSayfasi.vue";
import YonetimSayfasi from "./yonetim/YonetimSayfasi.vue";

export const yonlendirme = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: BaglantiSayfasi },
    { path: "/yonetim", component: YonetimSayfasi },
    { path: "/:yol(.*)*", redirect: "/" },
  ],
});
