<script setup lang="ts">
import type { TechKey } from "#shared/content/site";
import { techRegistry } from "~/utils/tech-registry";

defineProps<{ items: TechKey[] }>();
</script>

<template>
  <ul class="flex flex-wrap gap-2">
    <li
      v-for="key in items"
      :key="key"
      :style="{ '--brand': techRegistry[key].hex }"
      class="tech-pill label flex items-center gap-1.5 rounded-full border border-line bg-surface/60 px-2.5 py-1.5 text-muted"
    >
      <BrandIcon :path="techRegistry[key].path" :size="11" />
      {{ techRegistry[key].name }}
    </li>
  </ul>
</template>
