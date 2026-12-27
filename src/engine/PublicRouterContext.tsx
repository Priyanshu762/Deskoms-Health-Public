import { previewMode } from './preview.js';
import * as React from 'react';

export type PublicPage =
  | 'home'
  | 'medicines'
  | 'about'
  | 'services'
  | 'pharmacists'
  | 'compliance'
  | 'privacy-policy'
  | 'contact';

export interface PublicPageMeta {
  page: PublicPage;
  label: string;
  shortLabel: string;
  path: string;
}

/** Default 4-page navigation retained for Templates 01, 02, and 04–10. */
export const PUBLIC_PAGE_META: PublicPageMeta[] = [
  { page: 'home', label: 'Home', shortLabel: 'Home', path: '/' },
  { page: 'compliance', label: 'Compliance (UPFSDA)', shortLabel: 'Compliance UPFSDA', path: '/compliance' },
  { page: 'privacy-policy', label: 'Privacy Policy', shortLabel: 'Privacy Policy', path: '/privacy-policy' },
  { page: 'contact', label: 'Contact Us', shortLabel: 'Contact Us', path: '/contact' },
];

/** Opt-in 8-page architecture used by Template 03 (Modern Clinical). */
export const EXTENDED_PUBLIC_PAGE_META: PublicPageMeta[] = [
  { page: 'home', label: 'Home', shortLabel: 'Home', path: '/' },
  { page: 'medicines', label: 'Medicines', shortLabel: 'Medicines', path: '/medicines' },
  { page: 'about', label: 'About', shortLabel: 'About', path: '/about' },
  { page: 'services', label: 'Services', shortLabel: 'Services', path: '/services' },
  { page: 'pharmacists', label: 'Pharmacists', shortLabel: 'Pharmacists', path: '/pharmacists' },
  { page: 'compliance', label: 'Compliance', shortLabel: 'Compliance', path: '/compliance' },
  { page: 'contact', label: 'Contact', shortLabel: 'Contact', path: '/contact' },
  { page: 'privacy-policy', label: 'Privacy Policy', shortLabel: 'Privacy Policy', path: '/privacy-policy' },
];

const EXTENDED_PAGES = new Set<PublicPage>([
  'medicines',
  'about',
  'services',
  'pharmacists',
]);

export function parsePublicPage(
  pathname: string,
  search = '',
  hash = '',
  enableExtendedPages = false,
): PublicPage {
  const allow = (page: PublicPage): PublicPage =>
    !enableExtendedPages && EXTENDED_PAGES.has(page) ? 'home' : page;

  const params = new URLSearchParams(search);
  const queryPage = params.get('page');
  if (
    queryPage === 'medicines' ||
    queryPage === 'about' ||
    queryPage === 'services' ||
    queryPage === 'pharmacists' ||
    queryPage === 'compliance' ||
    queryPage === 'privacy-policy' ||
    queryPage === 'contact'
  ) {
    return allow(queryPage);
  }
  if (queryPage === 'home') return 'home';

  const normalizedHash = hash.replace(/^#\/?/, '').toLowerCase();
  if (normalizedHash === 'medicines' || normalizedHash.startsWith('medicines/')) return allow('medicines');
  if (normalizedHash === 'about' || normalizedHash.startsWith('about/')) return allow('about');
  if (normalizedHash === 'services' || normalizedHash.startsWith('services/')) return allow('services');
  if (normalizedHash === 'pharmacists' || normalizedHash.startsWith('pharmacists/')) return allow('pharmacists');
  if (normalizedHash.startsWith('compliance')) return 'compliance';
  if (normalizedHash.startsWith('privacy-policy') || normalizedHash.startsWith('privacy')) {
    return 'privacy-policy';
  }
  if (normalizedHash.startsWith('contact-us') || normalizedHash === 'contact' || normalizedHash.startsWith('contact/')) {
    return 'contact';
  }

  const normalizedPath = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (normalizedPath === '/medicines' || normalizedPath.endsWith('/medicines')) return allow('medicines');
  if (normalizedPath === '/about' || normalizedPath.endsWith('/about')) return allow('about');
  if (normalizedPath === '/services' || normalizedPath.endsWith('/services')) return allow('services');
  if (normalizedPath === '/pharmacists' || normalizedPath.endsWith('/pharmacists')) return allow('pharmacists');
  if (normalizedPath.endsWith('/compliance')) return 'compliance';
  if (normalizedPath.endsWith('/privacy-policy') || normalizedPath.endsWith('/privacy')) {
    return 'privacy-policy';
  }
  if (normalizedPath.endsWith('/contact') || normalizedPath.endsWith('/contact-us')) {
    return 'contact';
  }
  return 'home';
}

export function publicPagePath(page: PublicPage, enableExtendedPages = false): string {
  const list = enableExtendedPages ? EXTENDED_PUBLIC_PAGE_META : PUBLIC_PAGE_META;
  return list.find((p) => p.page === page)?.path ?? '/';
}

interface PublicRouterContextValue {
  upPharmacy: boolean;
  currentPage: PublicPage;
  isPreviewMode: boolean;
  enableExtendedPages: boolean;
  navigatePage: (page: PublicPage, sectionId?: string) => void;
}

const PublicRouterContext = React.createContext<PublicRouterContextValue>({
  upPharmacy: false,
  currentPage: 'home',
  isPreviewMode: false,
  enableExtendedPages: false,
  navigatePage: () => {},
});

export function PublicRouterProvider({
  initialPage,
  upPharmacy = false,
  enableExtendedPages = false,
  respectReducedMotion = false,
  siteTitle,
  children,
}: {
  initialPage?: PublicPage;
  upPharmacy?: boolean;
  enableExtendedPages?: boolean;
  respectReducedMotion?: boolean;
  siteTitle?: string;
  children: React.ReactNode;
}) {
  const isPreviewMode = React.useMemo(() => {
    if (typeof window === 'undefined') return false;
    return previewMode();
  }, []);

  const [currentPage, setCurrentPage] = React.useState<PublicPage>(() => {
    if (initialPage) {
      return !enableExtendedPages && EXTENDED_PAGES.has(initialPage) ? 'home' : initialPage;
    }
    if (typeof window === 'undefined') return 'home';
    return parsePublicPage(
      window.location.pathname,
      window.location.search,
      window.location.hash,
      enableExtendedPages,
    );
  });

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncFromLocation = () => {
      setCurrentPage(
        parsePublicPage(
          window.location.pathname,
          window.location.search,
          window.location.hash,
          enableExtendedPages,
        ),
      );
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, [enableExtendedPages]);

  React.useEffect(() => {
    if (typeof document === 'undefined' || !siteTitle) return;
    const metaList = enableExtendedPages ? EXTENDED_PUBLIC_PAGE_META : PUBLIC_PAGE_META;
    const pageMeta = metaList.find((p) => p.page === currentPage);
    const label =
      currentPage === 'compliance'
        ? upPharmacy
          ? enableExtendedPages
            ? 'Compliance (UPFSDA)'
            : pageMeta?.label
          : 'Pharmacy Disclosures'
        : currentPage === 'medicines'
          ? 'Medicine Directory'
          : currentPage === 'about'
            ? 'About Us'
            : currentPage === 'services'
              ? 'Pharmacy Services'
              : currentPage === 'pharmacists'
                ? 'Registered Pharmacists'
                : currentPage === 'contact'
                  ? 'Contact Us'
                  : pageMeta?.label;
    document.title = currentPage === 'home' || !label ? siteTitle : `${label} — ${siteTitle}`;
  }, [currentPage, siteTitle, upPharmacy, enableExtendedPages]);

  const navigatePage = React.useCallback(
    (page: PublicPage, sectionId?: string) => {
      const safePage = !enableExtendedPages && EXTENDED_PAGES.has(page) ? 'home' : page;
      setCurrentPage(safePage);
      if (typeof window !== 'undefined') {
        if (isPreviewMode) {
          const url = new URL(window.location.href);
          if (safePage === 'home') {
            url.searchParams.delete('page');
          } else {
            url.searchParams.set('page', safePage);
          }
          url.hash = sectionId ? `#${sectionId}` : '';
          window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
        } else {
          const targetPath = publicPagePath(safePage, enableExtendedPages);
          const suffix = sectionId ? `#${sectionId}` : '';
          window.history.pushState({}, '', `${targetPath}${suffix}`);
        }

        const behavior =
          respectReducedMotion &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth';
        if (sectionId) {
          setTimeout(() => {
            document.getElementById(sectionId)?.scrollIntoView({ behavior });
          }, 60);
        } else {
          window.scrollTo({ top: 0, behavior });
        }
      }
    },
    [enableExtendedPages, isPreviewMode, respectReducedMotion],
  );

  return (
    <PublicRouterContext.Provider
      value={{ currentPage, isPreviewMode, enableExtendedPages, navigatePage, upPharmacy }}
    >
      {children}
    </PublicRouterContext.Provider>
  );
}

export function usePublicPage(): PublicRouterContextValue {
  return React.useContext(PublicRouterContext);
}
