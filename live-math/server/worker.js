// Menyajikan halaman game dan memberi tiket sambungan TikTok.
// EULER_API_KEY dan KODE_HOST adalah secret Cloudflare. Keduanya tidak pernah dikirim ke browser.
const jawab = (isi, status = 200) => Response.json(isi, { status, headers: { 'cache-control': 'no-store' } });

async function sama(a, b) {
  const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  return x.every((v, i) => v === y[i]);
}

async function tiket(env) {
  const api = env.EULER_API || 'https://api.eulerstream.com', headers = { 'content-type': 'application/json', 'x-api-key': env.EULER_API_KEY.trim() };
  const a = await fetch(`${api}/accounts/me`, { headers }), akun = await a.json().catch(() => ({}));
  if (!a.ok || !akun.account?.id) return jawab({ galat: a.status === 401 || a.status === 403 ? 'kunci-salah' : 'euler', rinci: `akun ${a.status}` }, 502);
  const r = await fetch(`${api}/accounts/${akun.account.id}/jwt/create`, {
    method: 'POST', headers,
    body: JSON.stringify({
      metadata: { version: 'v2', expireAfter: 60 }, api: { enabled: false },
      websockets: { enabled: true, config: { allowedChannels: { tiktok: [env.USERNAME] }, maxWebSockets: 2 } },
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.token) return jawab({ galat: 'euler', rinci: `tiket ${r.status}` }, 502);
  const q = new URLSearchParams({ uniqueId: env.USERNAME, jwtKey: d.token, 'features.bundleEvents': 'true' });
  return jawab({ url: `${env.EULER_WS || 'wss://ws.eulerstream.com'}?${q}`, username: env.USERNAME });
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api/status') return jawab({ live: true, username: env.USERNAME, kunci: !!env.EULER_API_KEY });
    if (u.pathname === '/api/tiket') {
      if (req.method !== 'POST') return jawab({ galat: 'metode' }, 405);
      if (!env.KODE_HOST || !(await sama(req.headers.get('x-kode') || '', env.KODE_HOST))) return jawab({ galat: 'kode' }, 403);
      if (!env.EULER_API_KEY) return jawab({ galat: 'belum-ada-kunci' }, 503);
      try { return await tiket(env); } catch { return jawab({ galat: 'euler', rinci: 'tidak terjangkau' }, 502); }
    }
    return env.ASSETS.fetch(req);
  },
};
