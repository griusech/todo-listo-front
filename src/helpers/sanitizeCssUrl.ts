export function sanitizeCssUrl(url: string | null | undefined): string {
  if (!url) return '';

  if (url.startsWith('/uploads/')) {
    return url;
  }

  if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('data:')) {
    return '';
  }

  return url
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29')
    .replace(/'/g, '%27')
    .replace(/"/g, '%22')
    .replace(/;/g, '%3B');
}
