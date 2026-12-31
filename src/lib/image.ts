/**
 * Validates that an image URL is either a safe local `/images/` asset or a public HTTPS Cloudinary URL.
 */
export function safeCloudinaryImage(src?: string): string | undefined {
  if (!src || /[<>\s\\]|\/(private|documents|authenticated)\//i.test(src)) return undefined;
  if (/^\/images\/[\w.-]+\.(png|jpe?g|webp)$/i.test(src)) return src;
  if (!/^https:\/\/res\.cloudinary\.com\//i.test(src)) return undefined;
  try {
    const parsed = new URL(src);
    if (
      parsed.protocol === 'https:' &&
      parsed.hostname.toLowerCase() === 'res.cloudinary.com' &&
      !parsed.username &&
      !parsed.password
    ) {
      return parsed.href;
    }
  } catch {
    return undefined;
  }
  return undefined;
}
