// Plays your private videos from Firebase Storage using your sign-in.
// The page asks for /private-video/<file>; this worker fetches that file with your
// Firebase ID token, so the video never needs a public link. Seeking works because
// range requests are passed through. Nothing is cached.
const PREFIX = new URL('./private-video/', self.registration.scope).pathname;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(PREFIX)) return;
  e.respondWith(stream(e, url));
});

// Ask the open page for a fresh sign-in token (the page refreshes it as needed).
async function askPage(clientId) {
  const first = clientId ? await self.clients.get(clientId) : null;
  const pages = first ? [first] : await self.clients.matchAll({type: 'window'});
  for (const page of pages) {
    const reply = await new Promise(resolve => {
      const ch = new MessageChannel();
      const timer = setTimeout(() => resolve(null), 8000);
      ch.port1.onmessage = m => { clearTimeout(timer); resolve(m.data); };
      page.postMessage({type: 'acc-token'}, [ch.port2]);
    });
    if (reply && reply.token) return reply;
  }
  return null;
}

async function stream(e, url) {
  try {
    const auth = await askPage(e.clientId || e.resultingClientId);
    if (!auth) return new Response('Sign in to watch this video.', {status: 401});
    const path = decodeURIComponent(url.pathname.slice(PREFIX.length));
    const headers = {Authorization: 'Firebase ' + auth.token};
    const range = e.request.headers.get('range');
    if (range) headers.Range = range;
    const r = await fetch(`https://firebasestorage.googleapis.com/v0/b/${auth.bucket}/o/${encodeURIComponent(path)}?alt=media`,
      {headers, mode: 'cors', credentials: 'omit', cache: 'no-store'});
    // If the bucket's CORS setting doesn't share the range headers, hand the response over as is.
    if (r.status === 206 && !r.headers.get('content-range')) return r;
    const out = new Headers({'Cache-Control': 'no-store'});
    for (const k of ['content-type', 'content-length', 'content-range', 'accept-ranges']) {
      const v = r.headers.get(k); if (v) out.set(k, v);
    }
    if (r.status === 206 && !out.has('accept-ranges')) out.set('accept-ranges', 'bytes');
    return new Response(r.body, {status: r.status, statusText: r.statusText, headers: out});
  } catch (err) {
    return new Response('The video could not be loaded.', {status: 502});
  }
}
