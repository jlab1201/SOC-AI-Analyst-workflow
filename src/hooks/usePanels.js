import { useState } from 'react';
import { PANEL_CONFIG } from '../utils/constants';

/**
 * Hook for managing panel visibility, pinning, and sizing.
 */
export function usePanels() {
  const [activePanels, setActivePanels] = useState([]);
  const [sidebarPinned, setSidebarPinned] = useState(true);

  const togglePanel = (panelId) => {
    setActivePanels((prev) => {
      const exists = prev.find((p) => p.id === panelId);
      if (exists) {
        return prev.map((p) =>
          p.id === panelId ? { ...p, isClosing: true } : p
        );
      }
      const newPanels = [
        ...prev,
        {
          id: panelId,
          pinned: false,
          width: PANEL_CONFIG.DEFAULT_WIDTH,
          isClosing: false,
        },
      ];
      return newPanels.sort(
        (a, b) =>
          PANEL_CONFIG.ORDER.indexOf(a.id) - PANEL_CONFIG.ORDER.indexOf(b.id)
      );
    });
  };

  const removePanel = (panelId) => {
    setActivePanels((prev) => prev.filter((p) => p.id !== panelId));
  };

  const togglePinPanel = (panelId) => {
    setActivePanels((prev) =>
      prev.map((p) =>
        p.id === panelId ? { ...p, pinned: !p.pinned } : p
      )
    );
  };

  const closePanel = (panelId) => {
    setActivePanels((prev) =>
      prev.map((p) =>
        p.id === panelId ? { ...p, isClosing: true } : p
      )
    );
  };

  const setPanelWidth = (panelId, width) => {
    setActivePanels((prev) =>
      prev.map((p) =>
        p.id === panelId
          ? {
              ...p,
              width: Math.max(
                PANEL_CONFIG.MIN_WIDTH,
                Math.min(PANEL_CONFIG.MAX_WIDTH, width)
              ),
            }
          : p
      )
    );
  };

  const isPanelActive = (panelId) =>
    activePanels.some((p) => p.id === panelId && !p.isClosing);

  const isPanelPinned = (panelId) =>
    activePanels.find((p) => p.id === panelId)?.pinned || false;

  const getPanelWidth = (panelId) =>
    activePanels.find((p) => p.id === panelId)?.width ||
    PANEL_CONFIG.DEFAULT_WIDTH;

  return {
    activePanels,
    togglePanel,
    togglePinPanel,
    closePanel,
    removePanel,
    isPanelActive,
    isPanelPinned,
    getPanelWidth,
    setPanelWidth,
    sidebarPinned,
    setSidebarPinned,
  };
}
