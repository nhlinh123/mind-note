export interface ProjectFile {
  name: string;
  path: string;
  kind: 'file' | 'directory';
  size?: number;
  content?: string;
  lastModified?: number;
  handle?: FileSystemHandle;
  children?: ProjectFile[];
  included: boolean;
  metadata?: Record<string, any>;
}

export interface AnalysisResult {
  root: ProjectFile;
  stats: {
    totalFiles: number;
    totalSize: number;
    tokenEstimate: number;
  };
}

export interface GeneratorOptions {
  includePathPrefix?: boolean;
  excludePatterns?: string[];
  maxFileSize?: number;
  minimalMode?: boolean;
  stripComments?: boolean;
  summaryMode?: boolean;
}
