const dev = import.meta.env.DEV;
export const portalOrigin = import.meta.env.VITE_PORTAL_ORIGIN || (dev ? 'http://localhost:5173' : '');
const previewOrigin = import.meta.env.VITE_PREVIEW_ORIGIN || (dev ? 'http://localhost:5175' : '');

export function previewMode() {
  return typeof window !== 'undefined' && !!portalOrigin && portalOrigin !== '*' &&
    window.location.origin === previewOrigin && window.parent !== window &&
    new URLSearchParams(window.location.search).get('preview') === '1';
}

export function authorizedPreview(event: MessageEvent) {
  return previewMode() && event.origin === portalOrigin && event.source === window.parent &&
    event.data?.type === 'DESKOMS_PREVIEW_DATA' && event.data.payload?.pharmacy && event.data.payload?.website;
}
