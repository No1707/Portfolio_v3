<script setup lang="ts">
import { techGroups } from "#shared/content/site";
import { ui } from "#shared/content/ui";

const { t } = useLocale();
</script>

<template>
  <Section id="stack" :title="t(ui.sections.stack)">
    <div class="space-y-6">
      <Reveal v-for="(group, index) in techGroups" :key="index" :delay="index * 80">
        <TechMarqueeRow :group="group" :index="index" />
      </Reveal>
    </div>
  </Section>
</template>
