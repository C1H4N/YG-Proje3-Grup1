<script setup lang="ts">
// Öneri geçmişi (E7 ve E8'deki bölüm). Salt okunurdur; öğrenci ve danışman ekranı aynı bileşeni kullanır.
import { api } from "@/api";
import YuklemeDurumu from "@/components/YuklemeDurumu.vue";
import type { Dogrulama } from "@/tipler";
import { veriGetir } from "@/veri";

interface Oneri {
  oneri_id: number;
  donem_adi: string;
  ozet: string;
  genel_gerekce: string;
  onerilen_dersler: { kod: string; ad: string | null; gerekce: string; hedef_baglantisi: string }[];
  dayandigi_bilgiler: { hedef?: string; tamamlanan_ders_kodlari?: string[]; dikkate_alinan_kisitlar?: string[] };
  belirsizlik_ve_uyarilar: string[];
  model_adi: string;
  model_surumu: string;
  dogrulama_sonucu: Dogrulama;
  kullanici_karari: "beklemede" | "kabul_edildi" | "reddedildi" | "duzenlendi";
  kullanici_notu: string | null;
  olusturulma_zamani: string;
  karar_zamani: string | null;
}

/** baslikDuzeyi: öğrenci sayfasında ana başlık (1), danışman sayfasında bölüm başlığıdır (2). */
const props = defineProps<{ ogrenciId: number; baslikDuzeyi: 1 | 2 }>();

const KARAR_METNI = {
  beklemede: "Karar bekliyor",
  kabul_edildi: "Kabul edildi",
  reddedildi: "Reddedildi",
  duzenlendi: "Düzenlendi",
};

const {
  veri: oneriler,
  hata,
  yenile,
} = veriGetir(
  () => api<Oneri[]>(`/ogrenciler/${props.ogrenciId}/oneriler`),
  () => props.ogrenciId,
);

/** Sunucu zamanı UTC'dir: "2026-12-21 17:00:00" */
function tarih(zaman: string): string {
  return new Date(`${zaman.replace(" ", "T")}Z`).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
}
</script>

<template>
  <section aria-labelledby="oneri-gecmisi-baslik" class="space-y-4">
    <header class="space-y-1">
      <component
        :is="`h${baslikDuzeyi}`"
        id="oneri-gecmisi-baslik"
        :class="baslikDuzeyi === 1 ? 'text-[30px] sm:text-[36px]' : 'text-[22px]'"
      >
        Öneri geçmişi
      </component>
      <p>En yeni öneri üsttedir. Öneriler tavsiyedir; resmi akademik danışmanlık kararının yerine geçmez.</p>
    </header>

    <YuklemeDurumu v-if="!oneriler || hata" :hata="hata" @tekrar="yenile" />
    <p v-else-if="oneriler.length === 0" class="rounded-lg bg-card p-5">Henüz öneri yok.</p>

    <ol v-else class="space-y-4">
      <li v-for="oneri in oneriler" :key="oneri.oneri_id" class="space-y-3 rounded-lg bg-card p-5 break-words">
        <component :is="`h${baslikDuzeyi + 1}`" class="text-base">
          {{ tarih(oneri.olusturulma_zamani) }} · {{ oneri.donem_adi }}
        </component>
        <ul class="flex flex-wrap gap-2 text-sm font-semibold">
          <li class="rounded-sm bg-muted px-2 py-1">{{ KARAR_METNI[oneri.kullanici_karari] }}</li>
          <li
            class="rounded-sm px-2 py-1"
            :class="oneri.dogrulama_sonucu.gecerli ? 'bg-muted' : 'bg-destructive-soft text-destructive'"
          >
            Kural denetimi: {{ oneri.dogrulama_sonucu.gecerli ? "uygun" : "ihlal var" }}
          </li>
        </ul>
        <p>
          {{ oneri.onerilen_dersler.length }} ders önerildi:
          {{ oneri.onerilen_dersler.map((ders) => ders.kod).join(", ") }}
        </p>

        <details class="group">
          <summary class="flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
            <span aria-hidden="true" class="group-open:rotate-90">▸</span>Ayrıntı
          </summary>
          <div class="space-y-4 pt-2">
            <div>
              <component :is="`h${baslikDuzeyi + 2}`" class="font-semibold">Gerekçe</component>
              <p>{{ oneri.ozet }}</p>
              <p>{{ oneri.genel_gerekce }}</p>
              <ul class="divide-y divide-border">
                <li v-for="(ders, sira) in oneri.onerilen_dersler" :key="sira" class="py-2">
                  <strong>{{ ders.kod }} {{ ders.ad ?? "(katalogda yok)" }}</strong>
                  <p>{{ ders.gerekce }}</p>
                  <p>{{ ders.hedef_baglantisi }}</p>
                </li>
              </ul>
            </div>

            <div class="space-y-2">
              <component :is="`h${baslikDuzeyi + 2}`" class="font-semibold">Denetim sonucu ({{ oneri.dogrulama_sonucu.toplam_akts }} AKTS)</component>
              <p v-if="oneri.dogrulama_sonucu.gecerli">Kural hatası yok.</p>
              <p
                v-for="(bulgu, sira) in oneri.dogrulama_sonucu.hatalar"
                :key="`hata-${sira}`"
                class="rounded-md bg-destructive-soft p-3 text-destructive"
              >
                Hata: {{ bulgu.mesaj }} ({{ bulgu.kural_id }})
              </p>
              <p
                v-for="(bulgu, sira) in oneri.dogrulama_sonucu.uyarilar"
                :key="`uyari-${sira}`"
                class="rounded-md bg-warning-soft p-3 text-warning"
              >
                Uyarı: {{ bulgu.mesaj }} ({{ bulgu.kural_id }})
              </p>
            </div>

            <div>
              <component :is="`h${baslikDuzeyi + 2}`" class="font-semibold">Karar</component>
              <p>
                {{ KARAR_METNI[oneri.kullanici_karari] }}
                <template v-if="oneri.karar_zamani">· {{ tarih(oneri.karar_zamani) }}</template>
              </p>
              <p v-if="oneri.kullanici_notu">Not: {{ oneri.kullanici_notu }}</p>
            </div>

            <div>
              <component :is="`h${baslikDuzeyi + 2}`" class="font-semibold">Dayandığı bilgiler</component>
              <p v-if="oneri.dayandigi_bilgiler.hedef">Hedef: {{ oneri.dayandigi_bilgiler.hedef }}</p>
              <p v-if="oneri.dayandigi_bilgiler.tamamlanan_ders_kodlari?.length">
                Tamamlanan dersler: {{ oneri.dayandigi_bilgiler.tamamlanan_ders_kodlari.join(", ") }}
              </p>
              <p v-if="oneri.dayandigi_bilgiler.dikkate_alinan_kisitlar?.length">
                Kısıtlar: {{ oneri.dayandigi_bilgiler.dikkate_alinan_kisitlar.join(", ") }}
              </p>
              <p v-for="(belirsizlik, sira) in oneri.belirsizlik_ve_uyarilar" :key="sira">
                Belirsizlik: {{ belirsizlik }}
              </p>
              <p class="text-sm text-muted-foreground">Model: {{ oneri.model_adi }} ({{ oneri.model_surumu }})</p>
            </div>
          </div>
        </details>
      </li>
    </ol>
  </section>
</template>
