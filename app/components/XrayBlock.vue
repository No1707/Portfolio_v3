<script setup lang="ts">
import { closingTag, codeLines, tokenize, type Frame, type XrayBox } from "~/utils/xray";

const props = defineProps<{
  box: XrayBox;
  frame: Frame;
  lineTop?: number;
  gap: number;
  columnX: number;
}>();

const emit = defineEmits<{ measure: [id: number, size: { w: number; h: number }] }>();

const code = ref<HTMLElement | null>(null);

const report = () => {
  const el = code.value;
  if (!el) return;
  emit("measure", props.box.id, { w: Math.ceil(el.scrollWidth), h: Math.ceil(el.scrollHeight) });
};

onMounted(report);
watch(() => props.box, report, { flush: "post" });

const lines = computed(() => codeLines(props.box).map((line) => tokenize(line)));
const closing = computed(() => closingTag(props.box.tag));
const reach = computed(() => props.frame.left - props.columnX);
</script>

<template>
  <div>
    <template v-if="lineTop !== undefined && gap >= 8">
      <div
        class="absolute w-px bg-accent/50"
        :style="{
          left: `${columnX}px`,
          top: `${lineTop}px`,
          height: `${Math.max(0, frame.top - lineTop)}px`,
        }"
      >
        <span
          class="tnum absolute top-1/2 right-2 -translate-y-1/2 font-mono text-[11px] text-accent"
        >
          {{ gap }}px
        </span>
      </div>
      <div
        v-if="reach > 16"
        class="absolute h-px bg-accent/50"
        :style="{ left: `${columnX}px`, top: `${frame.top}px`, width: `${reach - 8}px` }"
      />
    </template>

    <div
      class="absolute rounded-sm border border-dashed border-accent/60"
      :style="{
        left: `${frame.left}px`,
        top: `${frame.top}px`,
        width: `${frame.width}px`,
        height: `${frame.height}px`,
      }"
    />

    <code
      ref="code"
      class="absolute inline-block px-2 py-1 font-mono text-[11px] leading-relaxed whitespace-pre"
      :style="{ left: `${frame.left}px`, top: `${frame.top}px` }"
    >
      <span class="block text-accent">{{ box.tag }}</span>
      <span v-for="(line, key) in lines" :key="key" class="block pl-4">
        <span v-for="(part, index) in line" :key="index" :class="part.className">{{
          part.text
        }}</span>
      </span>
      <span class="block text-accent">{{ closing }}</span>
    </code>
  </div>
</template>
