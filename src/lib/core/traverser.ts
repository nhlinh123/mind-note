import { ProjectFile, AnalysisResult, GeneratorOptions } from './types';
import ignore from 'ignore';

export class Traverser {
  private ig = ignore();
  private options: GeneratorOptions;

  constructor(options: GeneratorOptions = {}) {
    this.options = {
      maxFileSize: 5 * 1024 * 1024, // 5MB default
      ...options,
    };
    if (this.options.excludePatterns) {
      this.ig.add(this.options.excludePatterns);
    }
    // Standard ignores
    this.ig.add(['.git', 'node_modules', 'dist', '.DS_Store']);
  }

  async traverse(directoryHandle: FileSystemDirectoryHandle, path: string = ''): Promise<AnalysisResult> {
    const root: ProjectFile = {
      name: directoryHandle.name,
      path: path || directoryHandle.name,
      kind: 'directory',
      children: [],
      included: true,
      handle: directoryHandle,
    };

    const stats = {
      totalFiles: 0,
      totalSize: 0,
      tokenEstimate: 0,
    };

    await this.walk(directoryHandle, root, stats);

    return { root, stats };
  }

  private async walk(
    handle: FileSystemDirectoryHandle,
    node: ProjectFile,
    stats: { totalFiles: number; totalSize: number; tokenEstimate: number }
  ) {
    for await (const entry of (handle as any).values()) {
      const entryPath = node.path === '/' ? entry.name : `${node.path}/${entry.name}`;
      
      // Check ignore
      if (this.ig.ignores(entryPath)) continue;

      if (entry.kind === 'directory') {
        const childNode: ProjectFile = {
          name: entry.name,
          path: entryPath,
          kind: 'directory',
          children: [],
          included: true,
          handle: entry,
        };
        node.children?.push(childNode);
        await this.walk(entry, childNode, stats);
      } else if (entry.kind === 'file') {
        const file = await entry.getFile();
        if (file.size > (this.options.maxFileSize || Infinity)) continue;

        const childNode: ProjectFile = {
          name: entry.name,
          path: entryPath,
          kind: 'file',
          size: file.size,
          lastModified: file.lastModified,
          included: true,
          handle: entry,
        };
        node.children?.push(childNode);
        
        stats.totalFiles++;
        stats.totalSize += file.size;
        // Simple token estimation (approx 4 chars per token)
        stats.tokenEstimate += Math.ceil(file.size / 4);
      }
    }
  }

  static async readFile(fileHandle: FileSystemFileHandle): Promise<string> {
    const file = await fileHandle.getFile();
    return await file.text();
  }
}
