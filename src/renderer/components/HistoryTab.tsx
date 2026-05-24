import React from 'react';
import { Clock, FolderOpen, AlertCircle, CheckCircle, Trash2, FileText, Image, Video, FileQuestion } from 'lucide-react';

export interface HistoryItem {
  id: string;
  name: string;
  inputPath: string;
  outputPath?: string;
  size: number;
  targetFormat: string;
  status: 'completed' | 'failed';
  timestamp: number;
  error?: string;
}

interface HistoryTabProps {
  history: HistoryItem[];
  onClearHistory: () => void;
}

const formatSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const getFileIcon = (filename: string) => {
  const ext = filename.split('.').pop()?.toLowerCase();
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'tiff', 'bmp'].includes(ext || '')) {
    return Image;
  }
  if (['mp4', 'mkv', 'mov', 'webm', 'mp3', 'wav', 'ogg', 'aac'].includes(ext || '')) {
    return Video;
  }
  if (['pdf', 'txt', 'docx'].includes(ext || '')) {
    return FileText;
  }
  return FileQuestion;
};

const HistoryTab: React.FC<HistoryTabProps> = ({ history, onClearHistory }) => {
  const sortedHistory = [...history].sort((a, b) => b.timestamp - a.timestamp);

  const handleOpenFolder = (outputPath?: string) => {
    if (outputPath) {
      window.api.openFolder(outputPath);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 relative z-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold font-display text-neutral-100 flex items-center space-x-2">
              <span>Conversion History</span>
            </h2>
            <p className="text-xs text-neutral-400 mt-1">Logs of all conversion activities completed in this session.</p>
          </div>

          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="px-3.5 py-2 bg-red-950/20 border border-red-500/20 hover:bg-red-950/40 text-red-400 rounded-lg text-xs font-semibold tracking-wide transition-colors flex items-center space-x-2"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {sortedHistory.length === 0 ? (
          <div className="glass-panel rounded-2xl p-16 flex flex-col items-center justify-center text-center space-y-4 border-dashed border-neutral-800">
            <div className="p-4 bg-neutral-900/60 rounded-full border border-neutral-800 text-neutral-500 animate-pulse">
              <Clock className="h-10 w-10" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-neutral-300">No History Available</h3>
              <p className="text-xs text-neutral-500 max-w-[280px]">
                Completed conversions will appear here as you convert files.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedHistory.map((item) => {
              const Icon = getFileIcon(item.name);
              const isSuccess = item.status === 'completed';

              return (
                <div
                  key={item.id}
                  className="glass-panel hover:border-neutral-800 rounded-xl p-4 flex items-center justify-between transition-all duration-200 group border-neutral-900"
                >
                  <div className="flex items-center space-x-4 min-w-0">
                    <div className="p-3 bg-neutral-900 rounded-lg text-neutral-400 group-hover:text-violet-400 transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <h4 className="text-xs font-semibold text-neutral-200 truncate pr-4 max-w-sm md:max-w-md">
                        {item.name}
                      </h4>
                      <div className="flex items-center space-x-2 text-[10px] text-neutral-500 font-medium">
                        <span>{formatSize(item.size)}</span>
                        <span>•</span>
                        <span className="bg-neutral-900 px-1.5 py-0.5 rounded text-neutral-400">
                          to {item.targetFormat.toUpperCase()}
                        </span>
                        <span>•</span>
                        <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    {/* Status Badge */}
                    {isSuccess ? (
                      <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-bold shadow-sm shadow-emerald-950/20">
                        <CheckCircle className="h-3 w-3" />
                        <span>Success</span>
                      </div>
                    ) : (
                      <div
                        className="flex items-center space-x-1.5 px-2.5 py-1 bg-red-950/40 border border-red-500/20 text-red-400 rounded-full text-[10px] font-bold shadow-sm shadow-red-950/20"
                        title={item.error}
                      >
                        <AlertCircle className="h-3 w-3" />
                        <span>Failed</span>
                      </div>
                    )}

                    {/* Open Folder Action */}
                    {isSuccess && item.outputPath && (
                      <button
                        onClick={() => handleOpenFolder(item.outputPath)}
                        className="p-2 bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-violet-400 border border-neutral-800 rounded-lg transition-all focus:outline-none opacity-0 group-hover:opacity-100"
                        title="Locate converted file"
                      >
                        <FolderOpen className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryTab;
