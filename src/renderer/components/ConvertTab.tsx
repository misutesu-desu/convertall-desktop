import React, { useState } from 'react';
import { UploadCloud, File, RefreshCw, X, FolderOpen, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileInfo } from '../renderer';

export interface QueueItem {
  id: string;
  name: string;
  path: string;
  size: number;
  type: string;
  targetFormat: string;
  status: 'pending' | 'converting' | 'completed' | 'failed';
  progress: number;
  error?: string;
  outputPath?: string;
}

interface ConvertTabProps {
  queue: QueueItem[];
  setQueue: React.Dispatch<React.SetStateAction<QueueItem[]>>;
  onStartConversion: (item: QueueItem) => void;
  onCancelConversion: (taskId: string) => void;
}

const formatSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const getTargetFormats = (filename: string): string[] => {
  const ext = filename.split('.').pop()?.toLowerCase();
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'tiff', 'bmp'].includes(ext || '')) {
    return ['png', 'jpg', 'webp', 'gif', 'tiff', 'bmp', 'pdf'];
  }
  if (['mp4', 'mkv', 'mov', 'webm'].includes(ext || '')) {
    return ['mp4', 'mkv', 'mov', 'webm', 'mp3', 'wav', 'ogg', 'aac'];
  }
  if (['mp3', 'wav', 'ogg', 'aac'].includes(ext || '')) {
    return ['mp3', 'wav', 'ogg', 'aac'];
  }
  if (ext === 'txt') {
    return ['pdf'];
  }
  if (ext === 'docx') {
    return ['pdf', 'txt'];
  }
  if (ext === 'pdf') {
    return ['txt'];
  }
  return [];
};

const ConvertTab: React.FC<ConvertTabProps> = ({
  queue,
  setQueue,
  onStartConversion,
  onCancelConversion,
}) => {
  const [dragActive, setDragActive] = useState(false);

  const addFilesToQueue = (files: FileInfo[]) => {
    const newItems: QueueItem[] = files
      .map((file) => {
        const formats = getTargetFormats(file.name);
        if (formats.length === 0) return null; // Skip unsupported files

        // Default target format is the first available (and different from source if possible)
        const srcExt = file.name.split('.').pop()?.toLowerCase() || '';
        let target = formats[0];
        if (target.toLowerCase() === srcExt && formats.length > 1) {
          target = formats[1];
        }

        return {
          id: Math.random().toString(36).substring(2, 9),
          name: file.name,
          path: file.path,
          size: file.size,
          type: file.type,
          targetFormat: target,
          status: 'pending',
          progress: 0,
        } as QueueItem;
      })
      .filter((item): item is QueueItem => item !== null);

    // Prevent duplicates
    setQueue((prev) => {
      const existingPaths = new Set(prev.map((item) => item.path));
      const filteredNew = newItems.filter((item) => !existingPaths.has(item.path));
      return [...prev, ...filteredNew];
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      // Electron drag-and-drop exposes real system file paths in the HTML5 File object
      const files: FileInfo[] = Array.from(e.dataTransfer.files).map((f: any) => ({
        name: f.name,
        path: f.path, // Full filepath in Electron
        size: f.size,
        type: f.name.split('.').pop() || '',
      }));
      addFilesToQueue(files);
    }
  };

  const handleBrowseFiles = async () => {
    const files = await window.api.selectFiles();
    if (files && files.length > 0) {
      addFilesToQueue(files);
    }
  };

  const updateTargetFormat = (itemId: string, format: string) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, targetFormat: format } : item))
    );
  };

  const handleRemove = (item: QueueItem) => {
    if (item.status === 'converting') {
      onCancelConversion(item.id);
    }
    setQueue((prev) => prev.filter((i) => i.id !== item.id));
  };

  const handleConvertAll = () => {
    queue.forEach((item) => {
      if (item.status === 'pending' || item.status === 'failed') {
        onStartConversion(item);
      }
    });
  };

  const handleClearFinished = () => {
    setQueue((prev) => prev.filter((item) => item.status !== 'completed' && item.status !== 'failed'));
  };

  const isConvertingAny = queue.some((item) => item.status === 'converting');
  const hasPending = queue.some((item) => item.status === 'pending' || item.status === 'failed');

  return (
    <div className="flex-1 flex flex-col min-h-0 relative z-10">
      {/* Scrollable Main Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Large Drop Zone (when queue is empty) */}
        {queue.length === 0 ? (
          <div className="max-w-3xl mx-auto h-[400px] mt-10">
            <motion.div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={handleBrowseFiles}
              className={`w-full h-full border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 relative group ${
                dragActive
                  ? 'border-violet-500 bg-violet-600/5 shadow-2xl shadow-violet-950/15 scale-[1.01]'
                  : 'border-neutral-800 bg-neutral-950/20 hover:border-violet-500/40 hover:bg-neutral-900/10'
              }`}
            >
              <UploadCloud
                className={`h-16 w-16 mb-4 transition-transform duration-300 group-hover:scale-110 ${
                  dragActive ? 'text-violet-400' : 'text-neutral-500 group-hover:text-violet-400/80'
                }`}
              />
              <h3 className="text-sm font-semibold text-neutral-200">Drag & Drop files here</h3>
              <p className="text-[11px] text-neutral-500 mt-1 max-w-[280px] text-center leading-normal">
                Supports Images, Video, Audio, and Documents (PDF, TXT, DOCX)
              </p>
              <div className="mt-4 px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-xs font-semibold text-neutral-300 group-hover:text-neutral-100 group-hover:bg-neutral-800/80 transition-colors">
                Browse Files
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-4">
            {/* Small Quick-Add Banner */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={handleBrowseFiles}
              className={`py-3.5 px-6 border border-dashed rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                dragActive
                  ? 'border-violet-500 bg-violet-600/5 text-violet-300'
                  : 'border-neutral-900 bg-neutral-950/10 hover:border-neutral-800 text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <span className="text-xs font-semibold">Drag more files here or click to browse</span>
              <UploadCloud className="h-4.5 w-4.5" />
            </div>

            {/* Queue List */}
            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {queue.map((item) => {
                  const formats = getTargetFormats(item.name);
                  const isConverting = item.status === 'converting';
                  const isCompleted = item.status === 'completed';
                  const isFailed = item.status === 'failed';

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -30 }}
                      className="glass-panel border-neutral-900 hover:border-neutral-800/60 rounded-xl p-4 flex flex-col space-y-3 relative group transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3.5 min-w-0">
                          <div className="p-2.5 bg-neutral-950/80 border border-neutral-900 text-neutral-400 rounded-lg">
                            <File className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-semibold text-neutral-200 truncate pr-4 max-w-xs md:max-w-md">
                              {item.name}
                            </h4>
                            <span className="text-[10px] text-neutral-500 font-semibold mt-0.5 block">
                              {formatSize(item.size)}
                            </span>
                          </div>
                        </div>

                        {/* Right side controls */}
                        <div className="flex items-center space-x-4">
                          {/* Selector or format summary */}
                          {!isConverting && !isCompleted && !isFailed ? (
                            <div className="flex items-center space-x-2">
                              <span className="text-[10px] text-neutral-500 font-semibold uppercase">Convert to</span>
                              <select
                                value={item.targetFormat}
                                onChange={(e) => updateTargetFormat(item.id, e.target.value)}
                                className="px-2.5 py-1 bg-neutral-950 border border-neutral-800 text-neutral-300 rounded text-[11px] font-bold outline-none cursor-pointer focus:border-violet-500"
                              >
                                {formats.map((f) => (
                                  <option key={f} value={f}>
                                    {f.toUpperCase()}
                                  </option>
                                ))}
                              </select>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2 text-[10px] font-bold">
                              <span className="text-neutral-500 uppercase">Target</span>
                              <span className="bg-neutral-950 px-2 py-0.5 rounded border border-neutral-900 text-neutral-300">
                                {item.targetFormat.toUpperCase()}
                              </span>
                            </div>
                          )}

                          {/* Status and Action Buttons */}
                          <div className="flex items-center space-x-2">
                            {isCompleted && (
                              <div className="flex items-center space-x-1 px-2.5 py-1 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 rounded-full text-[10px] shadow-sm shadow-emerald-950/20">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Done</span>
                              </div>
                            )}

                            {isFailed && (
                              <div
                                className="flex items-center space-x-1 px-2.5 py-1 bg-red-950/40 border border-red-500/20 text-red-400 rounded-full text-[10px] shadow-sm shadow-red-950/20 cursor-help"
                                title={item.error}
                              >
                                <AlertCircle className="h-3.5 w-3.5" />
                                <span>Failed</span>
                              </div>
                            )}

                            {isCompleted && item.outputPath && (
                              <button
                                onClick={() => window.api.openFolder(item.outputPath!)}
                                className="p-1.5 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-violet-400 hover:border-violet-500/30 rounded-lg transition-colors"
                                title="Open in folder"
                              >
                                <FolderOpen className="h-3.5 w-3.5" />
                              </button>
                            )}

                            <button
                              onClick={() => handleRemove(item)}
                              className="p-1.5 bg-neutral-900 border border-neutral-800 hover:bg-red-950/20 text-neutral-400 hover:text-red-400 hover:border-red-500/30 rounded-lg transition-colors"
                              title={isConverting ? 'Cancel' : 'Remove'}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar (when converting) */}
                      {isConverting && (
                        <div className="space-y-1.5">
                          <div className="w-full bg-neutral-950 h-1.5 rounded-full overflow-hidden border border-neutral-900">
                            <motion.div
                              className="bg-gradient-to-r from-violet-500 to-indigo-600 h-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${item.progress}%` }}
                              transition={{ duration: 0.1 }}
                            />
                          </div>
                          <div className="flex justify-between items-center text-[9px] font-bold text-neutral-500">
                            <span className="flex items-center space-x-1">
                              <RefreshCw className="h-2.5 w-2.5 animate-spin" />
                              <span>Processing...</span>
                            </span>
                            <span>{item.progress}%</span>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      {/* Persistent Footer Workspace controls */}
      {queue.length > 0 && (
        <div className="bg-neutral-950/80 border-t border-neutral-900/60 p-4 px-6 flex items-center justify-between">
          <div className="text-xs text-neutral-400">
            <span className="font-semibold text-neutral-200">{queue.length}</span> {queue.length === 1 ? 'file' : 'files'} in queue
          </div>

          <div className="flex space-x-3">
            {!isConvertingAny && (
              <button
                onClick={handleClearFinished}
                className="px-4 py-2 border border-neutral-800 hover:bg-neutral-900 hover:text-neutral-200 text-neutral-400 rounded-lg text-xs font-semibold tracking-wide transition-colors"
              >
                Clear Done
              </button>
            )}

            <button
              onClick={handleConvertAll}
              disabled={isConvertingAny || !hasPending}
              className={`px-5 py-2.5 rounded-lg text-xs font-bold tracking-wide flex items-center space-x-2 transition-all select-none ${
                isConvertingAny || !hasPending
                  ? 'bg-neutral-900 border border-neutral-800 text-neutral-500 cursor-not-allowed'
                  : 'btn-primary text-white cursor-pointer'
              }`}
            >
              <RefreshCw className={`h-4 w-4 ${isConvertingAny ? 'animate-spin' : ''}`} />
              <span>Convert All</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConvertTab;
