const secret = process.env.AUTH_SECRET;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).send('Method Not Allowed');
  }
  if (!secret) return res.status(500).json({ ok: false, description: 'AUTH_SECRET is not set' });
  const auth = (req.headers['x-auth-secret'] || '') === secret;
  if (!auth) return res.status(401).json({ ok: false, description: 'Unauthorized' });

  const token = req.headers['x-bot-token'];
  if (!token || !/^\d+:[A-Za-z0-9_-]+$/.test(token)) {
    return res.status(400).json({ ok: false, description: 'Bad X-Bot-Token' });
  }

  let tg;
  try {
    tg = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body)
    });
  } catch (e) {
    return res.status(502).json({ ok: false, description: 'Cannot reach Telegram: ' + e.message });
  }

  const body = await tg.json().catch(() => null);
  return res.status(tg.status).json(body);
}
