import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { openDB, type IDBPDatabase } from 'idb'
import { extractLinks } from '../lib/parser'

export interface Note {
  id: string
  title: string
  content: string
  created_at: string
  updated_at: string
}

const DB_NAME = 'mind-note-db'
const STORE_NAME = 'notes'

export const useNoteStore = defineStore('notes', () => {
  const notes = ref<Note[]>([])
  const currentNoteId = ref<string | null>(null)
  const currentNoteContent = ref<string>('')
  const db = ref<IDBPDatabase | null>(null)

  // Initialize DB
  const initDB = async () => {
    db.value = await openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        }
      },
    })
    await fetchNotes()
    
    // Create a comprehensive "User Guide" example set if empty
    if (notes.value.length === 0) {
      const examples = [
        {
          title: '🚀 Welcome to MindNote!',
          content: '# 🚀 Welcome to MindNote!\n\nThis is your ultimate **visual knowledge base**. Everything you write here is stored **locally** in your browser using IndexedDB.\n\n## 🗺️ How to use this App\n1. **Editor (Left)**: Write your thoughts in standard Markdown.\n2. **Visualizer (Right)**: Switch between **Mind Map** and **Graph** views.\n3. **Navigation**: Click notes in the sidebar or nodes in the [[Knowledge Graph]].\n\n## 💡 Pro-Tips\n- Use `[[WikiLinks]]` to connect your ideas.\n- Headings create the branches in your [[Mastering Mind Maps]].\n- Try searching for "Task" in the sidebar search bar!\n\n--- \n*Next: Check out [[Mastering Mind Maps]] to see how hierarchy works.*'
        },
        {
          title: '🧠 Mastering Mind Maps',
          content: '# 🧠 Mastering Mind Maps\n\nThe Mind Map view (top right toggle) turns your document structure into a beautiful interactive tree.\n\n## 1. Hierarchy via Headings\n### Level 3 Branch\n#### Level 4 Sub-branch\n- Even nested lists become nodes!\n    - Like this sub-item\n    - And another one\n\n## 2. Interactive Features\n- **Zoom**: Use your mouse wheel.\n- **Pan**: Click and drag the background.\n- **Focus**: Click a node to center it.\n\n## 3. Real-time Reflection\nTry adding a new `- [ ] Task item` right now and watch the map update instantly!\n\n[[Exploring the Knowledge Graph]]'
        },
        {
          title: '🕸️ Exploring the Knowledge Graph',
          content: '# 🕸️ Exploring the Knowledge Graph\n\nWhile the Mind Map shows the structure of **one** note, the Graph shows the relationships between **all** your notes.\n\n## 🔗 Connecting Notes\n- Use double brackets: `[[Note Title]]`.\n- Every link creates a visual edge in the graph.\n- Click any node in the graph to jump to that note.\n\n## 🧪 Experiment\n- This note links to [[🚀 Welcome to MindNote!]].\n- It also links to [[Markdown Reference Guide]].\n- Notice how they all cluster together in the Graph view!'
        },
        {
          title: '📝 Markdown Reference Guide',
          content: '# 📝 Markdown Reference Guide\n\nMindNote supports all your favorite Markdown features:\n\n## ✨ Rich Text\n- **Bold text** and *Italic text*.\n- `Inline code` for snippets.\n- > Blockquotes for wisdom.\n\n## ✅ Task Management\n- [x] Finished the setup\n- [ ] Planning the next feature\n- [ ] Mastering the [[🚀 Welcome to MindNote!]] guide\n\n## 💻 Code Blocks\n```javascript\nfunction hello() {\n  console.log("Welcome to MindNote!");\n}\n```\n\n## 🌐 Hyperlinks\n- [Official Markdown Guide](https://www.markdownguide.org)\n- Internal Link: [[🧠 Mastering Mind Maps]]'
        },
        {
          title: '🔒 Privacy & Local-First',
          content: '# 🔒 Privacy & Local-First\n\nYour data is yours. Period.\n\n## 🏠 Where is my data?\n- It stays in your browser\'s **IndexedDB**.\n- No data is sent to a server (until you enable Supabase sync).\n\n## ⚡ Performance\n- Because it\'s local, loading is near-instant.\n- You can use it offline!\n\n*Check your progress: [[📝 Markdown Reference Guide]]*'
        }
      ]

      for (const ex of examples.reverse()) { // Reverse to maintain "Start Here" at top
        const newNote: Note = {
          id: crypto.randomUUID(),
          title: ex.title,
          content: ex.content,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
        await db.value.put(STORE_NAME, newNote)
      }
      await fetchNotes()
      if (notes.value.length > 0) {
        // Specifically set the "Welcome" note as current
        const welcome = notes.value.find(n => n.title.includes('Welcome'))
        if (welcome) setCurrentNote(welcome.id)
      }
    } else if (!currentNoteId.value) {
      setCurrentNote(notes.value[0].id)
    }
  }

  const fetchNotes = async () => {
    if (!db.value) return
    notes.value = await db.value.getAll(STORE_NAME)
    // Sort by updated_at desc
    notes.value.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
  }

  const currentNote = computed(() => 
    notes.value.find(n => n.id === currentNoteId.value)
  )

  const setCurrentNote = (id: string) => {
    currentNoteId.value = id
    const note = notes.value.find(n => n.id === id)
    if (note) {
      currentNoteContent.value = note.content
    }
  }

  const createNote = async (title = 'Untitled', content = '') => {
    if (!db.value) return
    const newNote: Note = {
      id: crypto.randomUUID(),
      title,
      content,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    await db.value.put(STORE_NAME, newNote)
    notes.value.unshift(newNote)
    setCurrentNote(newNote.id)
  }

  const updateCurrentNoteContent = async (content: string) => {
    currentNoteContent.value = content
    if (currentNote.value && db.value) {
      currentNote.value.content = content
      currentNote.value.updated_at = new Date().toISOString()
      
      // Update title if first line is a heading
      const firstLine = content.split('\n')[0]
      if (firstLine.startsWith('# ')) {
        currentNote.value.title = firstLine.replace('# ', '').trim()
      }

      await db.value.put(STORE_NAME, { ...currentNote.value })
    }
  }

  const deleteNote = async (id: string) => {
    if (!db.value) return
    await db.value.delete(STORE_NAME, id)
    notes.value = notes.value.filter(n => n.id !== id)
    if (currentNoteId.value === id) {
      currentNoteId.value = notes.value[0]?.id || null
      currentNoteContent.value = notes.value[0]?.content || ''
    }
  }

  // Graph Data
  const graphElements = computed(() => {
    const nodes = notes.value.map(note => ({
      id: note.id,
      label: note.title,
      data: { id: note.id },
      position: { x: Math.random() * 400, y: Math.random() * 400 }
    }))

    const edges: any[] = []
    notes.value.forEach(note => {
      const links = extractLinks(note.content)
      links.forEach(linkTitle => {
        const targetNote = notes.value.find(n => n.title.toLowerCase() === linkTitle.toLowerCase())
        if (targetNote) {
          edges.push({
            id: `e-${note.id}-${targetNote.id}`,
            source: note.id,
            target: targetNote.id,
            animated: true
          })
        }
      })
    })

    return [...nodes, ...edges]
  })

  return {
    notes,
    currentNoteId,
    currentNoteContent,
    currentNote,
    graphElements,
    initDB,
    setCurrentNote,
    createNote,
    updateCurrentNoteContent,
    deleteNote
  }
})
