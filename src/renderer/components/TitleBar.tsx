import React from 'react';
import { Minus, Square, X, RefreshCw } from 'lucide-react';

const TitleBar: React.FC = () => {
  const handleMinimize = () => {
    window.api.minimize();
  };

  const handleMaximize = () => {
    window.api.maximize();
  };

  const handleClose = () => {
    window.api.close();
  };

  return (
    <div className="h-10 bg-neutral-950/80 border-b border-neutral-900 flex items-center justify-between px-4 select-none titlebar-drag w-full z-50 relative">
      <div className="flex items-center space-x-2">
        <div className="h-5 w-5 rounded bg-violet-600 flex items-center justify-center text-white">
          <RefreshCw className="h-3 w-3 animate-spin-slow" />
        </div>
        <span className="text-xs font-display font-bold tracking-wide bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
          ConvertAll Desktop
        </span>
      </div>

      <div className="flex items-center h-full titlebar-nodrag">
        <button
          onClick={handleMinimize}
          className="h-full px-3 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors duration-150 flex items-center justify-center focus:outline-none"
          title="Minimize"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={handleMaximize}
          className="h-full px-3 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors duration-150 flex items-center justify-center focus:outline-none"
          title="Maximize"
        >
          <Square className="h-3 w-3" />
        </button>
        <button
          onClick={handleClose}
          className="h-full px-3 text-neutral-400 hover:bg-red-600 hover:text-white transition-colors duration-150 flex items-center justify-center focus:outline-none"
          title="Close"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default TitleBar;
