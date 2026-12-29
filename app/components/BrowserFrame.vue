<script setup lang="ts">
defineProps<{
  src: string;
  alt: string;
  label?: string;
  sizes: string;
  priority?: boolean;
}>();
</script>

<template>
  <div
    class="overflow-hidden rounded-xl border border-line bg-surface shadow-2xl shadow-black/25"
  >
    <div aria-hidden="true" class="flex h-8 items-center gap-3 border-b border-line px-3.5">
      <span class="flex gap-1.5">
        <span class="size-2 rounded-full bg-line-strong" />
        <span class="size-2 rounded-full bg-line-strong" />
        <span class="size-2 rounded-full bg-line-strong" />
      </span>
      <span v-if="label" class="label truncate tracking-normal text-faint normal-case">
        {{ label }}
      </span>
    </div>
    <div class="relative aspect-[16/10] overflow-hidden">
      <NuxtImg
        :src="src"
        :alt="alt"
        :sizes="sizes"
        :loading="priority ? 'eager' : 'lazy'"
        class="absolute inset-0 size-full object-cover object-top"
      />
    </div>
  </div>
</template>
