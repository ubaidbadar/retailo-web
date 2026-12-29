/** The address the QR code on a receipt opens: the server that answers /v/<code>, usually the app's own address. */
const siteUrl = (import.meta.env.VITE_API_URL || (typeof location === 'undefined' ? '' : location.origin)).replace(/\/$/, '');

export default siteUrl;
