<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { Transformer } from 'markmap-lib';
import { Markmap } from 'markmap-view';
import { useMindNoteStore } from '../../store/mind-note';
import { ProjectFile } from '../../lib/core/types';

const store = useMindNoteStore();
const svgRef = ref<SVGSVGElement | null>(null);
let mm: Markmap | null = null;

const convertToMarkdown = (node: ProjectFile, depth = 0): string => {
  if (!node.included) return '';
  const indent = '#'.repeat(depth + 1);
  let md = `${indent} ${node.name}\n`;
  if (node.children) {
    for (const child of node.children) {
      md += convertToMarkdown(child, depth + 1);
    }
  }
  return md;
};

const updateMindmap = () => {
  if (!svgRef.value || !store.root) return;
  
  const markdown = convertToMarkdown(store.root);
  const transformer = new Transformer();
  const { root } = transformer.transform(markdown);
  
  if (mm) {
    mm.setData(root);
    mm.fit();
  } else {
    mm = Markmap.create(svgRef.value, undefined, root);
  }
};

watch(() => store.root, updateMindmap, { deep: true });

onMounted(() => {
  updateMindmap();
});
</script>

<template>
  <div class="w-full h-full bg-slate-950 flex flex-col">
    <div class="flex-1 relative">
      <svg ref="svgRef" class="w-full h-full"></svg>
    </div>
    <div class="absolute bottom-4 right-4 bg-slate-900/80 p-2 rounded text-xs text-slate-500 border border-slate-800 pointer-events-none">
      Scroll to zoom • Drag to pan
    </div>
  </div>
</template>

<style>
.markmap {
  width: 100%;
  height: 100%;
}
.markmap-node text {
  fill: #e2e8f0 !important;
  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif !important;
}
.markmap-link {
  stroke: #475569 !important;
}
</style>
