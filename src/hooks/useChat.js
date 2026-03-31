import { useState, useRef, useEffect } from 'react';
import {
  ATLAS_WELCOME,
  CONNECTION_STATUS,
  STORAGE_KEYS,
} from '../utils/constants';
import {
  validateWebhookUrl,
  generateSecureId,
  secureStorage,
  createRateLimiter,
  sanitizeFileName,
  validateFile,
} from '../utils/security';

// Rate limit: max 20 requests per minute
const rateLimiter = createRateLimiter(20, 60000);

/**
 * Hook for managing chat state, messages, and API communication.
 */
export function useChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [connectionStatus, setConnectionStatus] = useState(
    CONNECTION_STATUS.DISCONNECTED
  );
  const [chatId] = useState(() => generateSecureId('chat'));
  const chatEndRef = useRef(null);
  const autoConnectAttempted = useRef(false);

  useEffect(() => {
    const saved = secureStorage.get(STORAGE_KEYS.WEBHOOK_URL);
    if (saved) setWebhookUrl(saved);
    if (saved && !autoConnectAttempted.current) {
      autoConnectAttempted.current = true;
      autoConnect(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  /**
   * Create a safe fetch wrapper with timeout and error handling.
   */
  async function safeFetch(url, options = {}) {
    // Validate URL before each request
    const validation = validateWebhookUrl(url);
    if (!validation.valid) {
      throw new Error(`Invalid webhook URL: ${validation.error}`);
    }

    // Check rate limit
    if (!rateLimiter()) {
      throw new Error('Rate limit exceeded. Please wait before sending more requests.');
    }

    // Add timeout (30 seconds)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        credentials: 'omit', // Never send cookies to webhook
      });
      return response;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  const autoConnect = async (url) => {
    const validation = validateWebhookUrl(url);
    if (!validation.valid) {
      setConnectionStatus(CONNECTION_STATUS.ERROR);
      return;
    }

    setConnectionStatus(CONNECTION_STATUS.CONNECTING);
    try {
      const response = await safeFetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-action': 'sync',
        },
        body: JSON.stringify({
          action: 'sync',
          timestamp: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        setConnectionStatus(CONNECTION_STATUS.CONNECTED);
        setMessages([
          {
            id: Date.now(),
            type: 'ai',
            content: ATLAS_WELCOME,
            timestamp: new Date(),
          },
        ]);
      } else {
        setConnectionStatus(CONNECTION_STATUS.ERROR);
      }
    } catch {
      setConnectionStatus(CONNECTION_STATUS.ERROR);
    }
  };

  const saveAndConnect = async (url) => {
    const validation = validateWebhookUrl(url);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    secureStorage.set(STORAGE_KEYS.WEBHOOK_URL, url);
    setWebhookUrl(url);

    if (url) {
      setConnectionStatus(CONNECTION_STATUS.CONNECTING);
      try {
        const response = await safeFetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-action': 'sync',
          },
          body: JSON.stringify({
            action: 'sync',
            timestamp: new Date().toISOString(),
          }),
        });

        if (response.ok) {
          setConnectionStatus(CONNECTION_STATUS.CONNECTED);
          setMessages([
            {
              id: Date.now(),
              type: 'ai',
              content: ATLAS_WELCOME,
              timestamp: new Date(),
            },
          ]);
          return true;
        }
        setConnectionStatus(CONNECTION_STATUS.ERROR);
        return false;
      } catch (error) {
        setConnectionStatus(CONNECTION_STATUS.ERROR);
        throw error;
      }
    }
    return false;
  };

  const parseResponse = (responseText) => {
    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { output: responseText };
    }
    if (Array.isArray(data)) data = data[0] || {};
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
        if (Array.isArray(data)) data = data[0] || {};
      } catch {
        data = { output: data };
      }
    }
    return data;
  };

  const extractContent = (data) => {
    if (
      data.status &&
      ['error', 'failed', 'success'].includes(data.status)
    ) {
      let content = `**File Classification Result**\n\n`;
      content += `**Filename:** ${sanitizeFileName(data.filename || 'Unknown')}\n`;
      content += `**Extension:** ${data.extension || 'Unknown'}\n`;
      content += `**Status:** ${data.status}\n`;
      if (data.message) content += `**Message:** ${data.message}\n`;
      if (data.category) content += `**Category:** ${data.category}\n`;
      if (data.filecategory)
        content += `**File Category:** ${data.filecategory}\n`;
      return content;
    }

    const fields = ['output', 'content', 'message', 'response', 'text'];
    for (const field of fields) {
      if (typeof data[field] === 'string') return data[field];
    }

    if (typeof data === 'string') return data;

    // Fallback: find any long string field
    for (const key of Object.keys(data)) {
      if (typeof data[key] === 'string' && data[key].length > 50) {
        return data[key];
      }
    }

    return JSON.stringify(data, null, 2);
  };

  const sendMessage = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    if (!webhookUrl || connectionStatus !== CONNECTION_STATUS.CONNECTED) {
      // Use a notification instead of alert() to avoid blocking UI
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: 'system',
          content:
            'Please configure and connect to webhook first (click Settings icon)',
          timestamp: new Date(),
        },
      ]);
      return;
    }

    // Input length validation
    if (trimmedInput.length > 10000) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: 'system',
          content: 'Message exceeds maximum length (10,000 characters)',
          timestamp: new Date(),
        },
      ]);
      return;
    }

    const userMsg = {
      id: Date.now(),
      type: 'user',
      content: trimmedInput,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await safeFetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-action': 'chat',
        },
        body: JSON.stringify({
          action: 'chat',
          chatId,
          message: trimmedInput,
          timestamp: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        const data = parseResponse(await response.text());
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: 'ai',
            content: extractContent(data),
            logs: data.logs || data.logEntries || data.analysis || [],
            timestamp: new Date(),
          },
        ]);
      } else {
        throw new Error(`Request failed with status: ${response.status}`);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          type: 'ai',
          // Avoid exposing internal error details to UI
          content: `Error: ${error.name === 'AbortError' ? 'Request timed out' : 'Failed to communicate with the server. Please try again.'}`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const uploadFile = async (fileData) => {
    if (!webhookUrl || connectionStatus !== CONNECTION_STATUS.CONNECTED) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: 'system',
          content: 'Please configure and connect to webhook first',
          timestamp: new Date(),
        },
      ]);
      return;
    }

    // Validate file before upload
    const fileValidation = validateFile(fileData.content);
    if (!fileValidation.valid) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: 'system',
          content: fileValidation.error,
          timestamp: new Date(),
        },
      ]);
      return;
    }

    const safeName = sanitizeFileName(fileData.name);
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), type: 'user', content: `Uploaded: ${safeName}`, timestamp: new Date() },
    ]);
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', fileData.content);
      formData.append('filename', safeName);
      formData.append('chatId', chatId);
      formData.append('timestamp', new Date().toISOString());

      const response = await safeFetch(webhookUrl, {
        method: 'POST',
        headers: { 'x-action': 'upload-artifact' },
        body: formData,
      });

      if (response.ok) {
        const data = parseResponse(await response.text());
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            type: 'ai',
            content: extractContent(data),
            logs: data.logs || [],
            timestamp: new Date(),
          },
        ]);
      } else {
        throw new Error(`Upload failed with status: ${response.status}`);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          type: 'ai',
          content: 'Error: File upload failed. Please try again.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    messages,
    setMessages,
    input,
    setInput,
    isLoading,
    webhookUrl,
    setWebhookUrl,
    connectionStatus,
    chatId,
    chatEndRef,
    sendMessage,
    uploadFile,
    saveAndConnect,
    parseResponse,
    extractContent,
  };
}
