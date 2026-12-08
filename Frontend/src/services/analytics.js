/**
 * PostHog Product Analytics & Feature Flag Service — SILAFAS Kampus
 * Mengikuti prinsip tata kelola privasi (Non-PII) dari modul Praktikum PostHog & 7-AI Workflow:
 * - Tidak mengirim email, nama lengkap, password, token, ID asli, isi deskripsi bebas, atau file foto.
 * - Menggunakan konvensi penamaan event `object_action` (snake_case).
 * - Mendukung konfigurasi via environment (`VITE_POSTHOG_KEY`, `VITE_POSTHOG_HOST`) dengan
 *   pengiriman langsung ke PostHog Capture API + SDK snippet serta audit buffer lokal
 *   (`window.__SILAFAS_ANALYTICS_LOG__`) untuk verifikasi saat demo/praktikum.
 */

const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY || '';
const POSTHOG_HOST = (import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com').replace(/\/$/, '');

const DEFAULT_FEATURE_FLAGS = {
  'quick-report-templates': true,
};

const PiiForbiddenKeys = new Set([
  'email',
  'name',
  'password',
  'token',
  'user_id',
  'report_id',
  'description',
  'ruangan',
  'photo',
  'photo_url',
]);

const DISTINCT_ID_STORAGE_KEY = 'silafas_ph_distinct_id';

function getAnonymousDistinctId() {
  if (typeof window === 'undefined') return 'silafas-server';
  let id = window.localStorage?.getItem(DISTINCT_ID_STORAGE_KEY);
  if (!id) {
    id = 'anon-' + Math.random().toString(36).substring(2, 10) + '-' + Date.now().toString(36);
    window.localStorage?.setItem(DISTINCT_ID_STORAGE_KEY, id);
  }
  return id;
}

function sanitizeProperties(props = {}) {
  const safe = {};
  Object.entries(props).forEach(([key, value]) => {
    if (!PiiForbiddenKeys.has(key) && value !== undefined) {
      safe[key] = value;
    }
  });
  return safe;
}

function getAuditLog() {
  if (typeof window === 'undefined') return [];
  if (!Array.isArray(window.__SILAFAS_ANALYTICS_LOG__)) {
    window.__SILAFAS_ANALYTICS_LOG__ = [];
  }
  return window.__SILAFAS_ANALYTICS_LOG__;
}

function sendCaptureHttp(eventName, properties = {}) {
  if (typeof window === 'undefined' || !POSTHOG_KEY) return;

  const payload = {
    api_key: POSTHOG_KEY,
    event: eventName,
    distinct_id: getAnonymousDistinctId(),
    properties: {
      $lib: 'silafas-web-analytics',
      $current_url: window.location?.pathname || '/',
      ...properties,
    },
    timestamp: new Date().toISOString(),
  };

  fetch(`${POSTHOG_HOST}/capture/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {});
}

export const analytics = {
  init() {
    getAnonymousDistinctId();
  },

  /**
   * Identifikasi sesi pengguna tanpa mengirim PII (hanya role & distinct_id anonim).
   */
  identifyRole(role) {
    if (!role) return;
    const safeProps = { role };
    getAuditLog().push({
      type: 'identify',
      timestamp: new Date().toISOString(),
      properties: safeProps,
    });
  },

  reset() {
    getAuditLog().push({
      type: 'reset',
      timestamp: new Date().toISOString(),
    });
    if (typeof window !== 'undefined') {
      window.localStorage?.removeItem(DISTINCT_ID_STORAGE_KEY);
    }
  },

  /**
   * Mencatat custom event sesuai konvensi `object_action` tanpa PII.
   */
  capture(eventName, properties = {}) {
    const cleanProps = sanitizeProperties(properties);
    const entry = {
      type: 'capture',
      event: eventName,
      properties: cleanProps,
      timestamp: new Date().toISOString(),
    };
    getAuditLog().push(entry);

    if (typeof window !== 'undefined' && window.posthog?.capture) {
      window.posthog.capture(eventName, cleanProps);
    } else {
      sendCaptureHttp(eventName, cleanProps);
    }
    return entry;
  },

  /**
   * Mengevaluasi Feature Flag PostHog dengan fallback default lokal.
   */
  isFeatureEnabled(flagKey, defaultValue = DEFAULT_FEATURE_FLAGS[flagKey] ?? false) {
    if (typeof window !== 'undefined') {
      const localOverride = window.localStorage?.getItem(`silafas_ff_${flagKey}`);
      if (localOverride === 'true') return true;
      if (localOverride === 'false') return false;

      if (typeof window.posthog?.isFeatureEnabled === 'function') {
        const flagVal = window.posthog.isFeatureEnabled(flagKey);
        if (typeof flagVal === 'boolean') {
          return flagVal;
        }
      }
    }
    return defaultValue;
  },
};
