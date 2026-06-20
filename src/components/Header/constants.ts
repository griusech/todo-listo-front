/** Prefijos de rutas standalone donde el Header se simplifica */
const STANDALONE_PREFIXES = ["/gestionar/"] as const;

/** Rutas exactas standalone */
const STANDALONE_EXACT = ["/registro"] as const;

export function isStandalonePath(pathname: string): boolean {
  return (
    STANDALONE_PREFIXES.some((p) => pathname.startsWith(p)) ||
    STANDALONE_EXACT.some((p) => pathname === p)
  );
}
