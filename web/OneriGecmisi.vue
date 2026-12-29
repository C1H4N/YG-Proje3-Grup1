<script setup lang="ts">
// Öneri geçmişi (E7 ve E8'deki bölüm). Salt okunurdur; öğrenci ve danışman ekranı aynı bileşeni kullanır.
import { api } from "@/api";
import { buttonVariants } from "@/components/ui/button";
import YuklemeDurumu from "@/components/YuklemeDurumu.vue";
import { KARAR_ADI, tarihYaz, type Oneri } from "@/tipler";
import { veriGetir } from "@/veri";

/** baslikDuzeyi: öğrenci sayfasında ana başlık (1), danışman sayfasında bölüm başlığıdır (2). */
// Karar yalnızca öğrenci sayfasında verilir; danışman görünümü salt okunurdur (FR-10.2).
const props = defineProps<{ ogrenciId: number; baslikDuzeyi: 1 | 2; kararVerilebilir?: boolean }>();

const {
  veri: oneriler,
  hata,
  yenile,
} = veriGetir(
  () => api<Oneri[]>(`/ogrenciler/${props.ogrenciId}/oneriler`),
  () => props.ogrenciId,
);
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
      <slot name="eylem" />
    </header>

    <YuklemeDurumu v-if="!oneriler || hata" :hata="hata" @tekrar="yenile" />
    <p v-else-if="oneriler.length === 0" class="rounded-lg bg-card p-5">Henüz öneri yok.</p>

    <ol v-else class="space-y-4">
      <li v-for="oneri in oneriler" :key="oneri.oneri_id" class="space-y-3 rounded-lg bg-card p-5 break-words">
        <component :is="`h${baslikDuzeyi + 1}`" class="text-base">
          {{ tarihYaz(oneri.olusturulma_zamani) }} · {{ oneri.donem_adi }}
        </component>
        <ul class="flex flex-wrap gap-2 text-sm font-semibold">
          <li class="rounded-sm bg-muted px-2 py-1">{{ KARAR_ADI[oneri.kullanici_karari] }}</li>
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

        <RouterLink
          v-if="kararVerilebilir && oneri.kullanici_karari === 'beklemede'"
          :to="`/oneriler/${oneri.oneri_id}`"
          :class="buttonVariants({ variant: 'secondary' })"
        >
          İncele ve karar ver
        </RouterLink>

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
              <component :is="`h${baslikDuzeyi + 2}`" class="font-semibold">Denetim sonucu (planla birlikte {{ oneri.dogrulama_sonucu.toplam_akts }} AKTS)</component>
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
                {{ KARAR_ADI[oneri.kullanici_karari] }}
                <template v-if="oneri.karar_zamani">· {{ tarihYaz(oneri.karar_zamani) }}</template>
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
