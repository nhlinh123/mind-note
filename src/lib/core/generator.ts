import { ProjectFile, GeneratorOptions } from './types';
import { Traverser } from './traverser';

export class MarkdownGenerator {
  private options: GeneratorOptions;

  constructor(options: GeneratorOptions = {}) {
    this.options = {
      minimalMode: false,
      stripComments: false,
      summaryMode: false,
      ...options,
    };
  }

  async generate(root: ProjectFile): Promise<string> {
    let output = `# Project: ${root.name}\n\n`;
    if (this.options.summaryMode) {
      output = `# Project Guideline: ${root.name}\n\n`;
      output += `> This document provides a high-level summary of the codebase architecture and key signatures.\n\n`;
    }
    
    output += `## Structure\n\n`;
    output += this.generateTree(root, 0);
    output += `\n---\n\n`;
    
    output += await this.generateFileContents(root);
    
    return output;
  }

  private generateTree(node: ProjectFile, depth: number): string {
    if (!node.included) return '';
    
    const indent = '  '.repeat(depth);
    let line = `${indent}- ${node.name}${node.kind === 'directory' ? '/' : ''}\n`;
    
    if (node.children) {
      for (const child of node.children) {
        line += this.generateTree(child, depth + 1);
      }
    }
    
    return line;
  }

  private summarizeContent(text: string): string {
    const summary: string[] = [];
    
    // Find purpose from top comments
    const topCommentMatch = text.match(/^\s*(\/\/.*|\/\*[\s\S]*?\*\/)/);
    if (topCommentMatch) {
      const cleanComment = topCommentMatch[0].replace(/[\/*]/g, '').trim().split('\n')[0];
      if (cleanComment) summary.push(`**Purpose:** ${cleanComment}`);
    }

    // Extract signatures (classes, interfaces, functions, exports)
    const signatures: string[] = [];
    const signatureRegex = /export\s+(const|function|class|interface|type|enum)\s+([a-zA-Z0-9_]+)|(async\s+)?function\s+([a-zA-Z0-9_]+)\s*\(/g;
    
    let match;
    while ((match = signatureRegex.exec(text)) !== null) {
      signatures.push(`- \`${match[0].replace('(', '').trim()}\``);
    }

    if (signatures.length > 0) {
      summary.push(`**Key Signatures:**\n${signatures.slice(0, 15).join('\n')}`);
      if (signatures.length > 15) summary.push(`*(and ${signatures.length - 15} more...)*`);
    } else {
      summary.push(`*Simple file or no explicit exports.*`);
    }

    return summary.join('\n\n');
  }

  private async generateFileContents(node: ProjectFile): Promise<string> {
    if (!node.included) return '';
    
    let content = '';
    
    if (node.kind === 'file' && node.handle instanceof FileSystemFileHandle) {
      let text = await Traverser.readFile(node.handle);
      const extension = node.name.split('.').pop() || '';

      if (this.options.summaryMode) {
        content += `### 📄 ${node.path}\n`;
        content += this.summarizeContent(text);
        content += `\n\n`;
        return content;
      }

      // Skip non-source files in minimal mode
      const sourceExtensions = ['ts', 'js', 'vue', 'json', 'md', 'html', 'css', 'go', 'rs', 'py'];
      if (this.options.minimalMode && !sourceExtensions.includes(extension)) {
        return '';
      }

      // Skip large files in minimal mode (e.g. > 20KB)
      if (this.options.minimalMode && text.length > 20000) {
         content += `### File: ${node.path} (Skipped - Too large)\n\n`;
         return content;
      }

      if (this.options.stripComments) {
        text = text.replace(/\/\*[\s\S]*?\*\/|([^:]|^)\/\/.*$/gm, '$1');
        text = text.replace(/^\s*[\r\n]/gm, '');
      }
      
      content += `### File: ${node.path}\n`;
      content += `\`\`\`${extension}\n`;
      content += text.trim();
      content += `\n\`\`\`\n\n`;
    }
    
    if (node.children) {
      for (const child of node.children) {
        content += await this.generateFileContents(child);
      }
    }
    
    return content;
  }
}
