import isDesktop from './is_desktop';

/** The page that is open. The Windows app keeps its pages after the # (its file is always index.html). */
export default function currentAddress(): { pathname: string; search: string } {
  if (!isDesktop()) return window.location;
  const [pathname = '/', search = ''] = (window.location.hash.slice(1) || '/').split('?');
  return { pathname, search };
}
