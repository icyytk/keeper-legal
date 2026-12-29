(function () {
  const form = document.getElementById('waitlist-form');
  const input = document.getElementById('email-input');
  const button = document.getElementById('waitlist-submit');
  const feedback = document.getElementById('waitlist-feedback');

  function fail(message) {
    feedback.textContent = message;
    button.disabled = false;
    button.textContent = 'Join the waitlist';
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const email = input.value.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fail('Please check your email address.');
      input.focus();
      return;
    }

    button.disabled = true;
    button.textContent = 'Adding you…';
    feedback.textContent = '';

    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        form.hidden = true;
        feedback.textContent = 'You’re on the list. We’ll write when Keeper is ready.';
        return;
      }
      const data = await res.json().catch(function () { return {}; });
      fail(data.error || 'Something went wrong. Please try again.');
    } catch (err) {
      fail('We couldn’t reach Keeper. Please check your connection and try again.');
    }
  });
})();
