<script setup lang="ts">
import { watch } from 'vue'
import { VueFlow, useVueFlow } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import { useNoteStore } from '../../store/notes'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'

const store = useNoteStore()
const { onNodeClick, fitView } = useVueFlow()

onNodeClick((event) => {
  store.setCurrentNote(event.node.id)
})

watch(() => store.graphElements, () => {
  // Minor delay to allow Vue Flow to process elements before fitting
  setTimeout(() => fitView(), 50)
}, { deep: true })
</script>

<template>
  <div class="h-full w-full">
    <VueFlow
      :nodes="store.graphElements.filter(e => !('source' in e))"
      :edges="store.graphElements.filter(e => 'source' in e)"
      :fit-view-on-init="true"
      class="bg-slate-50 dark:bg-slate-950/50"
    >
      <Background :pattern-color="'#888'" :gap="16" />
      <Controls />
    </VueFlow>
  </div>
</template>

<style>
/* Custom styles for Vue Flow nodes */
.vue-flow__node {
  @apply bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg shadow-sm px-4 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 min-w-[100px] text-center transition-all hover:scale-105 hover:shadow-md cursor-pointer;
}

.vue-flow__node.selected {
  @apply border-indigo-500 ring-2 ring-indigo-500/20;
}

.vue-flow__edge-path {
  @apply stroke-slate-300 dark:stroke-slate-600 stroke-[2px];
}

.vue-flow__edge.animated .vue-flow__edge-path {
  stroke-dasharray: 5;
  animation: dashdraw 0.5s linear infinite;
}

@keyframes dashdraw {
  from {
    stroke-dashoffset: 10;
  }
}
</style>
