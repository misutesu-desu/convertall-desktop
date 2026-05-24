import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import path from 'path';
import fs from 'fs';
import { TaskRunner } from './converters/runner';

// Resolve static FFmpeg path
function getFfmpegPath(): string {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'ffmpeg.exe');
  } else {
    // In development mode, load from node_modules
    try {
      return require('ffmpeg-static') || 'ffmpeg';
    } catch {
      return 'ffmpeg';
    }
  }
}

// Local Settings storage path
const settingsPath = path.join(app.getPath('userData'), 'settings.json');
const defaultSettings = {
  maxParallelConversions: 2,
  defaultOutputDir: path.join(app.getPath('documents'), 'ConvertAll'),
  theme: 'dark' as const,
};

function readSettings() {
  try {
    if (fs.existsSync(settingsPath)) {
      const data = fs.readFileSync(settingsPath, 'utf8');
      return { ...defaultSettings, ...JSON.parse(data) };
    }
  } catch (error) {
    console.error('Failed to read settings:', error);
  }
  return defaultSettings;
}

function writeSettings(settings: typeof defaultSettings) {
  try {
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2), 'utf8');
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
}

let mainWindow: BrowserWindow | null = null;
let taskRunner: TaskRunner | null = null;

function createWindow() {
  const settings = readSettings();

  mainWindow = new BrowserWindow({
    width: 960,
    height: 640,
    minWidth: 800,
    minHeight: 550,
    frame: false, // Frameless window
    backgroundColor: '#0c0a09', // Dark background to prevent white flash
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // TaskRunner initialization
  const ffmpegPath = getFfmpegPath();
  console.log(`FFmpeg path resolved: ${ffmpegPath}`);
  taskRunner = new TaskRunner(ffmpegPath, settings.maxParallelConversions);

  // Link task runner callbacks to IPC events sent to renderer
  taskRunner.onProgressCallback = (taskId, progress) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('conversion:progress', { taskId, progress });
    }
  };

  taskRunner.onStatusCallback = (taskId, status, outputPath, error) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('conversion:status', { taskId, status, outputPath, error });
    }
  };

  // Load production bundle or Vite dev server
  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Window control IPCs
ipcMain.on('window:minimize', () => {
  if (mainWindow) {
    mainWindow.minimize();
  }
});

ipcMain.on('window:maximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.on('window:close', () => {
  if (mainWindow) {
    mainWindow.close();
  }
});

// Dialog and shell IPCs
ipcMain.handle('dialog:select-files', async (_, options) => {
  if (!mainWindow) return [];
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    ...options,
  });

  if (result.canceled) return [];

  return result.filePaths.map((filePath) => {
    const stats = fs.statSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    return {
      name: path.basename(filePath),
      path: filePath,
      size: stats.size,
      type: ext.substring(1), // e.g. "png", "mp4"
    };
  });
});

ipcMain.handle('dialog:select-directory', async () => {
  if (!mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory', 'createDirectory'],
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }
  return result.filePaths[0];
});

ipcMain.handle('shell:open-folder', async (_, filePath) => {
  if (fs.existsSync(filePath)) {
    // Open containing folder and highlight the item
    shell.showItemInFolder(filePath);
  } else {
    // If it's a folder directory, open it directly
    const dirPath = path.dirname(filePath);
    if (fs.existsSync(dirPath)) {
      shell.openPath(dirPath);
    }
  }
});

// Conversion Control IPCs
ipcMain.handle('conversion:start', async (_, { taskId, inputPath, targetFormat, outputDir }) => {
  if (taskRunner) {
    taskRunner.addTask(taskId, inputPath, targetFormat, outputDir);
  }
});

ipcMain.handle('conversion:cancel', async (_, { taskId }) => {
  if (taskRunner) {
    taskRunner.cancelTask(taskId);
  }
});

// Settings Control IPCs
ipcMain.handle('settings:get', async () => {
  return readSettings();
});

ipcMain.handle('settings:save', async (_, settings) => {
  writeSettings(settings);
  if (taskRunner) {
    taskRunner.setMaxConcurrency(settings.maxParallelConversions);
  }
});

// App Lifecycle
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
