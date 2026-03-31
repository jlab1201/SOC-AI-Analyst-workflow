import React, { useState } from 'react';
import { Newspaper } from '../icons/Icons';
import { getSeverityColor } from '../../utils/formatters';
import { PanelHeader } from './PanelHeader';
import { ResizeHandle } from './ResizeHandle';

const MOCK_NEWS = [
  { id: 1, title: 'Critical CVE-2024-XXXXX Discovered', time: '2 hours ago', severity: 'critical' },
  { id: 2, title: 'New Ransomware Campaign Targeting Healthcare', time: '5 hours ago', severity: 'high' },
  { id: 3, title: 'Microsoft Releases Emergency Patch', time: '1 day ago', severity: 'medium' },
  { id: 4, title: 'Threat Actor APT29 New TTPs Identified', time: '2 days ago', severity: 'high' },
];

export function NewsPanel({ width, isPinned, onTogglePin, onClose, onResize, isClosing, onAnimationEnd }) {
  const [news] = useState(MOCK_NEWS);

  return (
    <div
      className={`flex h-full flex-shrink-0 ${isClosing ? 'panel-exit' : 'panel-enter'}`}
      onAnimationEnd={() => isClosing && onAnimationEnd()}
    >
      <ResizeHandle onResize={(x) => onResize('news', window.innerWidth - x)} />
      <div className="flex flex-col bg-slate-900/98 h-full border-l border-slate-700/30 panel-width-smooth" style={{ width }}>
        <PanelHeader
          title="Security News"
          icon={Newspaper}
          color="from-green-600/30 to-emerald-600/20"
          isPinned={isPinned}
          onTogglePin={onTogglePin}
          onClose={onClose}
        />
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {news.map((item, i) => (
            <div
              key={item.id}
              className="bg-slate-800/60 border border-slate-700/40 rounded-lg p-3 hover:border-green-500/40 cursor-pointer transition-all duration-200 hover:bg-slate-800/80 fade-in"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-xs font-medium text-white leading-tight">{item.title}</h3>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold flex-shrink-0 ${getSeverityColor(item.severity)}`}>
                  {item.severity.toUpperCase()}
                </span>
              </div>
              <p className="text-[10px] text-gray-500 mt-1">{item.time}</p>
            </div>
          ))}
          <div className="text-center py-4">
            <p className="text-[10px] text-gray-500">Connect to threat feed for live updates</p>
          </div>
        </div>
      </div>
    </div>
  );
}
