const dev = import.meta.env.DEV;

function isLoopbackOrigin(origin: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

function resolveOrigin(
  envValue: string | undefined,
  devFallback: string,
  prodFallback: string,
): string {
  const trimmed = envValue?.trim();
  if (trimmed) {
    try {
      const origin = new URL(trimmed).origin;
      // Guard against localhost env vars leaking into a production build.
      if (
        !dev &&
        isLoopbackOrigin(origin) &&
        typeof window !== 'undefined' &&
        !isLoopbackOrigin(window.location.origin)
      ) {
        return prodFallback;
      }
      return origin;
    } catch {
      // Fall through to environment-specific default.
    }
  }
  return dev ? devFallback : prodFallback;
}

export const portalOrigin = resolveOrigin(
  import.meta.env.VITE_PORTAL_ORIGIN,
  'http://localhost:5174',
  'https://healthcare.deskoms.com',
);

const previewOrigin = resolveOrigin(
  import.meta.env.VITE_PREVIEW_ORIGIN,
  'http://localhost:5175',
  'https://publichealthcare.deskoms.com',
);

export function previewMode() {
  return (
    typeof window !== 'undefined' &&
    !!portalOrigin &&
    portalOrigin !== '*' &&
    window.location.origin === previewOrigin &&
    window.parent !== window &&
    new URLSearchParams(window.location.search).get('preview') === '1'
  );
}

export function authorizedPreview(event: MessageEvent) {
  return (
    previewMode() &&
    event.origin === portalOrigin &&
    event.source === window.parent &&
    event.data?.type === 'DESKOMS_PREVIEW_DATA' &&
    event.data.payload?.pharmacy &&
    event.data.payload?.website
  );
}
