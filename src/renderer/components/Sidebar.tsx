import React from 'react';
import { Shuffle, History, Settings, ShieldCheck } from 'lucide-react';

interface SidebarProps {
  activeTab: 'convert' | 'history' | 'settings';
  setActiveTab: (tab: 'convert' | 'history' | 'settings') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'convert', label: 'Convert', icon: Shuffle },
    { id: 'history', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <aside className="w-56 bg-neutral-950/40 border-r border-neutral-900 flex flex-col justify-between p-4 select-none relative z-10">
      <div className="space-y-6">
        <div className="px-2 pt-2">
          <p className="text-[10px] uppercase font-bold tracking-widest text-neutral-500 font-display">
            Workspace
          </p>
        </div>

        <nav className="space-y-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-200 focus:outline-none ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/20 to-indigo-600/10 border border-violet-500/30 text-violet-300 shadow-lg shadow-violet-950/10'
                    : 'border border-transparent text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-violet-400' : 'text-neutral-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-4">
        {/* Connection status card */}
        <div className="bg-neutral-900/40 border border-neutral-800/60 rounded-xl p-3.5 flex items-center space-x-3">
          <div className="flex-shrink-0 relative">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold text-neutral-200 truncate flex items-center space-x-1">
              <span>Secure Engine</span>
              <ShieldCheck className="h-3 w-3 text-emerald-400" />
            </p>
            <p className="text-[10px] text-neutral-500 truncate">100% Offline</p>
          </div>
        </div>

        <div className="text-[10px] text-neutral-600 text-center font-display font-medium">
          ConvertAll Desktop v1.0.0
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
