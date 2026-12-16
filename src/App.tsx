import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { Footer } from '@/components/layout/Footer';
import { SiteBackground } from '@/components/layout/SiteBackground';
import { DubaiSkylineLoader } from '@/components/layout/DubaiSkylineLoader';
import {
  RouteLoaderVisual,
  RouteTransitionLoader,
} from '@/components/layout/RouteTransitionLoader';
import { SmoothScroll, scrollPageWithLenis } from '@/components/layout/SmoothScroll';
import { ROUTES } from '@/lib/routes';
import { captureException } from '@/lib/sentry';

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
  }
}

const HomePage = lazy(() => import('@/pages/HomePage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const BlogPage = lazy(() => import('@/pages/BlogPage'));
const BlogArticlePage = lazy(() => import('@/pages/BlogArticlePage'));
const BusinessSetupPage = lazy(() => import('@/pages/BusinessSetupPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const CostCalculatorPage = lazy(() => import('@/pages/CostCalculatorPage'));
const GoldenVisaPage = lazy(() => import('@/pages/GoldenVisaPage'));
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage'));
const ServiceDetailPage = lazy(() => import('@/pages/ServiceDetailPage'));
const ServicesPage = lazy(() => import('@/pages/ServicesPage'));
const TermsPage = lazy(() => import('@/pages/TermsPage'));

// Admin Management Portal (M4 Sovereign Dashboard)
const AdminLayout = lazy(() => import('@/components/admin/AdminLayout'));
const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLoginPage'));
const AdminLeadsPage = lazy(() => import('@/pages/admin/AdminLeadsPage'));
const AdminBlogsPage = lazy(() => import('@/pages/admin/AdminBlogsPage'));

// Not needed for first paint; loaded separately so its animation library stays out of the main bundle.
const FloatingContactWidget = lazy(() =>
  import('@/components/layout/FloatingContactWidget').then((module) => ({
    default: module.FloatingContactWidget,
  }))
);
const FloatingDock = lazy(() =>
  import('@/components/layout/FloatingDock').then((module) => ({ default: module.FloatingDock }))
);

const CHUNK_RELOAD_FLAG = 'chunk-reload';

/**
 * A lazy route/article chunk that fails to load (flaky connection, or an old tab after a redeploy
 * replaced the hashed /assets files) would otherwise unmount the whole app and leave a blank page.
 * The first failure reloads once to pick up the new HTML and assets; after that a short message is shown.
 */
class ChunkErrorBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode | null },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page section failed to load', error, info.componentStack);
    captureException(error, { componentStack: info.componentStack });
    if (this.props.fallback !== undefined) return;
    let reloaded = false;
    try {
      reloaded = sessionStorage.getItem(CHUNK_RELOAD_FLAG) === '1';
      if (!reloaded) sessionStorage.setItem(CHUNK_RELOAD_FLAG, '1');
    } catch {
      reloaded = true; // Without storage a reload could loop; show the message instead.
    }
    if (!reloaded) window.location.reload();
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.fallback !== undefined) return this.props.fallback;
    return (
      <div role="alert" className="mx-auto max-w-xl px-5 py-32 text-center">
        <p className="text-lg font-semibold text-black">This page failed to load.</p>
        <a
          href={typeof window === 'undefined' ? '/' : window.location.href}
          className="mt-4 inline-block font-semibold text-[#0C2D48] underline underline-offset-4"
        >
          Reload
        </a>
      </div>
    );
  }
}

/** Clears the one-time reload flag once a page has rendered successfully. */
function ChunkLoadSuccess() {
  useEffect(() => {
    try {
      sessionStorage.removeItem(CHUNK_RELOAD_FLAG);
    } catch {
      // Storage unavailable: nothing to clear.
    }
  }, []);
  return null;
}

function PageMetadata() {
  const { pathname, search } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    let cancelled = false;
    const trackPageView = () => {
      if (cancelled) return;
      if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        try {
          window.gtag('event', 'page_view', {
            page_title: document.title,
            page_location: window.location.href,
            page_path: `${pathname}${search}`,
          });
        } catch {
          // Ignore analytics dispatch failure in restrictive browser contexts
        }
      }
    };
    // A prerendered page already has the correct <head> (including article JSON-LD),
    // so metadata is only rewritten after client-side navigation. The SEO helper (and the
    // blog index it needs) is loaded on demand to keep it out of the main bundle.
    const keepPrerenderedHead =
      isFirstRender.current && document.getElementById('root')?.dataset.prerendered === 'true';
    isFirstRender.current = false;
    if (keepPrerenderedHead) {
      trackPageView();
    } else {
      void import('@/lib/seo').then(({ applyPageSeo }) => {
        if (!cancelled) applyPageSeo(pathname);
        trackPageView();
      });
    }
    return () => {
      cancelled = true;
    };
  }, [pathname, search]);

  return null;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      const el = document.getElementById(id);
      if (el) {
        scrollPageWithLenis(el);
        return;
      }
      // Retry briefly when navigating across routes while lazy chunks resolve
      let attempts = 0;
      const timer = window.setInterval(() => {
        const target = document.getElementById(id);
        if (target || attempts++ >= 15) {
          window.clearInterval(timer);
          if (target) scrollPageWithLenis(target);
        }
      }, 60);
      return () => window.clearInterval(timer);
    }
    scrollPageWithLenis(0, { immediate: true });
  }, [pathname, hash]);

  return null;
}

export function SiteRoutes() {
  const { pathname } = useLocation();
  const normalizedPathname = pathname.replace(/\/+$/, '');
  const isAdminRoute = pathname.startsWith('/admin');
  const isHomePage = normalizedPathname === '' || normalizedPathname === ROUTES.home;
  const isBusinessSetupPage =
    normalizedPathname === ROUTES.businessSetup.replace(/\/+$/, '') ||
    normalizedPathname === '/business-setup';
  const isCostCalculatorPage = normalizedPathname === ROUTES.costCalculator.replace(/\/+$/, '');
  const isContactPage =
    normalizedPathname === ROUTES.contact.replace(/\/+$/, '') || normalizedPathname === '/contact';

  return (
    <>
      <PageMetadata />
      <ScrollToTop />
      <SmoothScroll disabled={isAdminRoute} />
      <DubaiSkylineLoader pathname={pathname} />
      <RouteTransitionLoader pathname={pathname} />
      {!isAdminRoute && !isHomePage && !isBusinessSetupPage && !isCostCalculatorPage && (
        <SiteBackground />
      )}
      {/* Keyboard users can jump past the header links; hidden until it receives focus. */}
      {!isAdminRoute && (
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black focus:shadow-lg focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#0C2D48]"
        >
          Skip to main content
        </a>
      )}
      {/* Top Header removed in favor of unified sovereign bottom FloatingDock */}
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <ChunkErrorBoundary key={pathname}>
          <Suspense fallback={isAdminRoute ? null : <RouteLoaderVisual />}>
            <ChunkLoadSuccess />
            <Routes>
              {/* Sovereign Admin Portal Routes - Mounted BEFORE /:slug */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<Navigate to="/admin/leads" replace />} />
              <Route
                path="/admin/leads"
                element={
                  <AdminLayout>
                    <AdminLeadsPage />
                  </AdminLayout>
                }
              />
              <Route
                path="/admin/blogs"
                element={
                  <AdminLayout>
                    <AdminBlogsPage />
                  </AdminLayout>
                }
              />

              <Route path={ROUTES.home} element={<HomePage />} />
              <Route path={ROUTES.about} element={<AboutPage />} />
              <Route path={ROUTES.blog} element={<BlogPage />} />
              <Route path="/blog/page/:page" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogArticlePage />} />
              <Route path={ROUTES.businessSetup} element={<BusinessSetupPage />} />
              <Route path="/business-setup" element={<BusinessSetupPage />} />
              <Route path="/:slug" element={<BlogArticlePage />} />
              <Route path={ROUTES.contact} element={<ContactPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path={ROUTES.costCalculator} element={<CostCalculatorPage />} />
              <Route path="/cost-calculator" element={<CostCalculatorPage />} />
              <Route path={ROUTES.goldenVisa} element={<GoldenVisaPage />} />
              <Route path="/golden-visa-dubai" element={<GoldenVisaPage />} />
              <Route path={ROUTES.privacy} element={<PrivacyPage />} />
              <Route path={ROUTES.services} element={<ServicesPage />} />
              <Route path="/services/:slug" element={<ServiceDetailPage />} />
              <Route path={ROUTES.terms} element={<TermsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ChunkErrorBoundary>
      </main>
      {!isAdminRoute && (
        <>
          <ChunkErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <FloatingContactWidget />
              <FloatingDock />
            </Suspense>
          </ChunkErrorBoundary>
          <Footer flushTop={isContactPage} />
        </>
      )}
    </>
  );
}

export function SiteApp() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteRoutes />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <SiteApp />
    </BrowserRouter>
  );
}
