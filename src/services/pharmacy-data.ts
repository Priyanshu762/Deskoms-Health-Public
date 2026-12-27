import { TEMPLATE_IDS } from '../shared/config.js';
import type { PublicPharmacySiteData } from '../shared/types.js';

export interface PublicFetchOptions {
  apiBase: string;
  hostname: string;
  fetchFn?: typeof fetch;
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

function normalize(value: string) {
  const host = value.toLowerCase().replace(/\.$/, '');
  if (
    host.length > 253 ||
    host.split('.').some((l) => l.startsWith('xn--') || !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(l))
  ) {
    return '';
  }
  return host;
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
  if (
    !data?.pharmacy ||
    !data.website ||
    !binding ||
    !host ||
    binding.host !== host ||
    !/^[A-Za-z0-9_-]{43}$/.test(binding.siteKey) ||
    !binding.slug ||
    data.pharmacy.id !== binding.siteKey ||
    data.pharmacy.slug !== binding.slug ||
    data.website.status !== 'PUBLISHED' ||
    !TEMPLATE_IDS.includes(data.website.templateId) ||
    !matches(data.website, binding)
  ) {
    return false;
  }
  try {
    const url = new URL(binding.publicUrl);
    const devLocalhost =
      import.meta.env.DEV && url.protocol === 'http:' && url.hostname.endsWith('.localhost');
    return (
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      url.origin === binding.publicUrl &&
      !!normalize(url.hostname) &&
      (url.protocol === 'https:' || devLocalhost)
    );
  } catch {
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
    if (!res.ok) return null;
    const json = await res.json();
    return json.success === true ? json.data : null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchPublicSite(options: PublicFetchOptions): Promise<LiveSite | null> {
  try {
    const site = await request(options, 'site');
    return validSite(site, options.hostname) ? site : null;
  } catch {
    return null;
  }
}

export function resolveApiBase(): string {
  const configured = import.meta.env.VITE_API_URL?.trim();
  return configured ? configured.replace(/\/+$/, '') : '/api/v1';
}

function runtime(): PublicFetchOptions {
  return {
    apiBase: resolveApiBase(),
    hostname: window.location.hostname,
  };
}

export async function loadPharmacySiteData() {
  const options = runtime();
  const site = await fetchPublicSite(options);
  return options.hostname === window.location.hostname ? site : null;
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
    window.location.hostname !== options.hostname ||
    !matches(result.resolution, site.resolution)
  ) {
    throw Error('Unable to send message');
  }
  return result;
}
