// Runs on the server before every file. SITE_PASSCODE is a Cloudflare secret.
const tries = new Map(); // best-effort limit, resets when the server instance restarts
const enc = new TextEncoder();
async function sign(msg, key) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), {name:'HMAC', hash:'SHA-256'}, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(msg)))].map(b => b.toString(16).padStart(2,'0')).join('');
}
const cookie = (v, age) => `s=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
const go = c => new Response(null, {status:303, headers:{Location:'/', 'Set-Cookie':c}});
const page = (note, status=401) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>A little corner</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fbf5e6;color:#43322a;font-family:system-ui}form{width:min(320px,86vw);text-align:center}input,button{box-sizing:border-box;width:100%;padding:14px;margin-top:10px;border-radius:12px;border:2px solid #43322a;font-size:16px}button{background:#f2cf5b;color:#43322a}</style><form method="post" action="/unlock"><h1>&#11088; A little corner</h1><p>${note}</p><input type="password" name="code" aria-label="Passcode" autocomplete="current-password" required><button>Open</button></form>`,
  {status, headers:{'Content-Type':'text/html;charset=utf-8', 'Cache-Control':'no-store'}});

export async function onRequest({request, env, next}) {
  const secret = env.SITE_PASSCODE;
  if (!secret) return page('The passcode is not set up yet.', 503);
  const path = new URL(request.url).pathname;
  if (request.method === 'POST' && path === '/lock') return go(cookie('', 0));
  if (request.method === 'POST' && path === '/unlock') {
    const ip = request.headers.get('CF-Connecting-IP') || 'x', now = Date.now();
    let t = tries.get(ip);
    if (!t || now > t.until) t = {n:0, until: now + 15*60e3};
    if (t.n >= 5) return page('Too many tries. Wait 15 minutes.', 429);
    const code = String((await request.formData()).get('code') || '');
    if (await sign(code, secret) !== await sign(secret, secret)) {
      t.n++; tries.set(ip, t);
      await new Promise(r => setTimeout(r, 800));
      return page('That is not it. Try again.');
    }
    tries.delete(ip);
    const exp = now + 7*864e5;
    return go(cookie(`${exp}.${await sign('s' + exp, secret)}`, 604800));
  }
  const [, exp, mac] = (request.headers.get('Cookie') || '').match(/(?:^|; )s=(\d+)\.([a-f0-9]+)/) || [];
  if (!exp || +exp < Date.now() || mac !== await sign('s' + exp, secret)) return page('This one is locked.');
  const r = await next(), res = new Response(r.body, r);
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
