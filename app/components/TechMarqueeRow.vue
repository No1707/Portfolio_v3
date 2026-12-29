<script setup lang="ts">
import type { techGroups } from "#shared/content/site";
import { techRegistry } from "~/utils/tech-registry";

const props = defineProps<{ group: (typeof techGroups)[number]; index: number }>();

const EDGE_FADE = "linear-gradient(to right, transparent, #000 5%, #000 95%, transparent)";
const PASSES = 4;

const { t } = useLocale();
const box = useMarqueeDrag();

const duration = computed(() => Math.max(28, props.group.items.length * 6) * (PASSES / 2));
const passes = Array.from({ length: PASSES }, (_, pass) => pass);
</script>

<template>
  <div class="grid gap-3 md:grid-cols-[11rem_1fr] md:items-center md:gap-8">
    <h3 class="label text-faint">{{ t(group.label) }}</h3>

    <div
      ref="box"
      class="marquee relative overflow-hidden py-1"
      :style="{ maskImage: EDGE_FADE, WebkitMaskImage: EDGE_FADE }"
    >
      <ul
        class="marquee-track gap-3"
        :data-direction="index % 2 === 0 ? 'left' : 'right'"
        :style="{ '--marquee-duration': `${duration}s` }"
      >
        <template v-for="pass in passes" :key="pass">
          <li
            v-for="key in group.items"
            :key="`${pass}-${key}`"
            class="flex"
            :class="pass > 0 ? 'marquee-clone' : ''"
            :aria-hidden="pass > 0 ? 'true' : undefined"
          >
            <span
              :style="{ '--brand': techRegistry[key].hex }"
              class="tech-pill flex shrink-0 items-center gap-2.5 rounded-full border border-line bg-surface/50 px-4 py-2.5 text-sm text-muted"
              :class="pass > 0 ? 'marquee-clone' : ''"
            >
              <BrandIcon :path="techRegistry[key].path" :size="16" />
              {{ techRegistry[key].name }}
            </span>
          </li>
        </template>
      </ul>
    </div>
  </div>
</template>
