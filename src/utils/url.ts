const RAW_BASE = import.meta.env.BASE_URL || '/';
const NORMALIZED_BASE = RAW_BASE.endsWith('/') ? RAW_BASE.slice(0, -1) : RAW_BASE;

/**
 * Prefix internal paths and /images/* assets with Astro's configured base path
 * (/Chewehome). Leaves absolute external URLs, anchors, mailto:, tel:, and
 * already-prefixed paths untouched.
 */
export function withBase(path: string): string {
  if (!path) return NORMALIZED_BASE || '/';
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('//') ||
    path.startsWith('#') ||
    path.startsWith('mailto:') ||
    path.startsWith('tel:') ||
    path.startsWith('data:')
  ) {
    return path;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  if (NORMALIZED_BASE && (normalizedPath === NORMALIZED_BASE || normalizedPath.startsWith(`${NORMALIZED_BASE}/`))) {
    return normalizedPath;
  }

  return `${NORMALIZED_BASE}${normalizedPath}`;
}

/**
 * Build a full canonical URL using the site origin and configured base path.
 */
export function toCanonical(path: string, siteOrigin: string): string {
  const origin = siteOrigin.replace(/\/+$/, '');
  const relative = withBase(path);
  return `${origin}${relative.startsWith('/') ? relative : `/${relative}`}`;
}
