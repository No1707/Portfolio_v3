<script setup lang="ts">
import { PhArrowUpRight } from "@phosphor-icons/vue";
import { projects } from "#shared/content/projects";
import { ui } from "#shared/content/ui";

const { t } = useLocale();
</script>

<template>
  <Section id="projects" :title="t(ui.sections.projects)">
    <ol class="border-t border-line">
      <li v-for="(project, index) in projects" :key="project.id" class="border-b border-line">
        <Reveal :delay="index * 80">
          <article class="group relative">
            <span
              aria-hidden="true"
              class="absolute inset-y-0 left-0 w-px origin-top scale-y-0 bg-accent transition-transform duration-500 ease-out group-hover:scale-y-100"
            />

            <div
              class="grid items-center gap-8 py-10 transition-colors duration-300 group-hover:bg-surface/50 sm:py-12 md:px-5 lg:grid-cols-2 lg:gap-14 lg:px-8"
            >
              <div :class="index % 2 === 1 ? 'lg:order-2' : undefined">
                <p class="label flex items-center gap-3 text-faint">
                  <span>{{ t(project.category) }}</span>
                  <span aria-hidden="true">·</span>
                  <span class="tnum">{{ project.year }}</span>
                </p>

                <h3 class="mt-5 text-h2 font-semibold">
                  <a
                    :href="project.live"
                    target="_blank"
                    rel="noreferrer noopener"
                    class="after:absolute after:inset-0"
                  >
                    {{ project.name }}
                  </a>
                </h3>

                <p class="mt-4 max-w-md text-lead text-muted">{{ t(project.summary) }}</p>

                <div class="relative z-10 mt-6">
                  <TechChips :items="project.tech" />
                </div>

                <span
                  aria-hidden="true"
                  class="label mt-8 inline-flex items-center gap-2 text-faint transition-colors duration-200 group-hover:text-accent"
                >
                  {{ t(ui.projectCard.visit) }}
                  <PhArrowUpRight
                    :size="12"
                    weight="bold"
                    class="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </div>

              <div class="pointer-events-none" :class="index % 2 === 1 ? 'lg:order-1' : undefined">
                <BrowserFrame
                  :src="project.image"
                  :alt="`${t(ui.projectCard.screenshot)} ${project.name}`"
                  :label="project.handle"
                  sizes="100vw sm:90vw lg:544px"
                  class="transition-colors duration-300 group-hover:border-line-strong"
                />
              </div>
            </div>
          </article>
        </Reveal>
      </li>
    </ol>
  </Section>
</template>
