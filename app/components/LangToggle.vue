<script setup lang="ts">
import { locales, type Locale } from "#shared/lib/i18n";
import { ui } from "#shared/content/ui";

const props = defineProps<{ paths?: Record<Locale, string> }>();

const { locale, t } = useLocale();

const other = computed(() => locales.find((value) => value !== locale.value) ?? locale.value);

const switchLanguage = () => {
  window.location.assign(
    props.paths ? props.paths[other.value] : `/${other.value}${window.location.hash}`,
  );
};
</script>

<template>
  <button
    type="button"
    :aria-label="t(ui.actions.switchLanguage)"
    class="label group flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-line px-3.5 text-muted transition-colors duration-200 hover:border-line-strong hover:text-text"
    @click="switchLanguage"
  >
    <span aria-hidden="true" :class="locale === 'en' ? 'text-text' : 'text-faint'">EN</span>
    <span aria-hidden="true" class="text-faint/50">/</span>
    <span aria-hidden="true" :class="locale === 'fr' ? 'text-text' : 'text-faint'">FR</span>
  </button>
</template>
