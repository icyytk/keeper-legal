(function () {
  // Fill these in when the app is in the stores. Until then the page says it's coming.
  const APP_STORE_URL = '';
  const GOOGLE_PLAY_URL = '';

  const code = (location.pathname.match(/^\/invite\/([^/]+)/) || [])[1] || '';
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(code)) {
    document.getElementById('invite').hidden = true;
    document.getElementById('broken').hidden = false;
    return;
  }

  const android = /android/i.test(navigator.userAgent);
  const storeUrl = android ? GOOGLE_PLAY_URL : APP_STORE_URL;
  if (storeUrl) {
    const link = document.getElementById('store-link');
    link.href = storeUrl;
    if (android) link.textContent = 'Get Keeper from Google Play';
    link.hidden = false;
    document.getElementById('store-soon').hidden = true;
  }

  document.getElementById('open-link').href = 'keeper://invite/' + code;
  document.getElementById('code').textContent = code;

  document.getElementById('copy').addEventListener('click', async function () {
    const copied = document.getElementById('copied');
    try {
      await navigator.clipboard.writeText(code);
      copied.textContent = 'Copied.';
    } catch (err) {
      copied.textContent = 'Press and hold the code to copy it.';
    }
  });
})();
