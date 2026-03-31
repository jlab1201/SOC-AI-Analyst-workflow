/**
 * Application constants - centralized configuration.
 * No credentials or secrets should ever be stored here.
 */

export const PANEL_CONFIG = {
  MIN_WIDTH: 300,
  MAX_WIDTH: 600,
  DEFAULT_WIDTH: 380,
  ORDER: ['timeline', 'artifacts', 'news'],
};

export const CONNECTION_STATUS = {
  CONNECTED: 'connected',
  CONNECTING: 'connecting',
  DISCONNECTED: 'disconnected',
  ERROR: 'error',
};

export const MESSAGE_TYPE = {
  USER: 'user',
  AI: 'ai',
  SYSTEM: 'system',
};

export const SEVERITY_LEVELS = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
};

export const SEVERITY_COLORS = {
  critical: 'bg-red-500',
  high: 'bg-orange-500',
  medium: 'bg-yellow-500',
  low: 'bg-blue-500',
  default: 'bg-gray-500',
};

export const STORAGE_KEYS = {
  WEBHOOK_URL: 'soc_webhook_url',
  ARTIFACTS_PATH: 'soc_artifacts_path',
};

export const ATLAS_WELCOME = `Hello, I am **Atlas** — your SOC Analyst AI Assistant.

I'm here to support your security operations with the following capabilities:

• **IOC Check** — Analyse indicators of compromise (IPs, hashes, domains)
• **General & Internal Knowledge** — Answer security questions using both open knowledge and your internal knowledge base
• **Kibana Query Generation** — Build Kibana ES|QL queries for your SIEM investigations
• **Log Analysis** — Execute Kibana query and analyze the result

Type "help" for a full command reference, or just start describing your incident. I'm ready when you are.`;
