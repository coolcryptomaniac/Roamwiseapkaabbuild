// The online-only assets are served by RoamWise's public site, not local WebView.
// Directory names match .github/workflows/build-android.yml and android-bridge.js.
const SITE = 'https://www.roamwise.co.in';
const LOCAL = 'https://localhost';
export const REMOTE_PATHS = ['/assets/img/', '/assets/og/', '/shop/atelier/art/', '/shop/media/'];
export function rewriteOnlineCss(text, relativeFile) {
  const base = new URL(relativeFile.replaceAll('\\', '/'), LOCAL + '/');
  return text.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (original, quote, value) => {
    let url;
    try { url = new URL(value.trim(), base); } catch { return original; }
    if (url.origin !== LOCAL || !REMOTE_PATHS.some(prefix => url.pathname.startsWith(prefix))) return original;
    return 'url(' + quote + SITE + url.pathname + url.search + url.hash + quote + ')';
  });
}
