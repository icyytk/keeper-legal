// Vercel serverless function: /api/unsubscribe?t=<code from the email>
// Deletes that address from public.waitlist. Mail apps call this directly for
// their own Unsubscribe button (List-Unsubscribe-Post), and /unsubscribe calls
// it for the link. It only answers POST, because mail scanners open links.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = String(req.query.t || '');
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token)) {
    return res.status(400).json({ error: 'This link is incomplete' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Supabase env vars missing');
    return res.status(500).json({ error: 'Server misconfigured' });
  }

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/waitlist_unsubscribe`, {
      method: 'POST',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_token: token }),
    });
    if (response.ok) return res.status(200).json({ ok: true });
    console.error('Unsubscribe failed:', response.status, await response.text());
  } catch (err) {
    console.error('Unsubscribe handler error:', err);
  }
  return res.status(500).json({ error: 'Could not unsubscribe' });
}
