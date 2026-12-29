(function () {
  const title = document.getElementById('title');
  const message = document.getElementById('message');
  const button = document.getElementById('unsubscribe');
  const token = new URLSearchParams(location.search).get('t') || '';

  button.addEventListener('click', async function () {
    button.disabled = true;
    try {
      const res = await fetch('/api/unsubscribe?t=' + encodeURIComponent(token), { method: 'POST' });
      if (!res.ok) throw new Error(String(res.status));
      title.textContent = 'You’re off the list';
      message.textContent = 'We’ve deleted your email address.';
      button.hidden = true;
    } catch (err) {
      message.textContent =
        'That didn’t work. Please try again, or email hello@keeper.family and we’ll do it for you.';
      button.disabled = false;
    }
  });
})();
