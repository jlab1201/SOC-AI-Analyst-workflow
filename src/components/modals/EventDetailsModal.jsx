import React from 'react';
import { X } from '../icons/Icons';
import { getSeverityColor } from '../../utils/formatters';

export function EventDetailsModal({ event, onClose }) {
  if (!event) return null;

  return (
    <div
      className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 z-50 fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Event details"
    >
      <div className="bg-slate-800 border border-slate-700 rounded-xl w-full max-h-[85vh] overflow-y-auto shadow-2xl">
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-b border-slate-700 p-3 sticky top-0">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-bold text-white mb-1">Event Details</h3>
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${getSeverityColor(event.severity)}`}>
                {event.severity.toUpperCase()}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-slate-700 rounded-lg transition-colors"
              aria-label="Close event details"
            >
              <X size={16} />
            </button>
          </div>
        </div>
        <div className="p-3 space-y-3">
          <div>
            <h4 className="text-[10px] font-semibold text-gray-400 mb-1">Log Entry</h4>
            <code className="block bg-slate-900 rounded-lg p-2 text-[10px] text-gray-300 font-mono border border-slate-700">
              {event.details.log}
            </code>
          </div>
          <div>
            <h4 className="text-[10px] font-semibold text-gray-400 mb-1">Analysis</h4>
            <p className="text-xs text-gray-300 bg-slate-900/50 rounded-lg p-2 border border-slate-700">
              {event.details.analysis}
            </p>
          </div>
          <div>
            <h4 className="text-[10px] font-semibold text-gray-400 mb-1">Indicators</h4>
            <div className="flex flex-wrap gap-1">
              {event.details.indicators?.map((ind, i) => (
                <span key={i} className="px-2 py-0.5 bg-purple-500/20 border border-purple-500/30 rounded text-[10px] text-purple-300">
                  {ind}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
