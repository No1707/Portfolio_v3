<script setup lang="ts">
withDefaults(defineProps<{ delay?: number; as?: string }>(), { delay: 0, as: "div" });

const { el, shown } = useReveal();
</script>

<template>
  <component
    :is="as"
    ref="el"
    :data-reveal="shown ? 'shown' : 'hidden'"
    :style="delay ? { '--reveal-delay': `${delay}ms` } : undefined"
  >
    <slot />
  </component>
</template>
