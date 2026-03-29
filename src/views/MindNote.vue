<script setup lang="ts">
import { ref } from 'vue';
import { useMindNoteStore } from '../store/mind-note';
import { FolderOpen, FileText, Share2, Copy, Download, Loader2, Network, Trees } from 'lucide-vue-next';
import MindNoteGraph from '../components/visualization/MindNoteGraph.vue';
import MindmapView from '../components/visualization/MindmapView.vue';

const store = useMindNoteStore();
const viewMode = ref<'graph' | 'mindmap'>('graph');

const openDirectory = async () => {
  try {
    const handle = await (window as any).showDirectoryPicker();
    await store.analyzeDirectory(handle);
  } catch (e) {
    console.error('Failed to open directory:', e);
  }
};

const copyMarkdown = () => {
  navigator.clipboard.writeText(store.generatedMarkdown);
};

const downloadMarkdown = () => {
  const blob = new Blob([store.generatedMarkdown], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'codebase-context.md';
  a.click();
  URL.revokeObjectURL(url);
};
</script>

<template>
  <div class="h-full flex flex-col bg-slate-950 text-slate-200">
    <!-- Header -->
    <header class="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 backdrop-blur">
      <div class="flex items-center gap-3">
        <div class="bg-indigo-600 p-2 rounded-lg">
          <Share2 class="w-5 h-5 text-white" />
        </div>
        <h1 class="text-xl font-bold tracking-tight">MindNote Knowledge Base</h1>
      </div>
      
      <div class="flex items-center gap-2">
        <button 
          @click="openDirectory"
          class="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-md transition-colors"
        >
          <FolderOpen class="w-4 h-4 text-indigo-400" />
          <span>Open Directory</span>
        </button>
        
        <div v-if="store.root" class="flex gap-2">
          <button 
            @click="copyMarkdown"
            class="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-md transition-colors"
          >
            <Copy class="w-4 h-4" />
            <span>Copy</span>
          </button>
          <button 
            @click="downloadMarkdown"
            class="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-md transition-colors"
          >
            <Download class="w-4 h-4" />
            <span>Download</span>
          </button>
        </div>
      </div>
    </header>

    <main class="flex-1 overflow-hidden flex">
      <!-- Sidebar / Graph Control -->
      <aside v-if="store.root" class="w-80 border-r border-slate-800 flex flex-col p-4 bg-slate-900/30">
        <div class="mb-6">
          <h2 class="text-sm font-semibold uppercase text-slate-500 mb-4 tracking-wider">Stats</h2>
          <div class="grid grid-cols-1 gap-3">
            <div class="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
              <div class="text-xs text-slate-400">Total Files</div>
              <div class="text-xl font-mono text-indigo-400">{{ store.stats.totalFiles }}</div>
            </div>
            <div class="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
              <div class="text-xs text-slate-400">Token Estimate</div>
              <div class="text-xl font-mono text-emerald-400">{{ (store.stats.tokenEstimate / 1000).toFixed(1) }}k</div>
            </div>
          </div>
        </div>

        <div v-if="store.options" class="flex-1 overflow-auto">
          <h2 class="text-sm font-semibold uppercase text-slate-500 mb-4 tracking-wider">Options</h2>
          <div class="space-y-4">
            <div class="flex items-center justify-between bg-slate-800/30 p-3 rounded-lg border border-slate-800">
              <div>
                <div class="text-sm font-medium">AI Summary Mode</div>
                <div class="text-[10px] text-slate-500">Extract purpose & signatures</div>
              </div>
              <button 
                @click="store.updateOptions({ summaryMode: !store.options.summaryMode })"
                :class="[
                  'w-10 h-5 rounded-full relative transition-all duration-300',
                  store.options.summaryMode ? 'bg-indigo-600' : 'bg-slate-700'
                ]"
              >
                <div :class="[
                  'absolute top-1 w-3 h-3 bg-white rounded-full transition-all duration-300 shadow-sm',
                  store.options.summaryMode ? 'right-1' : 'left-1'
                ]"></div>
              </button>
            </div>

            <div class="flex items-center justify-between bg-slate-800/30 p-3 rounded-lg border border-slate-800">
              <div>
                <div class="text-sm font-medium">Minimal Mode</div>
                <div class="text-[10px] text-slate-500">Skip large & non-source files</div>
              </div>
              <button 
                @click="store.updateOptions({ minimalMode: !store.options.minimalMode })"
                :class="[
                  'w-10 h-5 rounded-full relative transition-all duration-300',
                  store.options.minimalMode ? 'bg-indigo-600' : 'bg-slate-700'
                ]"
              >
                <div :class="[
                  'absolute top-1 w-3 h-3 bg-white rounded-full transition-all duration-300 shadow-sm',
                  store.options.minimalMode ? 'right-1' : 'left-1'
                ]"></div>
              </button>
            </div>

            <div class="flex items-center justify-between bg-slate-800/30 p-3 rounded-lg border border-slate-800">
              <div>
                <div class="text-sm font-medium">Strip Comments</div>
                <div class="text-[10px] text-slate-500">Remove comments & empty lines</div>
              </div>
              <button 
                @click="store.updateOptions({ stripComments: !store.options.stripComments })"
                :class="[
                  'w-10 h-5 rounded-full relative transition-all duration-300',
                  store.options.stripComments ? 'bg-indigo-600' : 'bg-slate-700'
                ]"
              >
                <div :class="[
                  'absolute top-1 w-3 h-3 bg-white rounded-full transition-all duration-300 shadow-sm',
                  store.options.stripComments ? 'right-1' : 'left-1'
                ]"></div>
              </button>
            </div>
          </div>

          <h2 class="text-sm font-semibold uppercase text-slate-500 mt-8 mb-4 tracking-wider">Instructions</h2>
          <p class="text-sm text-slate-400 leading-relaxed">
            Choose a directory to start. You can visualize the structure as a graph and toggle specific files or folders to include in your AI context.
          </p>
        </div>
      </aside>

      <!-- Visualization Area -->
      <section class="flex-1 relative flex flex-col bg-slate-950">
        <div v-if="!store.root" class="flex-1 flex flex-col items-center justify-center text-slate-600">
          <Share2 class="w-16 h-16 mb-4 opacity-10 animate-pulse" />
          <p class="text-lg">Open a directory to visualize your knowledge base</p>
          <button 
            @click="openDirectory"
            class="mt-6 text-indigo-400 border border-indigo-400/30 hover:bg-indigo-400/10 px-6 py-2 rounded-full transition-all"
          >
            Get Started
          </button>
        </div>

        <div v-else class="flex-1 flex flex-col overflow-hidden">
          <div class="flex-0 p-2 bg-slate-900 flex gap-2 border-b border-slate-800">
            <button 
              @click="viewMode = 'graph'"
              :class="[
                'flex items-center gap-2 px-3 py-1.5 rounded text-xs transition-colors',
                viewMode === 'graph' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 text-slate-400'
              ]"
            >
              <Network class="w-3.5 h-3.5" />
              <span>Graph View</span>
            </button>
            <button 
              @click="viewMode = 'mindmap'"
              :class="[
                'flex items-center gap-2 px-3 py-1.5 rounded text-xs transition-colors',
                viewMode === 'mindmap' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 text-slate-400'
              ]"
            >
              <Trees class="w-3.5 h-3.5" />
              <span>Mindmap</span>
            </button>
          </div>
          
          <div class="flex-1 bg-slate-900/10 relative overflow-hidden">
            <MindNoteGraph v-if="viewMode === 'graph'" />
            <MindmapView v-else />
          </div>
          
          <!-- Quick Markdown Preview -->
          <div class="h-1/3 border-t border-slate-800 bg-slate-900/50 p-4 overflow-auto">
             <div class="flex justify-between items-center mb-2">
                <span class="text-xs font-bold uppercase text-slate-500">Preview</span>
                <span class="text-xs text-slate-600">{{ store.generatedMarkdown.length }} characters</span>
             </div>
             <pre class="text-xs font-mono text-slate-400 whitespace-pre-wrap">{{ store.generatedMarkdown.slice(0, 1000) }}...</pre>
          </div>
        </div>
      </section>
    </main>

    <!-- Loading Overlay -->
    <div v-if="store.isAnalyzing" class="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div class="text-center">
        <Loader2 class="w-10 h-10 text-indigo-500 animate-spin mx-auto mb-4" />
        <p class="text-lg font-medium">Analyzing Repository Structure...</p>
      </div>
    </div>
  </div>
</template>
