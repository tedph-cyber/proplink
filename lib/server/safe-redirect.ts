/**
 * Only allow same-origin relative paths as post-auth redirect targets.
 */
export function safeRedirectPath(
  value: string | null | undefined,
  fallback: string = '/'
): string {
  if (!value) return fallback
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return fallback
  }
  return value
}
