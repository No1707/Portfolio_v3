<script setup lang="ts">
import { pageHref, services } from "#shared/content/pages";
import { ui } from "#shared/content/ui";

const { locale, t } = useLocale();

const slides = computed(() =>
  services.map((page) => ({
    id: page.id,
    href: pageHref(page, locale.value),
    name: t(page.name),
    summary: t(page.summary),
  })),
);
</script>

<template>
  <Section id="services" :title="t(ui.sections.services)">
    <Reveal>
      <ServicesCarousel :slides="slides" />
    </Reveal>
  </Section>
</template>
