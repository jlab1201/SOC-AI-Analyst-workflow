import React, { useState } from 'react';
import { X } from '../icons/Icons';
import { validateWebhookUrl } from '../../utils/security';

export function SettingsModal({ show, onClose, webhookUrl, setWebhookUrl, chatId, onSave }) {
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  if (!show) return null;

  const handleSave = async () => {
    setError('');

    // Validate URL before saving
    const validation = validateWebhookUrl(webhookUrl);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setIsSaving(true);
    try {
      await onSave(webhookUrl);
      onClose();
    } catch (err) {
      setError('Failed to connect. Please check the URL and try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
    >
      <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full max-w-md">
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-b border-slate-700 p-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-bold text-white mb-1">Settings</h3>
              <p className="text-xs text-gray-400">Configure webhook connection</p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors"
              aria-label="Close settings"
            >
              <X size={18} />
            </button>
          </div>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <label className="text-xs font-bold text-white mb-2 block" htmlFor="chatId">
              Chat ID
            </label>
            <code
              id="chatId"
              className="block bg-slate-900/50 rounded-lg p-2 text-xs text-blue-400 font-mono border border-slate-700"
            >
              {chatId}
            </code>
          </div>
          <div>
            <label className="text-xs font-bold text-white mb-2 block" htmlFor="webhookUrl">
              Webhook URL
            </label>
            <input
              id="webhookUrl"
              type="url"
              value={webhookUrl}
              onChange={(e) => {
                setWebhookUrl(e.target.value);
                setError('');
              }}
              placeholder="https://your-n8n-instance.com/webhook/..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-gray-200 focus:ring-2 focus:ring-blue-500/50 focus:outline-none transition-all"
              autoComplete="off"
              spellCheck="false"
            />
            {error && (
              <p className="text-xs text-red-400 mt-1" role="alert">
                {error}
              </p>
            )}
          </div>
          <div className="flex gap-2 pt-2">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-semibold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg font-semibold text-sm transition-all hover:scale-[1.02] disabled:opacity-50"
            >
              {isSaving ? 'Connecting...' : 'Save & Connect'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
