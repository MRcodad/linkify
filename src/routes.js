const express = require('express');
const crypto = require('node:crypto');
const QRCode = require('qrcode');
const db = require('./db');
const { safeUrl, randomCode, validCode, isExpired } = require('./security');

const router = express.Router();
const insertLink = db.prepare(`
  INSERT INTO links (code, original_url, title, expires_at)
  VALUES (@code, @original_url, @title, @expires_at)
`);
const findByCode = db.prepare('SELECT * FROM links WHERE code = ?');

function requireAuth(req, res, next) {
  if (req.session && req.session.authenticated) return next();
  return res.status(401).json({ error: 'Authentication required.' });
}

function baseUrl(req) {
  return (process.env.BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
}

router.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Linkify', timestamp: new Date().toISOString() });
});

router.post('/api/links', (req, res) => {
  const originalUrl = safeUrl(req.body.url);
  if (!originalUrl) return res.status(400).json({ error: 'Enter a valid HTTP or HTTPS URL.' });

  const requestedCode = (req.body.customCode || '').trim();
  const code = requestedCode || randomCode(7);
  if (!validCode(code)) return res.status(400).json({ error: 'Custom alias must be 3–32 letters, numbers, _ or -.' });

  const title = typeof req.body.title === 'string' ? req.body.title.trim().slice(0, 100) : '';
  let expiresAt = null;
  if (req.body.expiresAt) {
    const date = new Date(req.body.expiresAt);
    if (!Number.isFinite(date.getTime()) || date.getTime() <= Date.now()) {
      return res.status(400).json({ error: 'Expiration must be a future date.' });
    }
    expiresAt = date.toISOString();
  }

  try {
    insertLink.run({ code, original_url: originalUrl, title: title || null, expires_at: expiresAt });
    return res.status(201).json({ code, shortUrl: `${baseUrl(req)}/${code}`, originalUrl, expiresAt });
  } catch (error) {
    if (String(error.code).includes('SQLITE_CONSTRAINT')) {
      return res.status(409).json({ error: 'That custom alias is already taken. Try another one.' });
    }
    console.error(error);
    return res.status(500).json({ error: 'Could not create link.' });
  }
});

router.get('/api/links/:code/qr', async (req, res) => {
  const link = findByCode.get(req.params.code);
  if (!link || !link.is_active || isExpired(link.expires_at)) return res.status(404).json({ error: 'Link not found.' });
  try {
    const png = await QRCode.toBuffer(`${baseUrl(req)}/${link.code}`, { type: 'png', width: 480, margin: 2 });
    res.type('png').send(png);
  } catch {
    res.status(500).json({ error: 'Could not generate QR code.' });
  }
});

router.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body || {};
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPassword || typeof username !== 'string' || typeof password !== 'string') {
    return res.status(503).json({ error: 'Admin credentials are not configured.' });
  }
  const userOk = username === expectedUser;
  const submitted = Buffer.from(password);
  const expected = Buffer.from(expectedPassword);
  const passOk = submitted.length === expected.length && crypto.timingSafeEqual(submitted, expected);
  if (!userOk || !passOk) return res.status(401).json({ error: 'Invalid username or password.' });
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ error: 'Could not start session.' });
    req.session.authenticated = true;
    req.session.username = expectedUser;
    res.json({ ok: true });
  });
});

router.post('/api/admin/logout', requireAuth, (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('linkify.sid');
    res.json({ ok: true });
  });
});

router.get('/api/admin/me', (req, res) => {
  res.json({ authenticated: Boolean(req.session && req.session.authenticated) });
});

router.get('/api/admin/stats', requireAuth, (req, res) => {
  const totalLinks = db.prepare('SELECT COUNT(*) AS count FROM links').get().count;
  const totalClicks = db.prepare('SELECT COALESCE(SUM(clicks), 0) AS count FROM links').get().count;
  const activeLinks = db.prepare("SELECT COUNT(*) AS count FROM links WHERE is_active = 1 AND (expires_at IS NULL OR expires_at > datetime('now'))").get().count;
  const recentClicks = db.prepare("SELECT COUNT(*) AS count FROM clicks WHERE clicked_at >= datetime('now', '-7 days')").get().count;
  const topLinks = db.prepare('SELECT code, original_url, clicks, created_at FROM links ORDER BY clicks DESC LIMIT 5').all();
  const daily = db.prepare(`
    SELECT date(clicked_at) AS day, COUNT(*) AS clicks
    FROM clicks WHERE clicked_at >= datetime('now', '-6 days')
    GROUP BY date(clicked_at) ORDER BY day ASC
  `).all();
  res.json({ totalLinks, totalClicks, activeLinks, recentClicks, topLinks, daily });
});

router.get('/api/admin/links', requireAuth, (req, res) => {
  const q = `%${String(req.query.q || '').slice(0, 100)}%`;
  const links = db.prepare(`
    SELECT id, code, original_url, title, clicks, created_at, expires_at, is_active
    FROM links
    WHERE code LIKE ? OR original_url LIKE ? OR COALESCE(title, '') LIKE ?
    ORDER BY created_at DESC LIMIT 200
  `).all(q, q, q);
  res.json({ links });
});

router.patch('/api/admin/links/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid link ID.' });
  const active = req.body.active === true ? 1 : req.body.active === false ? 0 : null;
  if (active === null) return res.status(400).json({ error: 'Provide active: true or false.' });
  const result = db.prepare('UPDATE links SET is_active = ? WHERE id = ?').run(active, id);
  if (!result.changes) return res.status(404).json({ error: 'Link not found.' });
  res.json({ ok: true });
});

router.delete('/api/admin/links/:id', requireAuth, (req, res) => {
  const result = db.prepare('DELETE FROM links WHERE id = ?').run(Number(req.params.id));
  if (!result.changes) return res.status(404).json({ error: 'Link not found.' });
  res.json({ ok: true });
});

router.get('/:code', (req, res, next) => {
  if (req.params.code === 'favicon.ico') return next();
  const link = findByCode.get(req.params.code);
  if (!link) return next();
  if (!link.is_active || isExpired(link.expires_at)) {
    return res.status(410).sendFile('expired.html', { root: 'public' });
  }
  db.prepare('UPDATE links SET clicks = clicks + 1 WHERE id = ?').run(link.id);
  db.prepare(`
    INSERT INTO clicks (link_id, referrer, user_agent)
    VALUES (?, ?, ?)
  `).run(link.id, String(req.get('referer') || '').slice(0, 1000), String(req.get('user-agent') || '').slice(0, 500));
  return res.redirect(302, link.original_url);
});

module.exports = router;
