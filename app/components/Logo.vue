<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 36 });
</script>

<template>
  <svg aria-hidden="true" :width="size" :height="size" viewBox="0 0 32 32" class="shrink-0">
    <rect width="32" height="32" rx="7" fill="var(--accent)" />
    <path d="M8 23.5V8.5h4l8 11V8.5h4v15h-4l-8-11v11z" fill="var(--accent-contrast)" />
  </svg>
</template>
