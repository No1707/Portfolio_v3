<script setup lang="ts">
import { PhEnvelopeSimple, PhGithubLogo, PhLinkedinLogo } from "@phosphor-icons/vue";
import { profile } from "#shared/content/site";

withDefaults(defineProps<{ size?: number }>(), { size: 19 });

const icons = {
  github: PhGithubLogo,
  linkedin: PhLinkedinLogo,
  mail: PhEnvelopeSimple,
};
</script>

<template>
  <ul class="flex items-center gap-1">
    <li v-for="social in profile.socials" :key="social.label">
      <a
        :href="social.href"
        :aria-label="social.label"
        :title="social.label"
        :target="social.href.startsWith('http') ? '_blank' : undefined"
        :rel="social.href.startsWith('http') ? 'noreferrer noopener' : undefined"
        class="grid size-11 place-items-center rounded-full text-muted transition-colors duration-200 hover:text-accent"
      >
        <component :is="icons[social.icon]" :size="size" weight="regular" aria-hidden="true" />
      </a>
    </li>
  </ul>
</template>
