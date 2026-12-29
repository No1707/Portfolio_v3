<script setup lang="ts">
import { motion, useInView, useReducedMotion } from "motion-v";
import {
  PhArrowRight,
  PhCaretLeft,
  PhCaretRight,
  PhChartLineUp,
  PhCloudArrowUp,
  PhCode,
  PhPaintBrush,
  PhTarget,
} from "@phosphor-icons/vue";
import type { Component } from "vue";
import { ui } from "#shared/content/ui";

export type ServiceSlide = {
  id: string;
  href: string;
  name: string;
  summary: string;
};

const props = defineProps<{ slides: ServiceSlide[] }>();

const AUTOPLAY_MS = 4500;

const ICONS: Record<string, Component> = {
  website: PhCode,
  seo: PhChartLineUp,
  hosting: PhCloudArrowUp,
  updates: PhPaintBrush,
  ads: PhTarget,
};

const { t } = useLocale();

const count = computed(() => props.slides.length);
const active = ref(0);
const hovered = ref(false);
const focused = ref(false);
const stage = ref<HTMLElement | null>(null);

const inView = useInView(stage, { amount: 0.4 });
const reduceMotion = useReducedMotion();

const playing = computed(
  () => !reduceMotion.value && inView.value && !hovered.value && !focused.value,
);

const go = (step: number) => {
  active.value = (active.value + step + count.value) % count.value;
};

let timer = 0;

onMounted(() => {
  watch(
    [playing, active],
    () => {
      window.clearTimeout(timer);
      if (!playing.value) return;
      timer = window.setTimeout(() => {
        active.value = (active.value + 1) % count.value;
      }, AUTOPLAY_MS);
    },
    { immediate: true },
  );
});

onBeforeUnmount(() => {
  if (import.meta.client) window.clearTimeout(timer);
});

const offset = (index: number) => {
  const distance = (index - active.value + count.value) % count.value;
  return distance > count.value / 2 ? distance - count.value : distance;
};

const onPointerEnter = (event: PointerEvent) => {
  if (event.pointerType === "mouse") hovered.value = true;
};

const onBlur = (event: FocusEvent) => {
  const target = event.currentTarget as HTMLElement;
  if (!target.contains(event.relatedTarget as Node | null)) focused.value = false;
};
</script>

<template>
  <div
    role="region"
    aria-roledescription="carousel"
    :aria-label="t(ui.services.carousel)"
    @pointerenter="onPointerEnter"
    @pointerleave="hovered = false"
    @focusin="focused = true"
    @focusout="onBlur"
  >
    <div
      ref="stage"
      :aria-live="playing ? 'off' : 'polite'"
      class="relative h-[26rem] overflow-hidden [perspective:1400px] sm:h-[24rem]"
    >
      <motion.div
        v-for="(slide, index) in slides"
        :key="slide.id"
        role="group"
        aria-roledescription="slide"
        :aria-label="`${index + 1} / ${count}`"
        :initial="false"
        :animate="{
          x: `${offset(index) * 80}%`,
          scale: 1 - Math.abs(offset(index)) * 0.14,
          rotateY: offset(index) * 22,
          opacity: Math.abs(offset(index)) < 2 ? 1 - Math.abs(offset(index)) * 0.4 : 0,
        }"
        :transition="
          reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 240, damping: 30 }
        "
        :style="{ zIndex: count - Math.abs(offset(index)) }"
        class="absolute inset-y-4 left-1/2 w-[min(23rem,76vw)] -translate-x-1/2"
      >
        <NuxtLink
          :to="slide.href"
          :tabindex="offset(index) === 0 ? undefined : -1"
          class="group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-surface p-7 transition-colors duration-300 sm:p-8"
          :class="offset(index) === 0 ? 'border-line-strong' : 'pointer-events-none border-line'"
        >
          <span
            aria-hidden="true"
            class="pointer-events-none absolute -right-16 -bottom-20 size-60 scale-50 rounded-full opacity-0 blur-[80px] transition-[opacity,scale] duration-700 ease-out group-hover:scale-100 group-hover:opacity-100"
            :style="{ background: 'var(--accent-glow)' }"
          />
          <component
            :is="ICONS[slide.id]"
            v-if="ICONS[slide.id]"
            :size="96"
            weight="thin"
            aria-hidden="true"
            class="pointer-events-none absolute top-5 right-5 text-line-strong"
          />

          <div class="relative mt-auto">
            <h3 class="text-h2 font-semibold text-balance">{{ slide.name }}</h3>
            <p class="mt-4 text-muted">{{ slide.summary }}</p>
            <span
              class="label mt-7 inline-flex items-center gap-2 text-faint transition-colors duration-200 group-hover:text-accent"
            >
              {{ t(ui.services.more) }}
              <PhArrowRight
                :size="12"
                weight="bold"
                aria-hidden="true"
                class="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </span>
          </div>
        </NuxtLink>
      </motion.div>
    </div>

    <div class="mt-8 flex items-center justify-center gap-5">
      <button
        type="button"
        :aria-label="t(ui.services.previous)"
        class="grid size-11 cursor-pointer place-items-center rounded-full border border-line text-muted transition-colors duration-200 hover:border-line-strong hover:text-text"
        @click="go(-1)"
      >
        <PhCaretLeft :size="17" weight="bold" aria-hidden="true" />
      </button>

      <div class="flex items-center">
        <button
          v-for="(slide, index) in slides"
          :key="slide.id"
          type="button"
          :aria-label="`${t(ui.services.goTo)} ${slide.name}`"
          :aria-current="index === active ? 'true' : undefined"
          class="group grid h-8 cursor-pointer place-items-center px-1.5"
          @click="active = index"
        >
          <span
            class="block h-1.5 rounded-full transition-all duration-300"
            :class="
              index === active ? 'w-6 bg-accent' : 'w-1.5 bg-line-strong group-hover:bg-faint'
            "
          />
        </button>
      </div>

      <button
        type="button"
        :aria-label="t(ui.services.next)"
        class="grid size-11 cursor-pointer place-items-center rounded-full border border-line text-muted transition-colors duration-200 hover:border-line-strong hover:text-text"
        @click="go(1)"
      >
        <PhCaretRight :size="17" weight="bold" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>
