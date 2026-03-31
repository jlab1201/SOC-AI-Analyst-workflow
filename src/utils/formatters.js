/**
 * Content formatting utilities for the SOC Analyst UI.
 * All text processing goes through sanitization before rendering.
 */
import React from 'react';
import { sanitizeText } from './security';
import { SEVERITY_COLORS } from './constants';

/**
 * Get Tailwind CSS class for a given severity level.
 */
export function getSeverityColor(severity) {
  return SEVERITY_COLORS[severity] || SEVERITY_COLORS.default;
}

/**
 * Format raw response content into clean display text.
 */
export function formatContent(content) {
  if (!content) return '';
  let formatted = String(content);

  try {
    const parsed = JSON.parse(formatted);
    if (parsed && typeof parsed === 'object' && parsed.output) {
      formatted = parsed.output;
    }
  } catch {
    // Not JSON, use as-is
  }

  formatted = formatted
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\')
    .replace(/\n- /g, '\n• ')
    .replace(/\n{3,}/g, '\n\n');

  return formatted.trim();
}

/**
 * Render formatted content as React elements with safe markdown-like parsing.
 * Handles code blocks, bold text, and inline code.
 * All text segments are sanitized before rendering.
 */
export function renderFormattedContent(content) {
  if (!content) return null;

  let text = String(content);
  try {
    const parsed = JSON.parse(text);
    if (parsed && typeof parsed === 'object' && parsed.output) {
      text = parsed.output;
    }
  } catch {
    // Not JSON
  }

  text = text
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');

  // Split by code blocks (triple backticks)
  const parts = [];
  const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.substring(lastIndex, match.index) });
    }
    parts.push({ type: 'code', language: match[1] || 'text', content: match[2] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.substring(lastIndex) });
  }

  if (parts.length === 0) {
    parts.push({ type: 'text', content: text });
  }

  return parts.map((part, idx) => {
    if (part.type === 'code') {
      return React.createElement(
        'div',
        {
          key: idx,
          className:
            'my-3 bg-slate-950/80 border border-slate-700/50 rounded-lg p-3 overflow-x-auto',
        },
        React.createElement(
          'code',
          { className: 'text-xs font-mono text-green-300 whitespace-pre' },
          sanitizeText(part.content)
        )
      );
    }

    // Process text for inline formatting
    const processedText = part.content
      .split(/(\*\*.*?\*\*|`.*?`)/g)
      .map((segment, segIdx) => {
        if (segment.startsWith('**') && segment.endsWith('**')) {
          return React.createElement(
            'strong',
            { key: `${idx}-${segIdx}`, className: 'font-bold text-white' },
            sanitizeText(segment.slice(2, -2))
          );
        }
        if (segment.startsWith('`') && segment.endsWith('`')) {
          return React.createElement(
            'code',
            {
              key: `${idx}-${segIdx}`,
              className: 'bg-slate-800 text-cyan-300 px-1.5 py-0.5 rounded text-xs font-mono',
            },
            sanitizeText(segment.slice(1, -1))
          );
        }
        return sanitizeText(segment);
      });

    return React.createElement(
      'span',
      { key: idx, className: 'whitespace-pre-wrap' },
      ...processedText
    );
  });
}
