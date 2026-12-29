const KEY = 'store-print-receipt';

/** Whether this counter prints a receipt with every bill. Kept on the device: a phone may not have a printer. */
export const wantsReceipt = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

export const setWantsReceipt = (on: boolean) => {
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    // Private mode: it is asked again next time.
  }
};
