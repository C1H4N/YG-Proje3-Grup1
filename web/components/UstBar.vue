<script setup lang="ts">
import { kullaniciBirak } from "@/oturum";
</script>

<template>
  <header class="bg-card">
    <div class="mx-auto flex min-h-16 max-w-[1180px] items-center gap-5 px-4 sm:px-7">
      <span class="font-heading text-[18px] leading-none font-bold">Ders Planlama</span>
      <slot name="menu" />
      <div class="ml-auto flex items-center gap-4">
        <slot name="kisi" />
        <RouterLink to="/" class="inline-flex min-h-11 items-center underline underline-offset-4" @click="kullaniciBirak">
          Değiştir<span class="sr-only"> (başka kullanıcı seç)</span>
        </RouterLink>
      </div>
    </div>
  </header>
</template>
