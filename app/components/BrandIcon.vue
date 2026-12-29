<script setup lang="ts">
withDefaults(defineProps<{ path: string; size?: number }>(), { size: 16 });
</script>

<template>
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="currentColor"
    class="shrink-0"
    :width="size"
    :height="size"
  >
    <path :d="path" />
  </svg>
</template>
