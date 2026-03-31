import React from 'react';
import { Pin, PinOff, X } from '../icons/Icons';

export function PanelHeader({ title, icon: Icon, color, isPinned, onTogglePin, onClose }) {
  return (
    <div className={`bg-gradient-to-r ${color} border-b border-slate-700/50 p-3 flex-shrink-0`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={18} className="text-white/90" />
          <h2 className="text-sm font-semibold text-white">{title}</h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onTogglePin}
            className={`p-1.5 rounded-lg hover:bg-white/10 transition-all duration-200 ${
              isPinned ? 'text-yellow-400' : 'text-gray-400 hover:text-white'
            }`}
            title={isPinned ? 'Unpin panel' : 'Pin panel'}
            aria-label={isPinned ? 'Unpin panel' : 'Pin panel'}
          >
            {isPinned ? <Pin size={14} /> : <PinOff size={14} />}
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-all duration-200"
            aria-label="Close panel"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
