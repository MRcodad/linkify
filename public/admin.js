const loginView = document.querySelector('#login-view');
const dashboardView = document.querySelector('#dashboard-view');
const loginForm = document.querySelector('#login-form');
const loginError = document.querySelector('#login-error');
const logoutButton = document.querySelector('#logout');
let allLinks = [];

async function api(url, options = {}) {
  const response = await fetch(url, { credentials:'same-origin', ...options, headers:{'Content-Type':'application/json', ...(options.headers || {})} });
  const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Request failed.');
  return data;
}
function showDashboard() {
  loginView.classList.add('hidden'); dashboardView.classList.remove('hidden'); logoutButton.classList.remove('hidden');
  loadDashboard();
}
async function checkSession() {
  try { const data = await api('/api/admin/me'); if (data.authenticated) showDashboard(); } catch {}
}
loginForm.addEventListener('submit', async event => {
  event.preventDefault(); loginError.textContent = '';
  try {
    await api('/api/admin/login', {method:'POST', body:JSON.stringify({username:document.querySelector('#username').value,password:document.querySelector('#password').value})});
    showDashboard();
  } catch (error) { loginError.textContent = error.message; }
});
logoutButton.addEventListener('click', async () => {
  await api('/api/admin/logout', {method:'POST'}).catch(()=>{});
  dashboardView.classList.add('hidden'); loginView.classList.remove('hidden'); logoutButton.classList.add('hidden');
});
document.querySelector('#refresh').addEventListener('click', loadDashboard);
document.querySelector('#search-links').addEventListener('input', renderLinks);

async function loadDashboard() {
  try {
    const [stats, links] = await Promise.all([api('/api/admin/stats'), api('/api/admin/links')]);
    document.querySelector('#stat-links').textContent = stats.totalLinks.toLocaleString();
    document.querySelector('#stat-clicks').textContent = stats.totalClicks.toLocaleString();
    document.querySelector('#stat-active').textContent = stats.activeLinks.toLocaleString();
    document.querySelector('#stat-week').textContent = stats.recentClicks.toLocaleString();
    allLinks = links.links;
    renderLinks();
    document.querySelector('#top-links').innerHTML = stats.topLinks.length ? stats.topLinks.map(link => `<div class="top-item"><b>${escapeHtml(link.code)}</b><span>${link.clicks.toLocaleString()} clicks</span></div>`).join('') : '<p class="muted">No link activity yet.</p>';
  } catch (error) { alert(error.message); }
}
function renderLinks() {
  const query = document.querySelector('#search-links').value.toLowerCase();
  const rows = allLinks.filter(link => `${link.code} ${link.original_url} ${link.title || ''}`.toLowerCase().includes(query));
  const body = document.querySelector('#links-body');
  if (!rows.length) { body.innerHTML = '<tr><td colspan="5" class="empty">No matching links.</td></tr>'; return; }
  body.innerHTML = rows.map(link => {
    const active = Boolean(link.is_active) && (!link.expires_at || new Date(link.expires_at) > new Date());
    return `<tr><td><a href="/${encodeURIComponent(link.code)}" target="_blank" rel="noopener">${escapeHtml(link.code)}</a></td><td class="destination" title="${escapeHtml(link.original_url)}">${escapeHtml(link.original_url)}</td><td>${link.clicks.toLocaleString()}</td><td><span class="status ${active?'':'off'}">${active?'Active':'Disabled'}</span></td><td><div class="actions"><button class="small-button" data-toggle="${link.id}" data-active="${active}">${active?'Disable':'Enable'}</button><button class="small-button" data-delete="${link.id}">Delete</button></div></td></tr>`;
  }).join('');
  body.querySelectorAll('[data-toggle]').forEach(button => button.addEventListener('click', async () => {
    await api(`/api/admin/links/${button.dataset.toggle}`, {method:'PATCH',body:JSON.stringify({active:button.dataset.active !== 'true'})});
    loadDashboard();
  }));
  body.querySelectorAll('[data-delete]').forEach(button => button.addEventListener('click', async () => {
    if (!confirm('Delete this link permanently?')) return;
    await api(`/api/admin/links/${button.dataset.delete}`, {method:'DELETE'});
    loadDashboard();
  }));
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
checkSession();
