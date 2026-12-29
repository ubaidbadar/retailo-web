/** True in the Windows app (../pc), which carries this same app inside and prints straight to Windows printers. */
const isDesktop = () => (window as Window & { __STORE_DESKTOP__?: boolean }).__STORE_DESKTOP__ === true;

export default isDesktop;
