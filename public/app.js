const form = document.querySelector('#shorten-form');
const result = document.querySelector('#result');
const button = document.querySelector('#submit-btn');
document.querySelector('#year').textContent = new Date().getFullYear();

function showError(message) {
  result.classList.remove('hidden');
  result.innerHTML = `<strong style="color:#ff8798">Something needs attention</strong><span>${escapeHtml(message)}</span>`;
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  button.disabled = true;
  button.textContent = 'Creating…';
  result.classList.add('hidden');
  const payload = {
    url: document.querySelector('#url').value.trim(),
    customCode: document.querySelector('#custom-code').value.trim(),
    title: document.querySelector('#title').value.trim(),
    expiresAt: document.querySelector('#expires').value ? new Date(document.querySelector('#expires').value).toISOString() : null
  };
  try {
    const response = await fetch('/api/links', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to create link.');
    result.classList.remove('hidden');
    result.innerHTML = `<strong>Your short link is ready</strong><div class="result-line"><a id="created-link" href="${escapeHtml(data.shortUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.shortUrl)}</a><button id="copy-link" type="button">Copy link</button></div><div class="qr-row"><img src="/api/links/${encodeURIComponent(data.code)}/qr" alt="QR code for your short link"><a href="/api/links/${encodeURIComponent(data.code)}/qr" download="linkify-${escapeHtml(data.code)}.png">Download QR code ↓</a></div>`;
    document.querySelector('#copy-link').addEventListener('click', async () => {
      await navigator.clipboard.writeText(data.shortUrl);
      document.querySelector('#copy-link').textContent = 'Copied!';
    });
  } catch (error) {
    showError(error.message);
  } finally {
    button.disabled = false;
    button.innerHTML = 'Shorten link <span>→</span>';
  }
});
