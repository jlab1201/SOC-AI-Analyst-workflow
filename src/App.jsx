import React, { useState, useRef } from 'react';
import { useChat } from './hooks/useChat';
import { useTimeline } from './hooks/useTimeline';
import { useArtifacts } from './hooks/useArtifacts';
import { usePanels } from './hooks/usePanels';
import { CONNECTION_STATUS } from './utils/constants';
import { validateWebhookUrl } from './utils/security';

// Layout components
import { Sidebar } from './components/layout/Sidebar';
import { MainHeader } from './components/layout/MainHeader';

// Panel components
import { TimelinePanel } from './components/panels/TimelinePanel';
import { ArtifactsPanel } from './components/panels/ArtifactsPanel';
import { NewsPanel } from './components/panels/NewsPanel';

// Chat components
import { ChatMessages } from './components/chat/ChatMessages';
import { ChatInput } from './components/chat/ChatInput';

// Modal components
import { SettingsModal } from './components/modals/SettingsModal';

export default function App() {
  const chat = useChat();
  const timeline = useTimeline();
  const artifacts = useArtifacts(chat.webhookUrl, chat.connectionStatus, chat.chatId);
  const panels = usePanels();
  const [showSettings, setShowSettings] = useState(false);
  const fileInputRef = useRef(null);

  const handleAddToTimeline = (log, messageId) => {
    timeline.addToTimeline(log, messageId);
    if (!panels.isPanelActive('timeline')) {
      panels.togglePanel('timeline');
    }
  };

  const generateReport = async () => {
    if (timeline.timeline.length === 0) return;

    const validation = validateWebhookUrl(chat.webhookUrl);
    if (!validation.valid || chat.connectionStatus !== CONNECTION_STATUS.CONNECTED) {
      chat.setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: 'system',
          content: 'Please connect to webhook first',
          timestamp: new Date(),
        },
      ]);
      return;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      const response = await fetch(chat.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-action': 'report',
        },
        body: JSON.stringify({
          action: 'report',
          chatId: chat.chatId,
          timeline: timeline.timeline,
          timestamp: new Date().toISOString(),
        }),
        signal: controller.signal,
        credentials: 'omit',
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = chat.parseResponse(await response.text());
        chat.setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            type: 'ai',
            content: chat.extractContent(data),
            isReport: true,
            timestamp: new Date(),
          },
        ]);
      } else {
        throw new Error(`Report failed with status: ${response.status}`);
      }
    } catch (error) {
      chat.setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: 'system',
          content: 'Failed to generate report. Please try again.',
          timestamp: new Date(),
        },
      ]);
    }
  };

  const sortedPanels = panels.activePanels;

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-100 font-sans overflow-hidden">
      <MainHeader connectionStatus={chat.connectionStatus} setShowSettings={setShowSettings} />

      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar
          togglePanel={panels.togglePanel}
          isPanelActive={panels.isPanelActive}
          sidebarPinned={panels.sidebarPinned}
          setSidebarPinned={panels.setSidebarPinned}
        />

        <div className="flex flex-col flex-1 bg-slate-900/30 min-w-0 chat-area-smooth">
          <ChatMessages
            messages={chat.messages}
            isLoading={chat.isLoading}
            chatEndRef={chat.chatEndRef}
            onAddToTimeline={handleAddToTimeline}
          />
          <ChatInput
            input={chat.input}
            setInput={chat.setInput}
            onSend={chat.sendMessage}
            onFileUpload={chat.uploadFile}
            fileInputRef={fileInputRef}
          />
        </div>

        {sortedPanels.map((panel) => {
          const commonProps = {
            key: panel.id,
            width: panel.width,
            isPinned: panel.pinned,
            isClosing: panel.isClosing,
            onAnimationEnd: () => panels.removePanel(panel.id),
            onTogglePin: () => panels.togglePinPanel(panel.id),
            onClose: () => panels.closePanel(panel.id),
            onResize: panels.setPanelWidth,
          };

          switch (panel.id) {
            case 'timeline':
              return (
                <TimelinePanel
                  {...commonProps}
                  timeline={timeline.timeline}
                  selectedEvent={timeline.selectedEvent}
                  setSelectedEvent={timeline.setSelectedEvent}
                  onGenerateReport={generateReport}
                />
              );
            case 'artifacts':
              return (
                <ArtifactsPanel
                  {...commonProps}
                  artifacts={artifacts.uploadedArtifacts}
                  onBrowse={artifacts.handleBrowseArtifactsFolder}
                  onFilesSelect={artifacts.handleArtifactFilesSelect}
                  folderRef={artifacts.artifactsFolderRef}
                />
              );
            case 'news':
              return <NewsPanel {...commonProps} />;
            default:
              return null;
          }
        })}
      </div>

      <SettingsModal
        show={showSettings}
        onClose={() => setShowSettings(false)}
        webhookUrl={chat.webhookUrl}
        setWebhookUrl={chat.setWebhookUrl}
        chatId={chat.chatId}
        onSave={chat.saveAndConnect}
      />
    </div>
  );
}
