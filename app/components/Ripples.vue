<script setup lang="ts">
defineProps<{
  ripples: { id: number; x: number; y: number }[];
  className?: string;
}>();

const emit = defineEmits<{ done: [id: number] }>();
</script>

<template>
  <span
    v-for="ripple in ripples"
    :key="ripple.id"
    aria-hidden="true"
    class="grid-ripple pointer-events-none absolute inset-0"
    :class="className"
    :style="{ '--cx': `${ripple.x}px`, '--cy': `${ripple.y}px` }"
    @animationend="emit('done', ripple.id)"
  />
</template>
