<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue'
import { Transformer } from 'markmap-lib'
import { Markmap } from 'markmap-view'
import { useNoteStore } from '../../store/notes'

const store = useNoteStore()
const svgRef = ref<SVGSVGElement | null>(null)
const transformer = new Transformer()
let mm: Markmap | null = null

const updateMap = () => {
  if (!svgRef.value) return
  
  const { root } = transformer.transform(store.currentNoteContent)
  
  if (!mm) {
    mm = Markmap.create(svgRef.value, undefined, root)
  } else {
    mm.setData(root)
    mm.fit()
  }
}

watch(() => store.currentNoteContent, () => {
  updateMap()
})

onMounted(() => {
  updateMap()
})

onUnmounted(() => {
  if (mm) {
    mm.destroy()
  }
})
</script>

<template>
  <div class="h-full w-full flex flex-col items-center justify-center p-4">
    <svg 
      ref="svgRef" 
      class="w-full h-full cursor-grab active:cursor-grabbing"
    ></svg>
  </div>
</template>

<style scoped>
svg {
  background: transparent;
}
</style>
