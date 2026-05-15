// Vercel serverless function: /api/waitlist
// Accepts POST { email } and sends a notification email via Resend
// so we have a record of waitlist signups.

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

  const resendKey = process.env.RESEND_API_KEY;
  const notifyTo = process.env.WAITLIST_NOTIFY_TO || 'hello@keeper.family';

  if (!resendKey) {
    // Misconfigured — still ack to the user so they're not stuck
    console.error('RESEND_API_KEY not set');
    return res.status(200).json({ ok: true, note: 'queued' });
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Keeper Waitlist <onboarding@resend.dev>',
        to: [notifyTo],
        subject: `New waitlist signup: ${email}`,
        html: `
          <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; color: #2C2420;">
            <h1 style="font-size: 24px; color: #4E1F2D; font-weight: normal; margin-bottom: 16px;">New Keeper waitlist signup</h1>
            <p style="font-size: 16px; line-height: 1.6;">
              <strong>${email}</strong> joined the waitlist.
            </p>
            <p style="font-size: 14px; color: #7A6E62; margin-top: 24px;">
              Source: keeper.family · ${new Date().toUTCString()}
            </p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.error('Resend error:', response.status, errBody);
      // Still tell the user it worked — we don't want them stuck if Resend hiccups
      return res.status(200).json({ ok: true });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Waitlist handler error:', err);
    // Soft-fail: user sees success, we'll see error in logs
    return res.status(200).json({ ok: true });
  }
}
