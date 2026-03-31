import { useState } from 'react';
import { sanitizeText } from '../utils/security';

/**
 * Hook for managing the incident timeline.
 */
export function useTimeline() {
  const [timeline, setTimeline] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const addToTimeline = (log, messageId) => {
    const timelineEvent = {
      id: `${messageId}-${log.id}`,
      time: new Date(),
      title: sanitizeText(
        log.line.split(']')[1]?.trim().substring(0, 50) || 'Event'
      ),
      summary: sanitizeText(log.analysis.substring(0, 100) + '...'),
      details: {
        log: sanitizeText(log.line),
        analysis: sanitizeText(log.analysis),
        severity: log.severity,
        indicators: log.indicators?.map(sanitizeText),
      },
      severity: log.severity,
    };
    setTimeline((prev) => [...prev, timelineEvent]);
    return timelineEvent;
  };

  return {
    timeline,
    setTimeline,
    selectedEvent,
    setSelectedEvent,
    addToTimeline,
  };
}
