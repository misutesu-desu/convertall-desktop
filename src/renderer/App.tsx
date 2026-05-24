import React, { useState, useEffect } from 'react';
import TitleBar from './components/TitleBar';
import Sidebar from './components/Sidebar';
import ConvertTab, { QueueItem } from './components/ConvertTab';
import HistoryTab, { HistoryItem } from './components/HistoryTab';
import SettingsTab from './components/SettingsTab';
import { ConversionSettings } from './renderer';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'convert' | 'history' | 'settings'>('convert');
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [settings, setSettings] = useState<ConversionSettings | null>(null);

  // 1. Load settings on start
  useEffect(() => {
    window.api.getSettings().then((loadedSettings) => {
      setSettings(loadedSettings);
    });
  }, []);

  // 2. Setup IPC Listeners
  useEffect(() => {
    const unsubProgress = window.api.onProgress((_, data) => {
      setQueue((prev) =>
        prev.map((item) =>
          item.id === data.taskId ? { ...item, status: 'converting', progress: data.progress } : item
        )
      );
    });

    const unsubStatus = window.api.onStatus((_, data) => {
      setQueue((prev) => {
        const item = prev.find((i) => i.id === data.taskId);
        if (!item) return prev;

        // Append to history state
        const historyItem: HistoryItem = {
          id: item.id,
          name: item.name,
          inputPath: item.path,
          outputPath: data.outputPath,
          size: item.size,
          targetFormat: item.targetFormat,
          status: data.status,
          timestamp: Date.now(),
          error: data.error,
        };

        setHistory((hist) => [historyItem, ...hist]);

        return prev.map((i) =>
          i.id === data.taskId
            ? {
                ...i,
                status: data.status === 'completed' ? 'completed' : 'failed',
                progress: data.status === 'completed' ? 100 : i.progress,
                error: data.error,
                outputPath: data.outputPath,
              }
            : i
        );
      });
    });

    return () => {
      unsubProgress();
      unsubStatus();
    };
  }, []);

  const handleStartConversion = (item: QueueItem) => {
    if (!settings) return;

    setQueue((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, status: 'converting', progress: 0 } : i))
    );

    window.api.startConversion(item.id, item.path, item.targetFormat, settings.defaultOutputDir);
  };

  const handleCancelConversion = (taskId: string) => {
    window.api.cancelConversion(taskId);
    setQueue((prev) =>
      prev.map((i) => (i.id === taskId ? { ...i, status: 'pending', progress: 0 } : i))
    );
  };

  const handleSaveSettings = (newSettings: ConversionSettings) => {
    setSettings(newSettings);
    window.api.saveSettings(newSettings);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-neutral-950 font-sans relative">
      {/* Visual background glowing blobs */}
      <div className="purple-glow top-1/4 -left-20"></div>
      <div className="emerald-glow bottom-1/4 -right-20"></div>

      {/* Custom Title Bar */}
      <TitleBar />

      {/* Main Content Workspace Layout */}
      <div className="flex-1 flex overflow-hidden min-h-0 relative z-10">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Dynamic Inner Tab View */}
        <main className="flex-1 flex flex-col min-h-0 bg-neutral-950/20 backdrop-blur-md">
          {activeTab === 'convert' && (
            <ConvertTab
              queue={queue}
              setQueue={setQueue}
              onStartConversion={handleStartConversion}
              onCancelConversion={handleCancelConversion}
            />
          )}

          {activeTab === 'history' && (
            <HistoryTab history={history} onClearHistory={handleClearHistory} />
          )}

          {activeTab === 'settings' && (
            <SettingsTab settings={settings} onSaveSettings={handleSaveSettings} />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
