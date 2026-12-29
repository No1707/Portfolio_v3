<script setup lang="ts">
import { PhArrowLeft } from "@phosphor-icons/vue";
import { ui } from "#shared/content/ui";

defineProps<{ error: { statusCode: number } }>();

const { locale, t } = useLocale();
</script>

<template>
  <main class="relative isolate grid min-h-svh place-items-center overflow-hidden px-5">
    <div aria-hidden="true" class="grid-backdrop absolute inset-0 -z-10" />
    <div
      aria-hidden="true"
      class="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full blur-[120px]"
      :style="{ background: 'var(--accent-glow)' }"
    />

    <div class="text-center">
      <p class="label tnum text-accent">{{ error.statusCode }}</p>
      <h1 class="mt-5 text-h2 font-semibold text-balance">{{ t(ui.notFound.title) }}</h1>
      <p class="mt-4 text-muted">{{ t(ui.notFound.text) }}</p>
      <NuxtLink
        :to="`/${locale}`"
        class="group mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-accent-contrast transition-colors duration-200 hover:bg-accent-hover"
      >
        <PhArrowLeft
          :size="16"
          weight="bold"
          aria-hidden="true"
          class="transition-transform duration-200 group-hover:-translate-x-0.5"
        />
        {{ t(ui.notFound.back) }}
      </NuxtLink>
    </div>
  </main>
</template>
