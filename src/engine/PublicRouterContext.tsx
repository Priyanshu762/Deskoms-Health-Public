import { previewMode } from './preview.js';
import * as React from 'react';

export type PublicPage = 'home' | 'compliance' | 'privacy-policy' | 'contact';

export const PUBLIC_PAGE_META: Array<{ page: PublicPage; label: string; shortLabel: string; path: string }> = [
  { page: 'home', label: 'Home', shortLabel: 'Home', path: '/' },
  { page: 'compliance', label: 'Compliance (UPFSDA)', shortLabel: 'Compliance UPFSDA', path: '/compliance' },
  { page: 'privacy-policy', label: 'Privacy Policy', shortLabel: 'Privacy Policy', path: '/privacy-policy' },
  { page: 'contact', label: 'Contact Us', shortLabel: 'Contact Us', path: '/contact' },
];

export function parsePublicPage(pathname: string, search = '', hash = ''): PublicPage {
  const params = new URLSearchParams(search);
  const queryPage = params.get('page');
  if (queryPage === 'compliance' || queryPage === 'privacy-policy' || queryPage === 'contact') {
    return queryPage;
  }
  if (queryPage === 'home') return 'home';

  const normalizedHash = hash.replace(/^#\/?/, '').toLowerCase();
  if (normalizedHash.startsWith('compliance')) return 'compliance';
  if (normalizedHash.startsWith('privacy-policy') || normalizedHash.startsWith('privacy')) {
    return 'privacy-policy';
  }
  if (normalizedHash.startsWith('contact-us')) return 'contact';

  const normalizedPath = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (normalizedPath.endsWith('/compliance')) return 'compliance';
  if (normalizedPath.endsWith('/privacy-policy') || normalizedPath.endsWith('/privacy')) {
    return 'privacy-policy';
  }
  if (normalizedPath.endsWith('/contact') || normalizedPath.endsWith('/contact-us')) {
    return 'contact';
  }
  return 'home';
}

interface PublicRouterContextValue {
  upPharmacy: boolean;
  currentPage: PublicPage;
  isPreviewMode: boolean;
  navigatePage: (page: PublicPage, sectionId?: string) => void;
}

const PublicRouterContext = React.createContext<PublicRouterContextValue>({
  upPharmacy: false,
  currentPage: 'home',
  isPreviewMode: false,
  navigatePage: () => {},
});

export function PublicRouterProvider({
  initialPage,
  upPharmacy = false,
  respectReducedMotion = false,
  siteTitle,
  children,
}: {
  initialPage?: PublicPage;
  upPharmacy?: boolean;
  respectReducedMotion?: boolean;
  siteTitle?: string;
  children: React.ReactNode;
}) {
  const isPreviewMode = React.useMemo(() => {
    if (typeof window === 'undefined') return false;
    return previewMode();
  }, []);

  const [currentPage, setCurrentPage] = React.useState<PublicPage>(() => {
    if (initialPage) return initialPage;
    if (typeof window === 'undefined') return 'home';
    return parsePublicPage(window.location.pathname, window.location.search, window.location.hash);
  });

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncFromLocation = () => {
      setCurrentPage(
        parsePublicPage(window.location.pathname, window.location.search, window.location.hash),
      );
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  React.useEffect(() => {
    if (typeof document === 'undefined' || !siteTitle) return;
    const pageMeta = PUBLIC_PAGE_META.find((p) => p.page === currentPage);
    const label =
      currentPage === 'compliance' && !upPharmacy
        ? 'Pharmacy Disclosures'
        : pageMeta?.label;
    document.title = currentPage === 'home' || !label ? siteTitle : `${label} — ${siteTitle}`;
  }, [currentPage, siteTitle, upPharmacy]);

  const navigatePage = React.useCallback(
    (page: PublicPage, sectionId?: string) => {
      setCurrentPage(page);
      if (typeof window !== 'undefined') {
        if (isPreviewMode) {
          const url = new URL(window.location.href);
          if (page === 'home') {
            url.searchParams.delete('page');
          } else {
            url.searchParams.set('page', page);
          }
          window.history.pushState({}, '', `${url.pathname}${url.search}`);
        } else {
          const targetPath = PUBLIC_PAGE_META.find((p) => p.page === page)?.path ?? '/';
          const suffix = sectionId && page === 'home' ? `#${sectionId}` : '';
          window.history.pushState({}, '', `${targetPath}${suffix}`);
        }

        const behavior = respectReducedMotion && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
          ? 'instant' : 'smooth';
        if (sectionId && page === 'home') {
          setTimeout(() => {
            document.getElementById(sectionId)?.scrollIntoView({ behavior });
          }, 60);
        } else {
          window.scrollTo({ top: 0, behavior });
        }
      }
    },
    [isPreviewMode, respectReducedMotion],
  );

  return (
    <PublicRouterContext.Provider value={{ currentPage, isPreviewMode, navigatePage, upPharmacy }}>
      {children}
    </PublicRouterContext.Provider>
  );
}

export function usePublicPage(): PublicRouterContextValue {
  return React.useContext(PublicRouterContext);
}
