export function normalizeHexColor(rawHex: string): string | null {
  const hex = rawHex.trim().replace(/^#/, '');
  if (!/^[0-9A-Fa-f]{6}$/.test(hex)) return null;
  return `#${hex.toUpperCase()}`;
}
