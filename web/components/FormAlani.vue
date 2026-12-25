<script setup lang="ts">
// Etiket, ipucu ve hata mesajını form alanına bağlar. Alan, `alan` özelliklerini v-bind ile alır.
import { computed, useId } from "vue";
import { Label } from "@/components/ui/label";

const props = defineProps<{ etiket: string; ipucu?: string; hata?: string }>();
const id = useId();
const alan = computed(() => ({
  id,
  "aria-invalid": props.hata ? true : undefined,
  "aria-describedby": props.hata ? `${id}-hata` : props.ipucu ? `${id}-ipucu` : undefined,
}));
</script>

<template>
  <div class="space-y-1">
    <Label :for="id">{{ etiket }}</Label>
    <slot :alan="alan" />
    <p v-if="hata" :id="`${id}-hata`" class="text-sm font-semibold text-destructive">Hata: {{ hata }}</p>
    <p v-else-if="ipucu" :id="`${id}-ipucu`" class="text-sm text-muted-foreground">{{ ipucu }}</p>
  </div>
</template>
