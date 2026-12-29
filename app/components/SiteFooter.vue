<script setup lang="ts">
import { pageHref, services } from "#shared/content/pages";
import { profile } from "#shared/content/site";
import { ui } from "#shared/content/ui";

const { locale, t } = useLocale();
const year = new Date().getFullYear();
</script>

<template>
  <footer class="border-t border-line">
    <div class="mx-auto max-w-6xl px-5 pt-12 pb-10 sm:px-8">
      <nav :aria-label="t(ui.sections.services)">
        <p class="label text-faint">{{ t(ui.sections.services) }}</p>
        <ul class="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-10">
          <li v-for="page in services" :key="page.id">
            <NuxtLink
              :to="pageHref(page, locale)"
              class="text-sm text-muted transition-colors duration-200 hover:text-accent"
            >
              {{ t(page.name) }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <div class="mt-16 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="label text-faint">© {{ year }} {{ profile.name }} · {{ t(ui.footer.rights) }}</p>
        <p class="label text-faint">{{ t(ui.footer.builtWith) }}</p>
      </div>
    </div>
  </footer>
</template>
