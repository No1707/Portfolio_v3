<script setup lang="ts">
import { PhCheck, PhCopy } from "@phosphor-icons/vue";
import { profile } from "#shared/content/site";
import { ui } from "#shared/content/ui";

const { t } = useLocale();

const copied = ref(false);
let timer = 0;

const mailto = computed(
  () => `mailto:${profile.email}?subject=${encodeURIComponent(t(ui.contact.subject))}`,
);

const copy = async () => {
  try {
    await navigator.clipboard.writeText(profile.email);
  } catch {
    return;
  }
  copied.value = true;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => (copied.value = false), 2000);
};

onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<template>
  <span class="inline-flex items-center gap-1">
    <a
      :href="mailto"
      class="text-sm text-muted underline decoration-line underline-offset-4 transition-colors duration-200 hover:text-accent hover:decoration-accent"
    >
      {{ profile.email }}
    </a>
    <button
      type="button"
      :aria-label="t(ui.contact.copy)"
      :title="copied ? t(ui.contact.copied) : t(ui.contact.copy)"
      class="grid size-9 cursor-pointer place-items-center rounded-full text-muted transition-colors duration-200 hover:text-accent"
      @click="copy"
    >
      <PhCheck v-if="copied" :size="15" weight="bold" aria-hidden="true" class="text-accent" />
      <PhCopy v-else :size="15" aria-hidden="true" />
    </button>
    <span role="status" class="sr-only">{{ copied ? t(ui.contact.copied) : "" }}</span>
  </span>
</template>
