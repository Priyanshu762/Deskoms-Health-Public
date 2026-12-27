import { TEMPLATE_IDS } from '../shared/config.js';
import type { PublicPharmacySiteData } from '../shared/types.js';

export interface PublicFetchOptions {
  apiBase: string;
  hostname: string;
  fetchFn?: typeof fetch;
  signal?: AbortSignal;
}

export interface PublicInquiryPayload {
  visitorName: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
}

interface Resolution {
  host: string;
  slug: string;
  siteKey: string;
  templateId: string;
  publicUrl: string;
}
export type LiveSite = PublicPharmacySiteData & {
  resolution: Resolution;
  website: Resolution & PublicPharmacySiteData['website'];
};

function isLoopbackHost(hostname: string): boolean {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('.localhost')
  );
}

/**
 * Enable loopback/port handling during Vite dev OR when previewing a build on localhost.
 * Production domains always remain strictly HTTPS-only with no port overrides.
 */
function isLocalRuntime(): boolean {
  if (import.meta.env.DEV) return true;
  return (
    typeof window !== 'undefined' &&
    Boolean(window.location?.hostname) &&
    isLoopbackHost(window.location.hostname.toLowerCase())
  );
}

function warnLocal(message: string, detail?: Record<string, unknown>): void {
  if (isLocalRuntime() && typeof console !== 'undefined') {
    console.warn(`[public-site] ${message}`, detail ?? '');
  }
}

function normalize(value: string) {
  const allowLocal = isLocalRuntime();
  const raw = value.trim().toLowerCase();
  const colonIdx = raw.indexOf(':');
  let hostPart = raw;
  let portPart = '';
  if (colonIdx !== -1) {
    if (!allowLocal) return '';
    hostPart = raw.slice(0, colonIdx);
    portPart = raw.slice(colonIdx + 1);
    if (!/^[1-9]\d{0,4}$/.test(portPart) || Number(portPart) > 65535) return '';
  }
  const host = hostPart.replace(/\.$/, '');
  const isLocalLoopback = allowLocal && isLoopbackHost(host);
  if (
    !host ||
    host.length > 253 ||
    (!isLocalLoopback &&
      host
        .split('.')
        .some((l) => l.startsWith('xn--') || !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(l)))
  ) {
    return '';
  }
  const effectivePort = portPart && portPart !== '443' && portPart !== '80' ? portPart : '';
  return effectivePort ? `${host}:${effectivePort}` : host;
}

function matches(binding: Resolution | undefined, expected: Resolution) {
  return (
    binding?.host === expected.host &&
    binding?.siteKey === expected.siteKey &&
    binding?.slug === expected.slug &&
    binding?.templateId === expected.templateId &&
    binding?.publicUrl === expected.publicUrl
  );
}

export function validSite(data: LiveSite | undefined, hostname: string): data is LiveSite {
  const host = normalize(hostname);
  const binding = data?.resolution;
  if (!data?.pharmacy || !data.website || !binding) {
    warnLocal('Rejected payload: missing pharmacy, website, or resolution binding');
    return false;
  }
  if (!host || binding.host !== host) {
    warnLocal('Rejected payload: host mismatch', { expectedHost: host, receivedHost: binding.host });
    return false;
  }
  if (
    !/^[A-Za-z0-9_-]{43}$/.test(binding.siteKey) ||
    !binding.slug ||
    data.pharmacy.id !== binding.siteKey ||
    data.pharmacy.slug !== binding.slug
  ) {
    warnLocal('Rejected payload: siteKey or slug binding mismatch', {
      bindingSlug: binding.slug,
      pharmacySlug: data.pharmacy.slug,
    });
    return false;
  }
  if (data.website.status !== 'PUBLISHED') {
    warnLocal('Rejected payload: website status is not PUBLISHED', { status: data.website.status });
    return false;
  }
  if (!TEMPLATE_IDS.includes(data.website.templateId) || !matches(data.website, binding)) {
    warnLocal('Rejected payload: template or resolution mirror mismatch', {
      templateId: data.website.templateId,
      binding,
    });
    return false;
  }
  try {
    const url = new URL(binding.publicUrl);
    const localHttp =
      isLocalRuntime() &&
      url.protocol === 'http:' &&
      (isLoopbackHost(url.hostname.toLowerCase()) || Boolean(url.port));
    const ok =
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      url.origin === binding.publicUrl &&
      !!normalize(url.hostname) &&
      (url.protocol === 'https:' || localHttp);
    if (!ok) {
      warnLocal('Rejected payload: invalid publicUrl binding', {
        publicUrl: binding.publicUrl,
        computedOrigin: url.origin,
      });
    }
    return ok;
  } catch {
    warnLocal('Rejected payload: malformed publicUrl', { publicUrl: binding.publicUrl });
    return false;
  }
}

async function request(
  options: PublicFetchOptions,
  path: string,
  body?: PublicInquiryPayload,
  key?: string,
) {
  const headers: Record<string, string> = {};
  if (key) headers['x-public-site-key'] = key;
  if (body) headers['Content-Type'] = 'application/json';
  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) {
      controller.abort();
    } else {
      options.signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await (options.fetchFn ?? fetch)(
      options.apiBase.replace(/\/$/, '') + '/public/' + path,
      {
        method: body ? 'POST' : 'GET',
        headers,
        signal: controller.signal,
        cache: 'no-store',
        credentials: 'omit',
        redirect: 'error',
        body: body && JSON.stringify(body),
      },
    );
    if (!res.ok) {
      warnLocal(`API /public/${path} returned HTTP ${res.status}`, { host: options.hostname });
      return null;
    }
    const json = await res.json();
    return json.success === true ? json.data : null;
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function fetchPublicSite(options: PublicFetchOptions): Promise<LiveSite | null> {
  try {
    const site = await request(options, 'site');
    if (!site) return null;
    return validSite(site, options.hostname) ? site : null;
  } catch (err) {
    if ((err as { name?: string })?.name !== 'AbortError') {
      warnLocal('Failed to fetch public site', {
        apiBase: options.apiBase,
        host: options.hostname,
        error: err instanceof Error ? err.message : String(err),
      });
    }
    return null;
  }
}

export function resolveApiBase(): string {
  const configured = import.meta.env.VITE_API_URL?.trim();
  return configured ? configured.replace(/\/+$/, '') : '/api/v1';
}

function currentHost(): string {
  const hasPort = Boolean(window.location.port);
  return isLocalRuntime() && hasPort ? window.location.host : window.location.hostname;
}

function runtime(signal?: AbortSignal): PublicFetchOptions {
  return {
    apiBase: resolveApiBase(),
    hostname: currentHost(),
    signal,
  };
}

export async function loadPharmacySiteData(signal?: AbortSignal) {
  const options = runtime(signal);
  const site = await fetchPublicSite(options);
  return options.hostname === currentHost() ? site : null;
}

export async function submitPharmacyContactInquiry(
  payload: PublicInquiryPayload,
  data: PublicPharmacySiteData,
) {
  const options = runtime();
  const site = data as LiveSite;
  if (!validSite(site, options.hostname)) throw Error('Website not configured');
  const result = await request(options, 'inquiries', payload, site.resolution.siteKey);
  if (
    !result?.id ||
    currentHost() !== options.hostname ||
    !matches(result.resolution, site.resolution)
  ) {
    throw Error('Unable to send message');
  }
  return result;
}
