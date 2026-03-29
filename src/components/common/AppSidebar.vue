<script setup lang="ts">
import { useNoteStore } from '../../store/notes'
import { Plus, Trash2, StickyNote, Search } from 'lucide-vue-next'
import { ref, computed } from 'vue'

const store = useNoteStore()
const searchQuery = ref('')

const filteredNotes = computed(() => {
  if (!searchQuery.value) return store.notes
  return store.notes.filter(n => 
    n.title.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
    n.content.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric'
  })
}
</script>

<template>
  <div class="h-full flex flex-col bg-slate-50 dark:bg-slate-900/50">
    <div class="p-4 border-b border-slate-200 dark:border-slate-800">
      <h1 class="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
        MindNote
      </h1>
    </div>

    <div class="p-3">
      <div class="relative group">
        <Search class="absolute left-3 top-2.5 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Search notes..." 
          class="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all dark:text-slate-200"
        />
      </div>
    </div>
    
    <div class="flex-1 overflow-y-auto p-2 space-y-1">
      <div 
        v-for="note in filteredNotes" 
        :key="note.id" 
        @click="store.setCurrentNote(note.id)"
        :class="[
          'p-3 rounded-lg cursor-pointer transition-all border group relative',
          store.currentNoteId === note.id 
            ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm' 
            : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 border-transparent'
        ]"
      >
        <div class="flex items-start gap-3">
          <StickyNote class="w-4 h-4 mt-1 text-slate-400 group-hover:text-indigo-500" />
          <div class="flex-1 min-w-0">
            <div class="font-medium text-slate-900 dark:text-slate-100 truncate mb-1">
              {{ note.title || 'Untitled' }}
            </div>
            <div class="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
              {{ formatDate(note.updated_at) }}
            </div>
          </div>
          
          <button 
            @click.stop="store.deleteNote(note.id)"
            class="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 rounded transition-all"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <div class="p-4 border-t border-slate-200 dark:border-slate-800">
      <button 
        @click="store.createNote()"
        class="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-sm transition-all active:scale-95"
      >
        <Plus class="w-4 h-4" />
        New Note
      </button>
    </div>
  </div>
</template>
