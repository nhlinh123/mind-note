<script setup lang="ts">
import { useNoteStore } from '../../store/notes'

const store = useNoteStore()

const onInput = (e: Event) => {
  const target = e.target as HTMLTextAreaElement
  store.updateCurrentNoteContent(target.value)
}
</script>

<template>
  <div class="h-full flex flex-col bg-white dark:bg-slate-900">
    <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
      <input 
        type="text" 
        placeholder="Note Title" 
        class="w-full text-2xl font-bold bg-transparent outline-none border-none text-slate-900 dark:text-white placeholder-slate-300 dark:placeholder-slate-700"
        :value="store.currentNote?.title"
        readonly
      />
    </div>
    <div class="flex-1 relative overflow-hidden">
      <textarea
        :value="store.currentNoteContent"
        @input="onInput"
        class="absolute inset-0 w-full h-full p-6 resize-none outline-none bg-transparent text-slate-800 dark:text-slate-300 font-mono leading-relaxed selection:bg-indigo-100 dark:selection:bg-indigo-900/50"
        placeholder="Start writing..."
      ></textarea>
    </div>
  </div>
</template>
