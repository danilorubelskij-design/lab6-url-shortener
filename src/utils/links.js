const crypto = require('crypto');

const ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const CODE_LENGTH = 6;
const ALIAS_REGEX = /^[a-zA-Z0-9_-]{3,32}$/;

const RESERVED_CODES = new Set([
  'api',
  'docs',
  'health',
  'favicon.ico',
]);

function generateShortCode(length = CODE_LENGTH) {
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return result;
}

function isValidHttpUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidAlias(value) {
  return typeof value === 'string' && ALIAS_REGEX.test(value);
}

function isReservedCode(code) {
  return RESERVED_CODES.has(code.toLowerCase());
}

function formatLinkRow(row) {
  const baseUrl = (process.env.BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');
  return {
    code: row.code,
    originalUrl: row.original_url,
    shortUrl: `${baseUrl}/${row.code}`,
    clicks: row.clicks,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

module.exports = {
  generateShortCode,
  isValidHttpUrl,
  isValidAlias,
  isReservedCode,
  formatLinkRow,
};
