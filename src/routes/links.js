const express = require('express');
const db = require('../db');
const {
  generateShortCode,
  isValidHttpUrl,
  isValidAlias,
  isReservedCode,
  formatLinkRow,
} = require('../utils/links');

const router = express.Router();
const MAX_GENERATION_ATTEMPTS = 5;

// GET /api/links — список усіх посилань
router.get('/', async (req, res) => {
  const rows = await db.any(
    'SELECT code, original_url, clicks, created_at FROM links ORDER BY created_at DESC'
  );
  res.status(200).json(rows.map(formatLinkRow));
});

// POST /api/links — створити коротке посилання
router.post('/', async (req, res) => {
  const { originalUrl, alias } = req.body || {};

  if (!isValidHttpUrl(originalUrl)) {
    return res.status(400).json({
      error: 'Invalid originalUrl; must be a valid http or https URL',
    });
  }

  // Варіант 1: користувач запропонував власний alias
  if (alias !== undefined) {
    if (!isValidAlias(alias)) {
      return res.status(400).json({
        error: 'Invalid alias; must be 3-32 characters (letters, digits, _ or -)',
      });
    }

    if (isReservedCode(alias)) {
      return res.status(409).json({
        error: 'Alias is reserved by the system',
      });
    }

    try {
      const row = await db.one(
        'INSERT INTO links (code, original_url) VALUES ($1, $2) RETURNING code, original_url, clicks, created_at',
        [alias, originalUrl]
      );
      const link = formatLinkRow(row);
      return res.status(201).location(`/api/links/${link.code}`).json(link);
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({ error: 'Alias is already in use' });
      }
      throw err;
    }
  }

  // Варіант 2: автоматична генерація коду з обробкою можливих колізій
  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
    const code = generateShortCode();
    if (isReservedCode(code)) {
      continue;
    }

    try {
      const row = await db.one(
        'INSERT INTO links (code, original_url) VALUES ($1, $2) RETURNING code, original_url, clicks, created_at',
        [code, originalUrl]
      );
      const link = formatLinkRow(row);
      return res.status(201).location(`/api/links/${link.code}`).json(link);
    } catch (err) {
      if (err.code === '23505') {
        continue;
      }
      throw err;
    }
  }

  return res.status(500).json({ error: 'Failed to generate a unique short code' });
});

// GET /api/links/:code — інформація про одне посилання
router.get('/:code', async (req, res) => {
  const row = await db.oneOrNone(
    'SELECT code, original_url, clicks, created_at FROM links WHERE code = $1',
    [req.params.code]
  );

  if (!row) {
    return res.status(404).json({ error: 'Short link not found' });
  }

  return res.status(200).json(formatLinkRow(row));
});

// PATCH /api/links/:code — змінити оригінальну адресу
router.patch('/:code', async (req, res) => {
  const { originalUrl } = req.body || {};

  if (!isValidHttpUrl(originalUrl)) {
    return res.status(400).json({
      error: 'Invalid originalUrl; must be a valid http or https URL',
    });
  }

  const row = await db.oneOrNone(
    'UPDATE links SET original_url = $1 WHERE code = $2 RETURNING code, original_url, clicks, created_at',
    [originalUrl, req.params.code]
  );

  if (!row) {
    return res.status(404).json({ error: 'Short link not found' });
  }

  return res.status(200).json(formatLinkRow(row));
});

// DELETE /api/links/:code — видалити посилання
router.delete('/:code', async (req, res) => {
  const row = await db.oneOrNone(
    'DELETE FROM links WHERE code = $1 RETURNING code',
    [req.params.code]
  );

  if (!row) {
    return res.status(404).json({ error: 'Short link not found' });
  }

  return res.status(204).end();
});

module.exports = router;
