<script setup lang="ts">
defineProps<{ id: string; title: string }>();
</script>

<template>
  <section :id="id" :aria-labelledby="`${id}-title`">
    <div class="mx-auto max-w-6xl px-5 py-15 sm:px-8 sm:py-22.5">
      <Reveal>
        <div class="flex items-center gap-4">
          <h2 :id="`${id}-title`" class="text-h2 font-semibold">{{ title }}</h2>
          <span aria-hidden="true" class="h-px flex-1 bg-line" />
        </div>
      </Reveal>

      <div class="mt-12 sm:mt-16">
        <slot />
      </div>
    </div>
  </section>
</template>
