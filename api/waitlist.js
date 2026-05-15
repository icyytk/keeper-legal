// Vercel serverless function: /api/waitlist
// Inserts the email into the public.waitlist table in Supabase.
// The table has open INSERT for the anon role but no SELECT policy,
// so only the dashboard / service_role can read signups.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body || {};
  const email = (body.email || '').trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Valid email required' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Supabase env vars missing');
    return res.status(500).json({ error: 'Server misconfigured' });
  }

  const userAgent = (req.headers['user-agent'] || '').slice(0, 500);

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/waitlist`, {
      method: 'POST',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal',
      },
      body: JSON.stringify({
        email,
        source: 'keeper.family',
        user_agent: userAgent,
      }),
    });

    if (response.status === 201 || response.status === 200) {
      return res.status(200).json({ ok: true });
    }

    // Duplicate email — already on the list. Treat as success from user perspective.
    if (response.status === 409) {
      return res.status(200).json({ ok: true, note: 'already_subscribed' });
    }

    const errBody = await response.text();
    console.error('Supabase insert failed:', response.status, errBody);
    return res.status(500).json({ error: 'Could not save your email. Try again or email hello@keeper.family.' });
  } catch (err) {
    console.error('Waitlist handler error:', err);
    return res.status(500).json({ error: 'Network error. Email hello@keeper.family instead.' });
  }
}
