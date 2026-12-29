<script setup lang="ts">
import { about } from "#shared/content/site";
import { ui } from "#shared/content/ui";

const { t } = useLocale();
</script>

<template>
  <Section id="about" :title="t(ui.sections.about)">
    <div class="grid gap-12 lg:grid-cols-[auto_1fr] lg:items-start lg:gap-20">
      <Reveal>
        <div
          class="relative aspect-square w-40 overflow-hidden rounded-2xl border border-line bg-surface/40 sm:w-44"
        >
          <NuxtImg
            src="/nolan.jpg"
            :alt="t(ui.about.portraitAlt)"
            sizes="160px sm:176px"
            class="absolute inset-0 size-full object-cover"
          />
        </div>
      </Reveal>

      <div class="max-w-2xl">
        <Reveal>
          <p class="text-h3 font-medium">{{ t(about.intro) }}</p>
        </Reveal>

        <div class="mt-6 space-y-5 text-lead text-muted">
          <Reveal
            v-for="(paragraph, index) in about.paragraphs"
            :key="index"
            as="p"
            :delay="60 + index * 70"
          >
            {{ t(paragraph) }}
          </Reveal>
        </div>
      </div>
    </div>
  </Section>
</template>
