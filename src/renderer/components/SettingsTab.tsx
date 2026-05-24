import React, { useEffect, useState } from 'react';
import { Folder, Shield, Cpu, CheckCircle2 } from 'lucide-react';
import { ConversionSettings } from '../renderer';

interface SettingsTabProps {
  settings: ConversionSettings | null;
  onSaveSettings: (settings: ConversionSettings) => void;
}

const SettingsTab: React.FC<SettingsTabProps> = ({ settings, onSaveSettings }) => {
  const [maxParallel, setMaxParallel] = useState<number>(2);
  const [outputDir, setOutputDir] = useState<string>('');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [savedMessage, setSavedMessage] = useState<boolean>(false);

  useEffect(() => {
    if (settings) {
      setMaxParallel(settings.maxParallelConversions);
      setOutputDir(settings.defaultOutputDir);
      setTheme(settings.theme);
    }
  }, [settings]);

  const handleBrowse = async () => {
    const dir = await window.api.selectDirectory();
    if (dir) {
      setOutputDir(dir);
      triggerSave(maxParallel, dir, theme);
    }
  };

  const triggerSave = (parallel: number, dir: string, th: 'dark' | 'light') => {
    const updated = {
      maxParallelConversions: parallel,
      defaultOutputDir: dir,
      theme: th,
    };
    onSaveSettings(updated);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2000);
  };

  const handleParallelChange = (limit: number) => {
    setMaxParallel(limit);
    triggerSave(limit, outputDir, theme);
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 relative z-10">
      <div className="max-w-xl mx-auto space-y-8">
        <div>
          <h2 className="text-2xl font-bold font-display text-neutral-100 flex items-center space-x-2">
            <span>Settings</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-1">Configure your local offline file conversion preferences.</p>
        </div>

        {/* Output Directory Card */}
        <section className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-violet-600/10 text-violet-400 rounded-lg">
              <Folder className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-200">Default Output Directory</h3>
              <p className="text-[11px] text-neutral-500">Where converted files will be saved by default</p>
            </div>
          </div>

          <div className="flex space-x-2">
            <input
              type="text"
              readOnly
              value={outputDir}
              className="flex-1 text-xs px-3.5 py-2.5 rounded-lg glass-input text-neutral-300 font-mono border-neutral-800"
            />
            <button
              onClick={handleBrowse}
              className="px-4 py-2.5 bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-200 rounded-lg text-xs font-semibold tracking-wide transition-colors flex items-center space-x-2"
            >
              <span>Browse...</span>
            </button>
          </div>
        </section>

        {/* Concurrency Limit Card */}
        <section className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-violet-600/10 text-violet-400 rounded-lg">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-200">Performance & Threading</h3>
              <p className="text-[11px] text-neutral-500">Maximum parallel conversions to execute concurrently</p>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 pt-2">
            {[1, 2, 3, 4, 6].map((num) => (
              <button
                key={num}
                onClick={() => handleParallelChange(num)}
                className={`py-2 rounded-lg border text-xs font-bold transition-all focus:outline-none ${
                  maxParallel === num
                    ? 'bg-violet-600/20 border-violet-500 text-violet-300 shadow-md shadow-violet-950/20'
                    : 'bg-neutral-900/40 border-neutral-800/60 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                }`}
              >
                {num} {num === 1 ? 'Job' : 'Jobs'}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-neutral-500 leading-normal">
            Higher values speed up batch jobs but can cause CPU choking during high-resolution video transcodes. 
            We recommend **2** or **3** for most Windows machines.
          </p>
        </section>

        {/* Privacy & Engine Card */}
        <section className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-violet-600/10 text-violet-400 rounded-lg">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-200">Conversion Engines</h3>
              <p className="text-[11px] text-neutral-500">Locally installed dependencies and codecs</p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs text-neutral-400">
            <div className="flex items-center justify-between py-1 border-b border-neutral-900">
              <span className="font-semibold text-neutral-300">Image Engine:</span>
              <span className="font-mono text-violet-400 bg-violet-950/20 px-2 py-0.5 rounded text-[10px]">sharp v0.33</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-neutral-900">
              <span className="font-semibold text-neutral-300">Media Transcoder:</span>
              <span className="font-mono text-violet-400 bg-violet-950/20 px-2 py-0.5 rounded text-[10px]">FFmpeg (Static EXE)</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="font-semibold text-neutral-300">Document Engine:</span>
              <span className="font-mono text-violet-400 bg-violet-950/20 px-2 py-0.5 rounded text-[10px]">pdf-lib & mammoth</span>
            </div>
          </div>
        </section>

        {/* Save confirmation snackbar */}
        {savedMessage && (
          <div className="fixed bottom-6 right-6 bg-emerald-950/90 border border-emerald-500/30 text-emerald-300 px-4 py-2.5 rounded-xl shadow-xl flex items-center space-x-2 text-xs font-semibold animate-fade-in z-50">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Settings saved and applied!</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsTab;
