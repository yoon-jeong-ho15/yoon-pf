/** Hostname of `url`, or the URL itself when it cannot be parsed. */
export function getDisplayHost(url: string): string {
  try {
    return new URL(url).hostname || url;
  } catch {
    return url;
  }
}
