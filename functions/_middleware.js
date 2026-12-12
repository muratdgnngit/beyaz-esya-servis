const CANONICAL_HOST = 'alpsogutmateknik.com.tr';

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const host = url.hostname;

  if (host !== CANONICAL_HOST && (host === `www.${CANONICAL_HOST}` || host.endsWith('.pages.dev'))) {
    url.protocol = 'https:';
    url.hostname = CANONICAL_HOST;
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }

  return context.next();
}
