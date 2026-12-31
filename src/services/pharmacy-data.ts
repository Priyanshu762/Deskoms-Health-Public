import { TEMPLATE_IDS } from '../shared/config.js';
import type {
  PublicMedicinePageDTO,
  PublicPharmacySiteData,
} from '../shared/types.js';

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

export async function fetchPublicMedicinesPage(params: {
  site: PublicPharmacySiteData;
  cursor?: string | null;
  limit?: number;
  search?: string;
  status?: string;
  featuredOnly?: boolean;
  signal?: AbortSignal;
  apiBase?: string;
  hostname?: string;
  fetchFn?: typeof fetch;
}): Promise<PublicMedicinePageDTO> {
  const apiBase = params.apiBase ?? resolveApiBase();
  const hostname = params.hostname ?? currentHost();
  const site = params.site as LiveSite;
  if (!validSite(site, hostname)) {
    throw new Error('Website not configured');
  }

  const qs = new URLSearchParams();
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.cursor) qs.set('cursor', params.cursor);
  if (params.search?.trim()) qs.set('search', params.search.trim());
  if (params.status && params.status !== 'ALL') qs.set('status', params.status);
  if (params.featuredOnly) qs.set('featuredOnly', 'true');

  const query = qs.toString();
  const path = query ? `medicines?${query}` : 'medicines';
  const result = await request(
    {
      apiBase,
      hostname,
      fetchFn: params.fetchFn,
      signal: params.signal,
    },
    path,
    undefined,
    site.resolution.siteKey,
  );

  if (
    !result ||
    !Array.isArray(result.items) ||
    !matches(result.resolution, site.resolution)
  ) {
    throw new Error('Unable to load more medicines');
  }
  return result as PublicMedicinePageDTO;
}

function parsePdfFilename(disposition: string | null, fallbackSlug: string): string {
  if (disposition) {
    const match = /filename\*?=(?:UTF-8''|")?([^";\r\n]+)"?/i.exec(disposition);
    if (match?.[1]) {
      let decoded = match[1];
      try {
        decoded = decodeURIComponent(match[1]);
      } catch {
        decoded = match[1];
      }
      const candidate = decoded.replace(/[^a-zA-Z0-9._-]/g, '-');
      if (candidate.toLowerCase().endsWith('.pdf')) return candidate;
    }
  }
  const safeSlug =
    fallbackSlug.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'pharmacy';
  return `${safeSlug}-stock.pdf`;
}

export async function downloadWholeStockPdf(
  data: PublicPharmacySiteData,
  options?: { apiBase?: string; hostname?: string; fetchFn?: typeof fetch },
): Promise<string> {
  const apiBase = options?.apiBase ?? resolveApiBase();
  const hostname = options?.hostname ?? currentHost();
  const site = data as LiveSite;
  if (!validSite(site, hostname)) {
    throw new Error('Stock PDF download is available on the live published website.');
  }

  const res = await (options?.fetchFn ?? fetch)(
    `${apiBase.replace(/\/$/, '')}/public/medicines/export.pdf`,
    {
      method: 'GET',
      headers: {
        'x-public-site-key': site.resolution.siteKey,
      },
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
    },
  );

  if (!res.ok) {
    if (res.status === 429) {
      throw new Error('Too many PDF downloads. Please wait a few minutes and try again.');
    }
    throw new Error('Unable to download stock PDF right now. Please try again.');
  }

  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/pdf')) {
    throw new Error('Received an invalid PDF response from the server.');
  }

  const blob = await res.blob();
  const filename = parsePdfFilename(res.headers.get('content-disposition'), site.pharmacy.slug);

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
  return filename;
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
