<script setup lang="ts">
import { PhMoon, PhSun } from "@phosphor-icons/vue";
import { ui } from "#shared/content/ui";

const { t } = useLocale();
const colorMode = useColorMode();

const label = computed(() => t(ui.actions.toggleTheme));

const toggle = () => {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
};
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    :title="label"
    class="grid size-11 cursor-pointer place-items-center rounded-full border border-line text-muted transition-colors duration-200 hover:border-line-strong hover:text-text"
    @click="toggle"
  >
    <PhSun :size="17" weight="bold" aria-hidden="true" class="hidden dark:block" />
    <PhMoon :size="17" weight="bold" aria-hidden="true" class="block dark:hidden" />
  </button>
</template>
