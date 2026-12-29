<script setup lang="ts">
import { PhArrowRight } from "@phosphor-icons/vue";
import { pageHref, type DetailPage } from "#shared/content/pages";
import { ui } from "#shared/content/ui";

const props = defineProps<{ page: DetailPage; label: string }>();

const { locale, t } = useLocale();
const href = computed(() => pageHref(props.page, locale.value));
</script>

<template>
  <article
    class="group relative flex h-full flex-col rounded-2xl border border-line bg-surface/40 p-6 transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface sm:p-7"
  >
    <span class="label tnum text-accent">{{ label }}</span>
    <h3 class="mt-5 text-h3 font-medium">
      <NuxtLink :to="href" class="after:absolute after:inset-0 after:rounded-2xl">
        {{ t(page.name) }}
      </NuxtLink>
    </h3>
    <p class="mt-3 flex-1 text-muted">{{ t(page.summary) }}</p>
    <span
      aria-hidden="true"
      class="label mt-6 inline-flex items-center gap-2 text-faint transition-colors duration-200 group-hover:text-accent"
    >
      {{ t(ui.services.more) }}
      <PhArrowRight
        :size="12"
        weight="bold"
        class="transition-transform duration-200 group-hover:translate-x-0.5"
      />
    </span>
  </article>
</template>
