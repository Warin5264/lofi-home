// ======================================
// =========Code ส่วนของ Vercel Serverless Home Assistant Proxy ===============
// ======================================
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { baseUrl, token, path, method = 'GET', payload } = req.body || {};
    if (!baseUrl || !token || !path) {
      return res.status(400).json({ error: 'Missing Home Assistant parameters' });
    }

    const cleanBase = String(baseUrl).replace(/\/+$/, '');
    const targetUrl = `${cleanBase}${path}`;

    const upstream = await fetch(targetUrl, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: method !== 'GET' && payload ? JSON.stringify(payload) : undefined,
    });

    const text = await upstream.text();
    res.status(upstream.status);
    try {
      return res.json(JSON.parse(text));
    } catch {
      return res.send(text);
    }
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : 'Upstream connection failed',
    });
  }
}
