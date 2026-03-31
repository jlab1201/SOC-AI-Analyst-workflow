import React from 'react';
import { Bot, Shield, Plus, Loader2 } from '../icons/Icons';
import { renderFormattedContent, getSeverityColor } from '../../utils/formatters';

export function ChatMessages({ messages, isLoading, chatEndRef, onAddToTimeline }) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4" role="log" aria-live="polite">
      {messages.map((message) => (
        <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
          <div
            className={`max-w-[85%] rounded-xl p-4 border transition-all duration-200 ${
              message.type === 'user'
                ? 'bg-blue-600/30 border-blue-500/50'
                : 'bg-slate-800/50 border-slate-700/50'
            }`}
          >
            {message.type === 'ai' && (
              <div className="flex items-center gap-2 mb-2">
                <Bot size={16} className="text-blue-400" />
                <span className="text-xs font-semibold text-blue-400">AI ANALYST</span>
              </div>
            )}
            {message.type === 'system' && (
              <div className="flex items-center gap-2 mb-2">
                <Shield size={16} className="text-green-400" />
                <span className="text-xs font-semibold text-green-400">SYSTEM</span>
              </div>
            )}
            <div className="text-sm text-gray-200 mb-2">
              {renderFormattedContent(message.content)}
            </div>

            {message.logs?.length > 0 && (
              <div className="space-y-3 mt-4">
                {message.logs.map((log) => (
                  <div key={log.id} className="bg-slate-900/80 rounded-lg p-3 border border-slate-700/50">
                    <div className="flex justify-between gap-2 mb-2">
                      <code className="text-xs text-gray-300 font-mono flex-1">{log.line}</code>
                      <button
                        onClick={() => onAddToTimeline(log, message.id)}
                        className="p-1 hover:bg-blue-500/20 rounded transition-colors"
                        title="Add to timeline"
                        aria-label="Add log entry to timeline"
                      >
                        <Plus size={16} className="text-blue-400" />
                      </button>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-700/50">
                      <div className="flex flex-wrap gap-2 mb-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getSeverityColor(log.severity)}`}>
                          {log.severity.toUpperCase()}
                        </span>
                        {log.indicators?.map((ind, i) => (
                          <span key={i} className="px-2 py-0.5 bg-purple-500/20 rounded text-xs text-purple-300">
                            {ind}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-gray-400">{log.analysis}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <span className="text-xs text-gray-500 mt-2 block">
              {message.timestamp.toLocaleTimeString()}
            </span>
          </div>
        </div>
      ))}

      {isLoading && (
        <div className="flex justify-start">
          <div className="max-w-[85%] rounded-xl p-4 border bg-slate-800/50 border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <Bot size={16} className="text-blue-400" />
              <span className="text-xs font-semibold text-blue-400">AI ANALYST</span>
            </div>
            <div className="flex items-center gap-3">
              <Loader2 size={20} className="text-blue-400 animate-spin" />
              <span className="text-sm text-gray-300">
                Analyzing<span className="loading-dots" />
              </span>
            </div>
          </div>
        </div>
      )}

      <div ref={chatEndRef} />
    </div>
  );
}
