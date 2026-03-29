<script setup lang="ts">
import { ref } from 'vue'
import AppSidebar from '../components/common/AppSidebar.vue'
import MarkdownEditor from '../components/editor/MarkdownEditor.vue'
import MindMapView from '../components/visualizer/MindMapView.vue'
import KnowledgeGraph from '../components/visualizer/KnowledgeGraph.vue'
import { Plus, LayoutGrid, Share2, PanelLeftClose, PanelLeftOpen } from 'lucide-vue-next'

const viewMode = ref<'mindmap' | 'graph'>('mindmap')
const isSidebarOpen = ref(true)

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}
</script>

<template>
  <div class="flex h-full w-full overflow-hidden bg-white dark:bg-slate-900">
    <!-- Sidebar -->
    <Transition
      enter-active-class="transition-all duration-300 ease-in-out"
      leave-active-class="transition-all duration-300 ease-in-out"
      enter-from-class="-ml-64 opacity-0"
      leave-to-class="-ml-64 opacity-0"
    >
      <div v-if="isSidebarOpen" class="w-64 border-r border-slate-200 dark:border-slate-800 flex-shrink-0">
        <AppSidebar />
      </div>
    </Transition>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col min-w-0 relative">
      <!-- Toolbar -->
      <header class="h-14 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 glass sticky top-0 z-10">
        <div class="flex items-center gap-4">
          <button 
            @click="toggleSidebar"
            class="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
          >
            <PanelLeftClose v-if="isSidebarOpen" class="w-5 h-5" />
            <PanelLeftOpen v-else class="w-5 h-5" />
          </button>
          
          <div class="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
            <button 
              @click="viewMode = 'mindmap'"
              :class="[
                'px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2',
                viewMode === 'mindmap' 
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              ]"
            >
              <LayoutGrid class="w-4 h-4" />
              Mind Map
            </button>
            <button 
              @click="viewMode = 'graph'"
              :class="[
                'px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2',
                viewMode === 'graph' 
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              ]"
            >
              <Share2 class="w-4 h-4" />
              Graph
            </button>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button class="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-sm transition-all active:scale-95">
            <Plus class="w-4 h-4" />
            New Note
          </button>
        </div>
      </header>

      <!-- Workspace Area -->
      <main class="flex-1 flex overflow-hidden">
        <!-- Editor Panel -->
        <div class="w-1/2 border-r border-slate-200 dark:border-slate-800 flex flex-col">
          <MarkdownEditor />
        </div>

        <!-- Visualization Panel -->
        <div class="w-1/2 relative bg-slate-50 dark:bg-slate-950/50">
          <MindMapView v-if="viewMode === 'mindmap'" />
          <KnowledgeGraph v-else />
        </div>
      </main>
    </div>
  </div>
</template>
