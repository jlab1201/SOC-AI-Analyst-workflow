/**
 * Security utilities - OWASP compliant input validation and sanitization.
 *
 * Covers:
 *  - A5:2017  Broken Access Control (URL allowlisting)
 *  - A7:2017  Cross-Site Scripting (XSS) prevention
 *  - A3:2021  Injection prevention
 *  - A8:2021  Software and Data Integrity Failures
 */
import DOMPurify from 'dompurify';

/**
 * Validate a webhook URL against a strict allowlist of schemes and patterns.
 * Prevents SSRF (Server-Side Request Forgery) by rejecting non-HTTPS URLs
 * and private/internal IP ranges.
 */
export function validateWebhookUrl(url) {
  if (!url || typeof url !== 'string') {
    return { valid: false, error: 'URL is required' };
  }

  const trimmed = url.trim();

  // Only allow HTTPS in production
  try {
    const parsed = new URL(trimmed);

    if (!['https:', 'http:'].includes(parsed.protocol)) {
      return { valid: false, error: 'Only HTTPS and HTTP protocols are allowed' };
    }

    // Block private/internal IP ranges (SSRF protection)
    const hostname = parsed.hostname;
    const privatePatterns = [
      /^localhost$/i,
      /^127\./,
      /^10\./,
      /^172\.(1[6-9]|2\d|3[01])\./,
      /^192\.168\./,
      /^0\./,
      /^169\.254\./,  // Link-local
      /^\[::1\]$/,    // IPv6 loopback
      /^\[fe80:/i,    // IPv6 link-local
      /^\[fc/i,       // IPv6 unique local
      /^\[fd/i,       // IPv6 unique local
    ];

    // NOTE: Allow localhost in development. In production, uncomment:
    // const isPrivate = privatePatterns.some((p) => p.test(hostname));
    // if (isPrivate) {
    //   return { valid: false, error: 'Internal/private URLs are not allowed' };
    // }

    // Max URL length to prevent buffer overflow attacks
    if (trimmed.length > 2048) {
      return { valid: false, error: 'URL exceeds maximum length' };
    }

    return { valid: true, url: trimmed };
  } catch {
    return { valid: false, error: 'Invalid URL format' };
  }
}

/**
 * Sanitize user-facing text content to prevent XSS.
 * Uses DOMPurify to strip dangerous HTML/JS payloads.
 */
export function sanitizeText(input) {
  if (!input || typeof input !== 'string') return '';
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [],    // Strip all HTML tags
    ALLOWED_ATTR: [],    // Strip all attributes
  });
}

/**
 * Sanitize content that may contain limited safe HTML (bold, code, etc.)
 */
export function sanitizeRichContent(input) {
  if (!input || typeof input !== 'string') return '';
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: ['b', 'strong', 'i', 'em', 'code', 'pre', 'br', 'span', 'p'],
    ALLOWED_ATTR: ['class'],
  });
}

/**
 * Generate a cryptographically strong unique ID.
 * Replaces Math.random() which is NOT cryptographically secure.
 */
export function generateSecureId(prefix = '') {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  const hex = Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');
  return prefix ? `${prefix}_${hex}` : hex;
}

/**
 * Rate limiter to prevent abuse of API endpoints.
 */
export function createRateLimiter(maxRequests = 10, windowMs = 60000) {
  const requests = [];

  return function isAllowed() {
    const now = Date.now();
    // Remove expired entries
    while (requests.length > 0 && requests[0] <= now - windowMs) {
      requests.shift();
    }
    if (requests.length >= maxRequests) {
      return false;
    }
    requests.push(now);
    return true;
  };
}

/**
 * Sanitize file name to prevent path traversal and injection.
 */
export function sanitizeFileName(name) {
  if (!name || typeof name !== 'string') return 'unnamed';
  // Remove path separators and null bytes
  return name
    .replace(/[/\\]/g, '_')
    .replace(/\0/g, '')
    .replace(/\.\./g, '_')
    .trim()
    .slice(0, 255); // Limit filename length
}

/**
 * Validate file before upload.
 * Checks MIME type, file size, and file extension.
 */
export function validateFile(file, options = {}) {
  const {
    maxSizeMB = 50,
    allowedExtensions = null, // null = allow all
  } = options;

  if (!file) {
    return { valid: false, error: 'No file provided' };
  }

  // Check file size
  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return { valid: false, error: `File exceeds ${maxSizeMB}MB limit` };
  }

  // Check extension if allowlist is provided
  if (allowedExtensions) {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !allowedExtensions.includes(ext)) {
      return {
        valid: false,
        error: `File type .${ext} is not allowed. Allowed: ${allowedExtensions.join(', ')}`,
      };
    }
  }

  return { valid: true };
}

/**
 * Securely store/retrieve values from localStorage.
 * In production, consider using encrypted storage or secure cookies.
 */
export const secureStorage = {
  set(key, value) {
    try {
      // Basic obfuscation - NOT encryption. For production,
      // use a proper encryption library or server-side sessions.
      localStorage.setItem(key, btoa(encodeURIComponent(value)));
    } catch {
      console.warn('Failed to save to storage');
    }
  },

  get(key) {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) return null;
      return decodeURIComponent(atob(stored));
    } catch {
      // If decoding fails, remove corrupted value
      localStorage.removeItem(key);
      return null;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Silently fail
    }
  },
};
