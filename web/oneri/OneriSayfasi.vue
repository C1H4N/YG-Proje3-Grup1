<script setup lang="ts">
// E6 ve E6-ihlal: tek bir öneri ve öğrencinin kararı (FR-07, NFR-06). Karar bir kez verilir.
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { toast } from "vue-sonner";
import { api, hataMesaji } from "@/api";
import FormAlani from "@/components/FormAlani.vue";
import YuklemeDurumu from "@/components/YuklemeDurumu.vue";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import KuralMesajlari from "@/plan/KuralMesajlari.vue";
import { KARAR_ADI, ONCELIK_ADI, tarihYaz, type Ders, type Ogrenci, type Oneri } from "@/tipler";
import { veriGetir } from "@/veri";
import { planaEkleAdresi } from "./plana-ekle";
import TavsiyeUyarisi from "./TavsiyeUyarisi.vue";

type Karar = Exclude<Oneri["kullanici_karari"], "beklemede">;

const props = defineProps<{ ogrenci: Ogrenci }>();
defineEmits<{ profilDegisti: [] }>();

const rota = useRoute();
const yonlendirme = useRouter();
const { veri, hata, yenile } = veriGetir(
  async () => {
    const [oneriler, dersler] = await Promise.all([
      api<Oneri[]>(`/ogrenciler/${props.ogrenci.id}/oneriler`),
      api<Ders[]>("/dersler"),
    ]);
    return { oneri: oneriler.find(({ oneri_id }) => oneri_id === Number(rota.params.oneriId)), dersler };
  },
  () => rota.params.oneriId,
);
const oneri = computed(() => veri.value?.oneri);
const denetim = computed(() => oneri.value?.dogrulama_sonucu);
const akts = (kod: string) => veri.value?.dersler.find((ders) => ders.kod === kod)?.akts;
const onerilenAkts = computed(() =>
  [...new Set(oneri.value?.onerilen_dersler.map(({ kod }) => kod))].reduce((toplam, kod) => toplam + (akts(kod) ?? 0), 0),
);

const not = ref("");
const kararHatasi = ref("");
const gonderiliyor = ref(false);

async function kararVer(karar: Karar) {
  if (gonderiliyor.value || !oneri.value) return;
  const { oneri_id, onerilen_dersler } = oneri.value;
  gonderiliyor.value = true;
  kararHatasi.value = "";
  try {
    await api(`/ogrenciler/${props.ogrenci.id}/oneriler/${oneri_id}/karar`, "PUT", {
      karar,
      kullanici_notu: not.value.trim() || null,
    });
    if (karar === "reddedildi") {
      toast.success("Öneri reddedildi. Planın değişmedi.");
      await yonlendirme.push("/oneriler");
    } else {
      toast.info("Dersler plana eklendi. Kontrol edip planı kaydet.");
      await yonlendirme.push(planaEkleAdresi(onerilen_dersler.map(({ kod }) => kod)));
    }
  } catch (sorun) {
    kararHatasi.value = hataMesaji(sorun);
  } finally {
    gonderiliyor.value = false;
  }
}
</script>

<template>
  <header>
    <h1 class="text-[30px] sm:text-[36px]">AI ders önerisi</h1>
    <p v-if="oneri">{{ oneri.donem_adi }} · {{ tarihYaz(oneri.olusturulma_zamani) }}</p>
  </header>

  <YuklemeDurumu v-if="!veri || hata" :hata="hata" @tekrar="yenile" />
  <div v-else-if="!oneri || !denetim" class="space-y-3 rounded-lg bg-card p-5">
    <p>Bu öneri bulunamadı.</p>
    <RouterLink to="/oneriler" :class="buttonVariants({ variant: 'secondary' })">Öneri geçmişi</RouterLink>
  </div>
  <template v-else>
    <TavsiyeUyarisi />
    <div class="grid grid-cols-[minmax(0,1fr)] items-start gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <section aria-labelledby="dersler-baslik" class="space-y-4 rounded-lg bg-card p-5 break-words">
        <h2 id="dersler-baslik" class="text-[22px]">Önerilen dersler · {{ onerilenAkts }} AKTS</h2>
        <p>
          <span
            class="rounded-sm px-2 py-1 text-sm font-semibold"
            :class="denetim.gecerli ? 'bg-foreground text-card' : 'bg-destructive text-card'"
          >
            Kural denetimi: {{ denetim.gecerli ? "uygun" : "ihlal var" }}
          </span>
        </p>
        <p>
          Öneri, istediğin andaki kayıtlı planınla birlikte denetlendi: {{ denetim.toplam_akts }} /
          {{ denetim.maksimum_akts }} AKTS.
        </p>
        <p v-if="!denetim.gecerli">
          <strong>{{ denetim.hatalar.length }} kural ihlali var.</strong> Dersler plana otomatik eklenmedi.
        </p>
        <KuralMesajlari :dogrulama="denetim" />
        <p>{{ oneri.ozet }}</p>
        <ul class="divide-y divide-border">
          <li v-for="(ders, sira) in oneri.onerilen_dersler" :key="sira" class="space-y-1 py-3">
            <p>
              <strong>{{ ders.kod }}</strong> {{ ders.ad ?? "(katalogda yok)" }}
              <template v-if="akts(ders.kod)"> · {{ akts(ders.kod) }} AKTS</template> · Öncelik: {{ ONCELIK_ADI[ders.oncelik] }}
            </p>
            <p class="text-sm"><strong>Neden:</strong> {{ ders.gerekce }}</p>
            <p class="text-sm"><strong>Hedefine katkısı:</strong> {{ ders.hedef_baglantisi }}</p>
          </li>
        </ul>

        <template v-if="oneri.kullanici_karari === 'beklemede'">
          <FormAlani v-slot="{ alan }" etiket="Karar notu (isteğe bağlı)" ipucu="Kişisel bilgi yazma. Bu not AI'ya gönderilmez.">
            <Input v-bind="alan" v-model="not" maxlength="500" autocomplete="off" />
          </FormAlani>
          <p v-if="kararHatasi" role="alert" class="rounded-md bg-destructive-soft p-3 text-destructive">Hata: {{ kararHatasi }}</p>
          <div class="flex flex-wrap gap-3">
            <Button v-if="denetim.gecerli" :disabled="gonderiliyor" @click="kararVer('kabul_edildi')">Kabul et</Button>
            <Button :variant="denetim.gecerli ? 'secondary' : 'default'" :disabled="gonderiliyor" @click="kararVer('duzenlendi')">
              Düzenle
            </Button>
            <Button variant="outline" :disabled="gonderiliyor" @click="kararVer('reddedildi')">Reddet</Button>
          </div>
          <p class="text-sm">
            <template v-if="denetim.gecerli">Kabul ettiğin ya da düzenlediğin dersler plan ekranına eklenir; planı sen kaydedersin.</template>
            <template v-else>Kural ihlali olan öneri kabul edilemez. Düzenle dersen dersler plan ekranında açılır, ihlali orada giderirsin.</template>
          </p>
        </template>
        <p v-else>
          <strong>Kararın:</strong> {{ KARAR_ADI[oneri.kullanici_karari] }}
          <template v-if="oneri.karar_zamani"> · {{ tarihYaz(oneri.karar_zamani) }}</template>
          <template v-if="oneri.kullanici_notu"><br /><strong>Notun:</strong> {{ oneri.kullanici_notu }}</template>
        </p>
      </section>

      <div class="space-y-5 break-words">
        <section aria-labelledby="gerekce-baslik" class="space-y-2 rounded-lg bg-card p-5">
          <h2 id="gerekce-baslik" class="text-[22px]">Genel gerekçe</h2>
          <p>{{ oneri.genel_gerekce }}</p>
        </section>
        <section aria-labelledby="dayanak-baslik" class="space-y-2 rounded-lg bg-card p-5">
          <h2 id="dayanak-baslik" class="text-[22px]">Neye dayanıyor?</h2>
          <p><strong>Hedef:</strong> {{ oneri.dayandigi_bilgiler.hedef }}</p>
          <p>
            <strong>Tamamlanan dersler:</strong>
            {{ oneri.dayandigi_bilgiler.tamamlanan_ders_kodlari?.join(", ") || "yok" }}
          </p>
          <p>
            <strong>Kısıtlar:</strong> {{ oneri.dayandigi_bilgiler.dikkate_alinan_kisitlar?.join(", ") || "belirtilmedi" }}
          </p>
        </section>
        <section aria-labelledby="belirsizlik-baslik" class="space-y-2 rounded-lg bg-card p-5">
          <h2 id="belirsizlik-baslik" class="text-[22px]">Belirsizlikler</h2>
          <p v-if="oneri.belirsizlik_ve_uyarilar.length === 0">AI bir belirsizlik bildirmedi.</p>
          <p v-for="(belirsizlik, sira) in oneri.belirsizlik_ve_uyarilar" :key="sira">{{ belirsizlik }}</p>
          <p class="text-sm text-muted-foreground">Model: {{ oneri.model_adi }}</p>
        </section>
      </div>
    </div>
  </template>
</template>
