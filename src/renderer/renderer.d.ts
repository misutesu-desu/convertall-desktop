export interface FileInfo {
  name: string;
  path: string;
  size: number;
  type: string;
}

export interface ConversionSettings {
  maxParallelConversions: number;
  defaultOutputDir: string;
  theme: 'dark' | 'light';
}

declare global {
  interface Window {
    api: {
      minimize: () => void;
      maximize: () => void;
      close: () => void;
      selectFiles: (options?: any) => Promise<FileInfo[]>;
      selectDirectory: () => Promise<string | null>;
      openFolder: (filePath: string) => Promise<void>;
      startConversion: (taskId: string, inputPath: string, targetFormat: string, outputDir: string) => Promise<void>;
      cancelConversion: (taskId: string) => Promise<void>;
      getSettings: () => Promise<ConversionSettings>;
      saveSettings: (settings: ConversionSettings) => Promise<void>;
      onProgress: (callback: (event: any, data: { taskId: string; progress: number }) => void) => () => void;
      onStatus: (callback: (event: any, data: { taskId: string; status: 'completed' | 'failed'; outputPath?: string; error?: string }) => void) => () => void;
    };
  }
}
export {};
