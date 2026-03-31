import React from 'react';
import { Shield, Settings } from '../icons/Icons';
import { CONNECTION_STATUS } from '../../utils/constants';

export function MainHeader({ connectionStatus, setShowSettings }) {
  const statusText =
    connectionStatus === CONNECTION_STATUS.CONNECTED
      ? 'Connected'
      : connectionStatus === CONNECTION_STATUS.CONNECTING
        ? 'Connecting...'
        : 'Disconnected';

  const statusDotClass =
    connectionStatus === CONNECTION_STATUS.CONNECTED
      ? 'bg-green-500'
      : connectionStatus === CONNECTION_STATUS.CONNECTING
        ? 'bg-yellow-500 animate-pulse'
        : 'bg-gray-500';

  return (
    <div className="bg-gradient-to-r from-blue-600/20 via-purple-600/10 to-blue-600/20 border-b border-slate-700/50 p-4 flex-shrink-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-xl">
            <Shield size={26} className="text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">SOC Analyst AI</h1>
            <p className="text-xs text-gray-400">Intelligent Log Analysis</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/50 rounded-lg border border-slate-700/50">
            <div className={`w-2 h-2 rounded-full transition-colors ${statusDotClass}`} />
            <span className="text-xs text-gray-400">{statusText}</span>
          </div>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 hover:bg-slate-700/50 rounded-lg transition-all duration-200 hover:scale-105"
            aria-label="Open settings"
          >
            <Settings size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
