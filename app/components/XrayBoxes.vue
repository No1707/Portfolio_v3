<script setup lang="ts">
import { frameOf, type XrayBox } from "~/utils/xray";

const props = defineProps<{ boxes: XrayBox[] }>();

const sizes = ref<Record<number, { w: number; h: number }>>({});

const onMeasure = (id: number, size: { w: number; h: number }) => {
  const current = sizes.value[id];
  if (current?.w === size.w && current?.h === size.h) return;
  sizes.value = { ...sizes.value, [id]: size };
};

const columnX = computed(() => Math.min(...props.boxes.map((box) => box.x)) - 12);
const frames = computed(() => props.boxes.map((box) => frameOf(box, sizes.value[box.id])));

const anchorOf = (index: number) => {
  let anchor: { frame: (typeof frames.value)[number]; box: XrayBox } | undefined;

  for (let key = 0; key < index; key += 1) {
    const frame = frames.value[key]!;
    const box = props.boxes[key]!;
    if (!anchor || frame.top + frame.height > anchor.frame.top + anchor.frame.height) {
      anchor = { frame, box };
    }
  }

  return anchor;
};
</script>

<template>
  <XrayBlock
    v-for="(box, index) in boxes"
    :key="box.id"
    :box="box"
    :frame="frames[index]!"
    :line-top="
      anchorOf(index) ? anchorOf(index)!.frame.top + anchorOf(index)!.frame.height : undefined
    "
    :gap="anchorOf(index) ? Math.round(box.rawY - anchorOf(index)!.box.rawBottom) : 0"
    :column-x="columnX"
    @measure="onMeasure"
  />
</template>
