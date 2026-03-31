import React from 'react';
import { Clock, FileText } from '../icons/Icons';
import { getSeverityColor } from '../../utils/formatters';
import { PanelHeader } from './PanelHeader';
import { ResizeHandle } from './ResizeHandle';
import { EventDetailsModal } from '../modals/EventDetailsModal';

export function TimelinePanel({
  width,
  isPinned,
  onTogglePin,
  onClose,
  onResize,
  timeline,
  selectedEvent,
  setSelectedEvent,
  onGenerateReport,
  isClosing,
  onAnimationEnd,
}) {
  return (
    <div
      className={`flex h-full flex-shrink-0 ${isClosing ? 'panel-exit' : 'panel-enter'}`}
      onAnimationEnd={() => isClosing && onAnimationEnd()}
    >
      <ResizeHandle onResize={(x) => onResize('timeline', window.innerWidth - x)} />
      <div className="flex flex-col bg-slate-900/98 h-full relative border-l border-slate-700/30 panel-width-smooth" style={{ width }}>
        <PanelHeader
          title="Timeline"
          icon={Clock}
          color="from-purple-600/30 to-pink-600/20"
          isPinned={isPinned}
          onTogglePin={onTogglePin}
          onClose={onClose}
        />
        <div className="p-3 border-b border-slate-700/30 flex-shrink-0">
          <button
            onClick={onGenerateReport}
            disabled={timeline.length === 0}
            className="w-full px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-semibold text-xs flex items-center justify-center gap-2 disabled:opacity-50 transition-all duration-200 hover:scale-[1.02] disabled:hover:scale-100"
          >
            <FileText size={14} />
            Generate Report
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          {timeline.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center fade-in">
              <Clock size={40} className="text-gray-600 mb-2" />
              <p className="text-gray-500 text-xs">No events in timeline</p>
              <p className="text-gray-600 text-[10px] mt-1">Click + on log entries to add</p>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-purple-500 to-pink-500 rounded-full" />
              <div className="space-y-3">
                {timeline.map((event, i) => (
                  <div key={event.id} className="relative pl-8 fade-in" style={{ animationDelay: `${i * 50}ms` }}>
                    <div
                      className={`absolute left-1.5 w-3 h-3 rounded-full border-2 border-slate-900 ${getSeverityColor(event.severity)} cursor-pointer transition-transform duration-200 hover:scale-125`}
                      onClick={() => setSelectedEvent(event)}
                      role="button"
                      aria-label={`View details for ${event.title}`}
                    />
                    <div
                      className="bg-slate-800/60 border border-slate-700/40 rounded-lg p-2.5 cursor-pointer hover:border-purple-500/40 transition-all duration-200"
                      onClick={() => setSelectedEvent(event)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && setSelectedEvent(event)}
                    >
                      <div className="flex justify-between mb-1">
                        <h3 className="font-medium text-white text-xs">{event.title}</h3>
                        <span className="text-[10px] text-gray-500">{event.time.toLocaleTimeString()}</span>
                      </div>
                      <p className="text-[10px] text-gray-400 leading-relaxed">{event.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        {selectedEvent && <EventDetailsModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
      </div>
    </div>
  );
}
