/** Hands a scanned barcode back to whichever screen opened the scanner. */
let listener: ((code: string) => void) | null = null;

export function onNextScan(cb: (code: string) => void) {
  listener = cb;
}

export function deliverScan(code: string) {
  const cb = listener;
  listener = null;
  cb?.(code);
}
