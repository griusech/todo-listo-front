export function isSafeRedirect(url: string | null): boolean {
  if (!url) return false;
  if (!url.startsWith('/')) return false;
  if (url.slice(1).includes('//')) return false;
  if (url.slice(1).includes(':')) return false;
  if (/[\x00-\x1f\x7f]/.test(url)) return false;
  return true;
}
