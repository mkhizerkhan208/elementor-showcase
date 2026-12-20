// Serves the static snapshot and answers the enquiry form. Nothing is stored and no email is sent: it is a demo.
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    if (!/^\/wp-json\/(pipwire|sollaus)\/v1\/enquiry\/?$/.test(pathname)) return json({ message: 'Not found.' }, 404);
    if (req.method !== 'POST') return json({ message: 'Use the form on the page.' }, 405);
    let b; try { b = await req.json(); } catch { return json({ message: 'The form could not be read. Please try again.' }, 400); }
    if (!String(b?.name || '').trim()) return json({ message: 'Enter your name.' }, 400);
    if (!/^\S+@\S+\.\S+$/.test(String(b.email || ''))) return json({ message: 'Enter an email address we can reply to.' }, 400);
    return json({ ok: true, demo: true });
  },
};
