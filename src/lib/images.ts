/**
 * Image URL policy.
 *
 * Property images and avatars are stored as URLs. Only local paths (for
 * example `/properties/property1.jpg`) and HTTPS URLs from the hosts below are
 * accepted. Keep this list in sync with `images.remotePatterns` in
 * `next.config.mjs`.
 */
export const ALLOWED_IMAGE_HOSTS = ["images.unsplash.com"] as const;

export function isAllowedImageUrl(value: string): boolean {
  const url = value.trim();
  if (!url) return false;

  // Local public asset. Reject protocol-relative URLs such as `//evil.test`.
  if (url.startsWith("/")) {
    return !url.startsWith("//");
  }

  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      (ALLOWED_IMAGE_HOSTS as readonly string[]).includes(parsed.hostname)
    );
  } catch {
    return false;
  }
}

/** Split a comma-separated image field into a clean list of URLs. */
export function parseImageList(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
