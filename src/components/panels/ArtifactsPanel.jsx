import React from 'react';
import { Folder, FileText } from '../icons/Icons';
import { PanelHeader } from './PanelHeader';
import { ResizeHandle } from './ResizeHandle';

export function ArtifactsPanel({
  width,
  isPinned,
  onTogglePin,
  onClose,
  onResize,
  artifacts,
  onBrowse,
  onFilesSelect,
  folderRef,
  isClosing,
  onAnimationEnd,
}) {
  return (
    <div
      className={`flex h-full flex-shrink-0 ${isClosing ? 'panel-exit' : 'panel-enter'}`}
      onAnimationEnd={() => isClosing && onAnimationEnd()}
    >
      <ResizeHandle onResize={(x) => onResize('artifacts', window.innerWidth - x)} />
      <div className="flex flex-col bg-slate-900/98 h-full border-l border-slate-700/30 panel-width-smooth" style={{ width }}>
        <PanelHeader
          title="Artifacts"
          icon={Folder}
          color="from-orange-600/30 to-amber-600/20"
          isPinned={isPinned}
          onTogglePin={onTogglePin}
          onClose={onClose}
        />
        <div className="flex-1 overflow-y-auto p-3">
          <button
            onClick={onBrowse}
            className="w-full px-3 py-2.5 bg-orange-600/90 hover:bg-orange-500 rounded-lg text-xs font-semibold mb-3 flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.02]"
          >
            <Folder size={14} />
            Browse &amp; Upload Folder
          </button>
          <input
            ref={folderRef}
            type="file"
            multiple
            webkitdirectory=""
            directory=""
            className="hidden"
            onChange={onFilesSelect}
            aria-label="Select folder to upload"
          />

          {artifacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center fade-in">
              <Folder size={40} className="text-gray-600 mb-2" />
              <p className="text-gray-500 text-xs">No artifacts uploaded</p>
              <p className="text-gray-600 text-[10px] mt-1">Upload files for analysis</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-[10px] text-gray-400 mb-2">{artifacts.length} file(s) uploaded</p>
              {artifacts.map((artifact, i) => (
                <div
                  key={artifact.id}
                  className="bg-slate-800/60 border border-slate-700/40 rounded-lg p-2.5 flex items-center gap-2 fade-in"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <FileText size={14} className="text-orange-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white truncate">{artifact.name}</p>
                    <p className="text-[10px] text-gray-500">{(artifact.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
