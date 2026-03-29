<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView, RouterLink } from 'vue-router'
import { useNoteStore } from './store/notes'
import { StickyNote, Share2 } from 'lucide-vue-next'

const store = useNoteStore()

onMounted(() => {
  store.initDB()
})
</script>

<template>
  <div class="h-full w-full bg-slate-50 dark:bg-slate-900 overflow-hidden flex">
    <!-- Main Navigation Sidebar -->
    <aside class="w-16 h-full flex flex-col items-center py-6 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex-shrink-0 z-50">
      <div class="mb-8">
        <div class="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Share2 class="w-6 h-6 text-white" />
        </div>
      </div>
      
      <nav class="flex flex-col gap-6">
        <RouterLink 
          to="/" 
          class="p-3 rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-slate-900 group"
          active-class="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400"
        >
          <StickyNote class="w-6 h-6" />
          <span class="absolute left-16 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">Notes</span>
        </RouterLink>

        <RouterLink 
          to="/mind-note" 
          class="p-3 rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-slate-900 group"
          active-class="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400"
        >
          <Share2 class="w-6 h-6" />
          <span class="absolute left-16 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">MindNote</span>
        </RouterLink>
      </nav>
    </aside>

    <!-- Content Area -->
    <div class="flex-1 h-full overflow-hidden relative">
      <RouterView />
    </div>
  </div>
</template>

<style>
/* Global styles for scrollbars and text */
body {
  margin: 0;
  padding: 0;
  height: 100vh;
  width: 100vw;
}

#app {
  height: 100vh;
  width: 100vw;
}

/* Custom Scrollbar */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  @apply bg-transparent;
}
::-webkit-scrollbar-thumb {
  @apply bg-slate-200 dark:bg-slate-800 rounded-full;
}
::-webkit-scrollbar-thumb:hover {
  @apply bg-slate-300 dark:bg-slate-700;
}
</style>
