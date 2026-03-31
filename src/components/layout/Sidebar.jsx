import React from 'react';
import { Clock, Folder, Newspaper, Pin, PinOff } from '../icons/Icons';

const menuItems = [
  { id: 'timeline', icon: Clock, label: 'Timeline', color: 'text-purple-400', bgColor: 'bg-purple-400' },
  { id: 'artifacts', icon: Folder, label: 'Artifacts', color: 'text-orange-400', bgColor: 'bg-orange-400' },
  { id: 'news', icon: Newspaper, label: 'News', color: 'text-green-400', bgColor: 'bg-green-400' },
];

export function Sidebar({ togglePanel, isPanelActive, sidebarPinned, setSidebarPinned }) {
  return (
    <>
      {!sidebarPinned && <div className="sidebar-hover-zone" />}
      <div
        className={`${
          sidebarPinned ? 'w-16 opacity-100' : 'sidebar-container'
        } h-full bg-slate-900/95 border-r border-slate-700/50 flex flex-col flex-shrink-0 z-30`}
      >
        <div className="flex flex-col items-center gap-2 pt-4">
          <button
            onClick={() => setSidebarPinned(!sidebarPinned)}
            className={`p-2.5 rounded-xl transition-all duration-200 mb-2 ${
              sidebarPinned
                ? 'bg-blue-500/20 text-blue-400'
                : 'hover:bg-slate-800 text-gray-500 hover:text-gray-300'
            }`}
            title={sidebarPinned ? 'Unpin sidebar' : 'Pin sidebar'}
          >
            {sidebarPinned ? <Pin size={18} /> : <PinOff size={18} />}
          </button>

          <div className="w-8 h-px bg-slate-700/50 mb-1" />

          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isPanelActive(item.id);
            return (
              <button
                key={item.id}
                onClick={() => togglePanel(item.id)}
                className={`p-3 rounded-xl transition-all duration-200 relative group ${
                  active ? 'bg-slate-700/80 scale-105' : 'hover:bg-slate-800 hover:scale-105'
                }`}
                title={item.label}
              >
                <Icon
                  size={22}
                  className={`transition-colors duration-200 ${
                    active ? item.color : 'text-gray-400 group-hover:text-gray-300'
                  }`}
                />
                {active && (
                  <div
                    className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full ${item.bgColor} transition-all duration-200`}
                  />
                )}
                <span className="absolute left-full ml-3 px-3 py-1.5 bg-slate-800 rounded-lg text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none shadow-lg border border-slate-700">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
