/**
 * The result of parsing a URL relative to a base URL.
 */
export type RelativeURL = {
  /**
   * The relative URL. Either a URL including the origin or a relative URL.
   */
  url: string

  /**
   * Whether the URL is relative to the base URL.
   */
  isRelative: boolean
}

// NextURL rewrites loopback hostnames to `localhost` (see
// REGEX_LOCALHOST_HOSTNAME in server/web/next-url.ts), while the router
// builds its base URL from the bind address, which may be `127.0.0.1`
// or `[::1]`. Treat those spellings as the same origin so a rewrite to
// the server itself stays internal instead of being proxied back in.
const REGEX_LOCALHOST_HOSTNAME =
  /^(?:127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}|\[::1\]|localhost)$/

function normalizeLoopbackOrigin(url: URL): string {
  if (!REGEX_LOCALHOST_HOSTNAME.test(url.hostname)) {
    return url.origin
  }
  const normalized = new URL(url.href)
  normalized.hostname = 'localhost'
  return normalized.origin
}

export function parseRelativeURL(
  url: string | URL,
  base: string | URL
): RelativeURL {
  const baseURL = typeof base === 'string' ? new URL(base) : base
  const relative = new URL(url, base)

  // The URL is relative if the origin is the same as the base URL,
  // counting loopback spellings as the same origin.
  const isRelative =
    normalizeLoopbackOrigin(relative) === normalizeLoopbackOrigin(baseURL)

  return {
    url: isRelative
      ? // Slice off the resolved URL's own origin, which may use a
        // different loopback spelling than the base URL.
        relative.toString().slice(relative.origin.length)
      : relative.toString(),
    isRelative,
  }
}

/**
 * Given a URL as a string and a base URL it will make the URL relative
 * if the parsed protocol and host is the same as the one in the base
 * URL. Otherwise it returns the same URL string.
 */
export function getRelativeURL(url: string | URL, base: string | URL): string {
  const relative = parseRelativeURL(url, base)
  return relative.url
}
