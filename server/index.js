const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;
const MIN_ELAPSED_MS = 3000;
const LOADED_AT_PLACEHOLDER = '__CONTACT_LOADED_AT__';
const FORM_TOKEN_PLACEHOLDER = '__CONTACT_FORM_TOKEN__';
const CONTACT_TEMPLATE_PATH = path.join(__dirname, '..', 'public', 'contact.html');

// Signs the load timestamp embedded in the contact page. The HMAC stops a
// client from inventing or editing that timestamp. It does not stop replay
// of a captured timestamp and signature.
//
// Set FORM_TIMING_SECRET anywhere more than one process serves the site, and
// in any deployment that restarts while visitors may still have the page open.
// When the variable is missing or empty, a random secret is created for this
// process only. A restart replaces it, so a contact page already open fails
// the signature check and that submission is silently dropped. Other processes
// do not accept signatures from this process's fallback secret.
const configuredTimingSecret = process.env.FORM_TIMING_SECRET;
const TIMING_SECRET = configuredTimingSecret
  ? configuredTimingSecret
  : crypto.randomBytes(32).toString('hex');

if (!configuredTimingSecret) {
  console.warn(
    '[contact] FORM_TIMING_SECRET is not set. Using a random process-local secret. ' +
      'Restarting the server invalidates contact pages that are already open, ' +
      'and those submissions are silently dropped.'
  );
}

const contactTemplate = fs.readFileSync(CONTACT_TEMPLATE_PATH, 'utf8');

if (
  !contactTemplate.includes(LOADED_AT_PLACEHOLDER) ||
  !contactTemplate.includes(FORM_TOKEN_PLACEHOLDER)
) {
  throw new Error('contact.html is missing contact timing placeholders');
}

function signLoadedAt(loadedAt) {
  return crypto.createHmac('sha256', TIMING_SECRET).update(String(loadedAt)).digest('hex');
}

function signaturesMatch(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') return false;

  const providedBuf = Buffer.from(provided, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (providedBuf.length === 0 || providedBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

function honeypotTripped(body) {
  if (!Object.prototype.hasOwnProperty.call(body, 'calico_hp')) return false;

  const value = body.calico_hp;
  if (typeof value !== 'string') return true;
  return value.trim() !== '';
}

function timingTripped(body, now) {
  const loadedAtRaw = body.loadedAt;
  const token = body.formToken;

  if (typeof loadedAtRaw !== 'string' || !/^\d+$/.test(loadedAtRaw)) return true;
  if (typeof token !== 'string') return true;

  const loadedAt = Number(loadedAtRaw);
  if (!Number.isSafeInteger(loadedAt)) return true;
  if (!signaturesMatch(token, signLoadedAt(loadedAtRaw))) return true;
  if (now - loadedAt < MIN_ELAPSED_MS) return true;

  return false;
}

function isSpamSubmission(body, now = Date.now()) {
  const record = body !== null && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const honeypot = honeypotTripped(record);
  const timing = timingTripped(record, now);
  return honeypot || timing;
}

function renderContactPage() {
  const loadedAt = String(Date.now());
  return contactTemplate
    .replaceAll(LOADED_AT_PLACEHOLDER, loadedAt)
    .replaceAll(FORM_TOKEN_PLACEHOLDER, signLoadedAt(loadedAt));
}

function isContactPageRequest(urlPath) {
  if (typeof urlPath !== 'string') return false;

  // express.static decodes the URL before looking up public/contact.html.
  // Match that decoding, then ignore case, so an encoded or differently cased
  // path cannot fall through and receive the file without a timestamp.
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch (err) {
    return false;
  }

  if (decoded.includes('\0')) return false;

  let normalized;
  try {
    normalized = path.posix.normalize(decoded).toLowerCase();
  } catch (err) {
    return false;
  }

  return normalized === '/contact' || normalized === '/contact.html';
}

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (!isContactPageRequest(req.path)) return next();

  res.set('Cache-Control', 'no-store');
  res.type('html');
  if (req.method === 'HEAD') return res.end();
  res.send(renderContactPage());
});

app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

app.post('/contact', (req, res) => {
  if (isSpamSubmission(req.body)) {
    return res.json({ ok: true });
  }

  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Calico Media site running at http://localhost:${PORT}`);
  });
}

module.exports = {
  app,
  isSpamSubmission,
  signLoadedAt,
  MIN_ELAPSED_MS,
};
