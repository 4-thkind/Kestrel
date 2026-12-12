/** A canonical deployment URL keeps the phone QR stable across preview builds. */
export function mobileAppUrl(origin: string, siteUrl = origin): string {
  const url = new URL("/#/navigate", siteUrl || origin);
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("The mobile app needs a web URL.");
  return url.href;
}
