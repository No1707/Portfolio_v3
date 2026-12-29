<script setup lang="ts">
import { ui } from "#shared/content/ui";

const { t } = useLocale();
</script>

<template>
  <section id="contact" aria-labelledby="contact-title" class="relative isolate overflow-hidden">
    <div
      aria-hidden="true"
      class="pointer-events-none absolute -bottom-52 left-1/2 -z-10 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full blur-[110px]"
      :style="{ background: 'var(--accent-glow)' }"
    />

    <div class="mx-auto max-w-6xl px-5 py-15 sm:px-8 sm:py-22.5">
      <Reveal>
        <div class="flex items-center gap-4">
          <h2 id="contact-title" class="text-h2 font-semibold">{{ t(ui.sections.contact) }}</h2>
          <span aria-hidden="true" class="h-px flex-1 bg-line" />
        </div>
      </Reveal>

      <div class="mt-12 sm:mt-16">
        <Reveal :delay="80">
          <p class="max-w-3xl text-display font-semibold text-balance">
            {{ t(ui.contact.headline) }}<span class="text-accent">.</span>
          </p>
        </Reveal>

        <Reveal :delay="150">
          <div class="mt-10 flex flex-wrap items-center gap-x-6 gap-y-5">
            <ContactDialog />
            <CopyEmail />
          </div>
        </Reveal>

        <Reveal :delay="220">
          <div class="mt-10">
            <SocialLinks :size="20" />
          </div>
        </Reveal>
      </div>
    </div>
  </section>
</template>
