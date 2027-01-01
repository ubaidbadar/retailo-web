import { Lock } from 'lucide-react';
import { useEffect } from 'react';
import { matchRoutes, Navigate, useLocation, useRoutes } from 'react-router';
import type { RouteObject } from 'react-router';
import type RouteAccess from './types/route_access';
import isDesktop from './utils/is_desktop';
import resolveRouteAccess from './utils/resolve_route_access';
import replaceRouteElement from './utils/replace_route_element';
import AppLayout from './hoc/app_layout';
import AccountsPage from './pages/accounts_page';
import CustomerPage from './pages/customer_page';
import CustomersImportPage from './pages/customers_import_page';
import ProductsImportPage from './pages/products_import_page';
import CustomersPage from './pages/customers_page';
import DesktopLoginPage from './pages/desktop_login_page';
import DashboardPage from './pages/dashboard_page';
import InvitePage from './pages/invite_page';
import KhataPage from './pages/khata_page';
import LoginPage from './pages/login_page';
import MorePage from './pages/more_page';
import CashPage from './pages/cash_page';
import NewOrderPage from './pages/new_order_page';
import NewPurchasePage from './pages/new_purchase_page';
import ProductsPage from './pages/products_page';
import PurchasesPage from './pages/purchases_page';
import SupplierPage from './pages/supplier_page';
import SuppliersPage from './pages/suppliers_page';
import NotFoundPage from './pages/not_found_page';
import OnboardingPage from './pages/onboarding_page';
import OrdersPage from './pages/orders_page';
import WhatsAppPage from './pages/whatsapp_page';
import PosPage from './pages/pos_page';
import PrivacyPage from './pages/privacy_page';
import ResetPasswordPage from './pages/reset_password_page';
import StoresPage from './pages/stores_page';
import SettingsPage from './pages/settings_page';
import SETTINGS_SECTIONS from './pages/settings_page/settings_sections';
import SignupPage from './pages/signup_page';
import VerifyEmailPage from './pages/verify_email_page';
import { syncOverlayHistory } from './hooks/useBackClose';
import useAuthStore from './store/auth_store';
import BrandLoader from './ui/brand_loader';
import EmptyState from './components/empty_state';
import InstallPromotion from './components/install_promotion';

/**
 * Route access lives beside the route it protects. Pathless routes group shared policy without
 * adding wrapper components or independent auth/workplace subscriptions.
 */
const routes: RouteObject[] = [
  // Public pages.
  { path: 'desktop-login', element: <DesktopLoginPage /> },
  { path: 'invite/:token', element: <InvitePage /> },
  { path: 'verify-email', element: <VerifyEmailPage /> },
  { path: 'reset-password', element: <ResetPasswordPage /> },
  { path: 'pos', element: <PosPage /> },
  { path: 'privacy', element: <PrivacyPage /> },

  // Sign-in pages are public unless this account is already signed in. ?add=1 deliberately allows account addition.
  {
    handle: { guestOnly: true } satisfies RouteAccess,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'signup', element: <SignupPage /> },
    ],
  },

  {
    handle: { auth: true } satisfies RouteAccess,
    children: [
      {
        handle: { web: true } satisfies RouteAccess,
        children: [
          { path: 'accounts', element: <AccountsPage /> },
          { path: 'stores', element: <StoresPage /> },
          { path: 'onboarding', element: <OnboardingPage /> },
        ],
      },

      {
        handle: { restaurant: true } satisfies RouteAccess,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                index: true,
                element: <DashboardPage />,
                handle: { permission: 'reports:view', permissionRedirect: '/orders' } satisfies RouteAccess,
              },
              {
                handle: { permission: 'orders:view' } satisfies RouteAccess,
                children: [
                  { path: 'orders', element: <OrdersPage /> },
                  { path: 'whatsapp', element: <WhatsAppPage /> },
                ],
              },
              {
                path: 'orders/new',
                element: <NewOrderPage />,
                handle: { permission: 'orders:create' } satisfies RouteAccess,
              },
              {
                path: 'products',
                element: <ProductsPage />,
                handle: { permission: 'menu:view' } satisfies RouteAccess,
              },
              {
                handle: { permission: 'purchases:view' } satisfies RouteAccess,
                children: [
                  { path: 'purchases', element: <PurchasesPage /> },
                  { path: 'suppliers', element: <SuppliersPage /> },
                  { path: 'suppliers/:id', element: <SupplierPage /> },
                ],
              },
              {
                path: 'purchases/new',
                element: <NewPurchasePage />,
                handle: { permission: 'purchases:manage' } satisfies RouteAccess,
              },
              {
                path: 'cash',
                element: <CashPage />,
                handle: { permission: 'cash:view' } satisfies RouteAccess,
              },
              {
                handle: { permission: 'customers:view' } satisfies RouteAccess,
                children: [
                  { path: 'customers', element: <CustomersPage /> },
                  { path: 'customers/:id', element: <CustomerPage /> },
                  { path: 'khata', element: <KhataPage /> },
                ],
              },
              { path: 'products/import', element: <ProductsImportPage />, handle: { permission: 'menu:update' } satisfies RouteAccess },
              {
                path: 'customers/import',
                element: <CustomersImportPage />,
                handle: { permission: 'customers:import' } satisfies RouteAccess,
              },
              {
                handle: { web: true } satisfies RouteAccess,
                children: [
                  { path: 'settings', element: <SettingsPage /> },
                  ...SETTINGS_SECTIONS.map(({ value }) => ({
                    path: `settings/${value}`,
                    element: <SettingsPage selected={value} />,
                  })),
                  { path: 'settings/invoices', element: <Navigate to="/settings/customer-receipt" replace /> },
                  { path: 'settings/owner', element: <Navigate to="/settings/store" replace /> },
                  { path: 'settings/*', element: <Navigate to="/settings" replace /> },
                ],
              },
              { path: 'more', element: <MorePage /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
];

/** Resolves route access from one auth snapshot; the server remains the security boundary. */
export default function App() {
  const auth = useAuthStore();
  const { me, terminal } = auth;
  const location = useLocation();
  const loading = me === undefined;
  // A new address with something still open: its history entry moves along.
  useEffect(syncOverlayHistory, [location.key]);

  const matches = matchRoutes(routes, location) ?? [];
  const decision = resolveRouteAccess(
    matches.map(({ route }) => route.handle as RouteAccess | undefined),
    { me, terminal, pathname: location.pathname, search: location.search },
  );
  const deniedRoute = decision.type === 'forbidden' ? matches[decision.matchIndex]?.route : undefined;
  const renderRoutes = deniedRoute
    ? replaceRouteElement(
        routes,
        deniedRoute,
        <EmptyState icon={Lock} titleAs="h1" title="Not for your role" text="Ask the owner or a manager if you need this page." />,
      )
    : routes;
  const content = useRoutes(renderRoutes);

  return (
    <>
      <InstallPromotion active={!loading && !isDesktop() && location.pathname === '/'} />
      {loading ? (
        // The same shop shutter as index.html's boot screen, so the hand-over from the download to the app is seamless.
        <div className="grid min-h-dvh place-items-center">
          <BrandLoader />
        </div>
      ) : decision.type === 'redirect' ? (
        <Navigate to={decision.to} replace />
      ) : (
        content
      )}
    </>
  );
}
