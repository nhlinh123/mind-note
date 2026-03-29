import { defineStore } from 'pinia';
import { ProjectFile, AnalysisResult } from '../lib/core/types';
import { Traverser } from '../lib/core/traverser';
import { MarkdownGenerator } from '../lib/core/generator';

export const useMindNoteStore = defineStore('mind-note', {
  state: () => ({
    root: null as ProjectFile | null,
    stats: {
      totalFiles: 0,
      totalSize: 0,
      tokenEstimate: 0,
    },
    isAnalyzing: false,
    generatedMarkdown: '',
    options: {
      minimalMode: false,
      stripComments: false,
      summaryMode: false,
    }
  }),

  actions: {
    async analyzeDirectory(handle: FileSystemDirectoryHandle) {
      this.isAnalyzing = true;
      try {
        const traverser = new Traverser();
        const { root, stats } = await traverser.traverse(handle);
        this.root = root;
        this.stats = stats;
        this.generateMarkdown();
      } finally {
        this.isAnalyzing = false;
      }
    },

    updateOptions(options: Partial<{ minimalMode: boolean, stripComments: boolean, summaryMode: boolean }>) {
      this.options = { ...this.options, ...options };
      this.generateMarkdown();
    },

    toggleInclusion(node: ProjectFile, value?: boolean) {
      const newValue = value !== undefined ? value : !node.included;
      node.included = newValue;
      
      if (node.children) {
        node.children.forEach(child => this.toggleInclusion(child, newValue));
      }
      
      this.recalculateStats();
      this.generateMarkdown();
    },

    recalculateStats() {
      if (!this.root) return;
      
      const stats = {
        totalFiles: 0,
        totalSize: 0,
        tokenEstimate: 0,
      };

      const walk = (node: ProjectFile) => {
        if (!node.included) return;
        
        if (node.kind === 'file') {
          stats.totalFiles++;
          stats.totalSize += node.size || 0;
          stats.tokenEstimate += Math.ceil((node.size || 0) / 4);
        }
        
        node.children?.forEach(walk);
      };

      walk(this.root);
      this.stats = stats;
    },

    async generateMarkdown() {
      if (!this.root) return;
      const generator = new MarkdownGenerator(this.options);
      this.generatedMarkdown = await generator.generate(this.root);
    }
  }
});
