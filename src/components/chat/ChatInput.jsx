import React from 'react';
import { Paperclip, Send } from '../icons/Icons';

export function ChatInput({ input, setInput, onSend, onFileUpload, fileInputRef }) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const handleFileChange = (e) => {
    Array.from(e.target.files).forEach((file) =>
      onFileUpload({ content: file, name: file.name })
    );
    // Reset to allow re-uploading the same file
    e.target.value = '';
  };

  return (
    <div className="p-4 bg-slate-900/80 border-t border-slate-700/50 flex-shrink-0">
      <div className="flex gap-2">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 transition-all duration-200 hover:scale-105"
          aria-label="Attach file"
        >
          <Paperclip size={20} />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe the incident..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-gray-200 focus:ring-2 focus:ring-blue-500/50 focus:outline-none placeholder-gray-500 transition-all"
          maxLength={10000}
          aria-label="Chat message input"
          autoComplete="off"
        />
        <button
          onClick={onSend}
          className="px-6 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-semibold flex items-center gap-2 transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20"
          aria-label="Send message"
        >
          <Send size={20} />
          <span>Send</span>
        </button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileChange}
        aria-label="Upload files"
      />
    </div>
  );
}
