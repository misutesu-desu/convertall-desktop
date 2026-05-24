import { contextBridge, ipcRenderer } from 'electron';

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

contextBridge.exposeInMainWorld('api', {
  // Window controls
  minimize: (): void => ipcRenderer.send('window:minimize'),
  maximize: (): void => ipcRenderer.send('window:maximize'),
  close: (): void => ipcRenderer.send('window:close'),

  // Dialog operations
  selectFiles: (options: any): Promise<FileInfo[]> => ipcRenderer.invoke('dialog:select-files', options),
  selectDirectory: (): Promise<string | null> => ipcRenderer.invoke('dialog:select-directory'),
  openFolder: (filePath: string): Promise<void> => ipcRenderer.invoke('shell:open-folder', filePath),

  // Conversion operations
  startConversion: (taskId: string, inputPath: string, targetFormat: string, outputDir: string): Promise<void> =>
    ipcRenderer.invoke('conversion:start', { taskId, inputPath, targetFormat, outputDir }),
  cancelConversion: (taskId: string): Promise<void> =>
    ipcRenderer.invoke('conversion:cancel', { taskId }),

  // Settings
  getSettings: (): Promise<ConversionSettings> => ipcRenderer.invoke('settings:get'),
  saveSettings: (settings: ConversionSettings): Promise<void> => ipcRenderer.invoke('settings:save', settings),

  // Events
  onProgress: (callback: (event: any, data: { taskId: string; progress: number }) => void) => {
    ipcRenderer.on('conversion:progress', callback);
    return () => ipcRenderer.removeListener('conversion:progress', callback);
  },
  onStatus: (callback: (event: any, data: { taskId: string; status: 'completed' | 'failed'; outputPath?: string; error?: string }) => void) => {
    ipcRenderer.on('conversion:status', callback);
    return () => ipcRenderer.removeListener('conversion:status', callback);
  }
});
