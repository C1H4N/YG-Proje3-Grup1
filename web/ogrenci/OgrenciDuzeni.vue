<script setup lang="ts">
// Öğrenci ekranlarının ortak çerçevesi. Menü masaüstünde üstte, mobilde altta durur.
import { CalendarDays, History, LayoutDashboard, Sparkles } from "@lucide/vue";
import { useRoute, useRouter } from "vue-router";
import { api, ApiHatasi } from "@/api";
import UstBar from "@/components/UstBar.vue";
import YuklemeDurumu from "@/components/YuklemeDurumu.vue";
import { kullaniciBirak, ogrenciId } from "@/oturum";
import type { Ogrenci } from "@/tipler";
import { veriGetir } from "@/veri";

const MENU = [
  { ad: "Pano", adres: "/pano", ikon: LayoutDashboard },
  { ad: "Geçmiş", adres: "/gecmis", ikon: History },
  { ad: "Plan", adres: "/plan", ikon: CalendarDays },
  { ad: "Öneriler", adres: "/oneriler", ikon: Sparkles },
];

const rota = useRoute();
/** "/oneriler/yeni" gibi alt sayfalarda da menü ögesi seçili görünür. */
const seciliMi = (adres: string) => (rota.path === adres || rota.path.startsWith(`${adres}/`) ? "page" : undefined);

const yonlendirme = useRouter();
const { veri: ogrenci, hata, yenile } = veriGetir(async () => {
  try {
    return await api<Ogrenci>(`/ogrenciler/${ogrenciId.value}`);
  } catch (sorun) {
    // Öğrenci silinmiş ya da veri tabanı sıfırlanmışsa seçim geçersizdir.
    if (sorun instanceof ApiHatasi && sorun.status === 404) {
      kullaniciBirak();
      await yonlendirme.replace("/");
    }
    throw sorun;
  }
});
</script>

<template>
  <div class="pb-24 md:pb-0">
    <UstBar>
      <template #menu>
        <nav aria-label="Ana menü" class="hidden gap-1 md:flex">
          <RouterLink
            v-for="{ ad, adres } in MENU"
            :key="adres"
            :to="adres"
            :aria-current="seciliMi(adres)"
            class="inline-flex min-h-11 items-center rounded-full px-4 font-semibold transition-colors duration-[120ms] ease-out hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
          >
            {{ ad }}
          </RouterLink>
        </nav>
      </template>
      <template #kisi>
        <RouterLink
          to="/profil"
          class="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline aria-[current=page]:text-accent-foreground aria-[current=page]:underline"
        >
          <span class="max-w-28 truncate sm:max-w-48">{{ ogrenci?.takma_ad }}</span>
          <span><template v-if="ogrenci">&nbsp;· </template>Profil</span>
        </RouterLink>
      </template>
    </UstBar>

    <main class="mx-auto max-w-[1180px] space-y-5 px-4 py-7 sm:px-7">
      <RouterView v-if="ogrenci" v-slot="{ Component }">
        <component :is="Component" :ogrenci="ogrenci" @profil-degisti="yenile" />
      </RouterView>
      <YuklemeDurumu v-else :hata="hata" @tekrar="yenile" />
    </main>

    <nav
      aria-label="Alt menü"
      class="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <RouterLink
        v-for="{ ad, adres, ikon } in MENU"
        :key="adres"
        :to="adres"
        :aria-current="seciliMi(adres)"
        class="flex min-h-16 flex-col items-center justify-center gap-1 text-sm font-semibold aria-[current=page]:text-accent-foreground aria-[current=page]:underline aria-[current=page]:underline-offset-4"
      >
        <component :is="ikon" class="size-5" aria-hidden="true" />
        {{ ad }}
      </RouterLink>
    </nav>
  </div>
</template>
