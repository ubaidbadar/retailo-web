/** What the app calls itself, from VITE_APP_NAME. The store's own name comes from its settings. */
const APP_NAME = import.meta.env.VITE_APP_NAME?.trim() || 'Store Manager';

export default APP_NAME;
