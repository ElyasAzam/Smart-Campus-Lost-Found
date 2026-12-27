const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Credentials are kept outside PostgreSQL so the existing Prisma schema and user accounts stay untouched.
const file = path.join(__dirname, '../../data/admin-credentials.json');
let cached = null;

function readStored() {
  if (cached) return cached;
  try { cached = JSON.parse(fs.readFileSync(file, 'utf8')); return cached; }
  catch (err) {
    if (err.code !== 'ENOENT') throw err;
    return null;
  }
}

async function getCredentials() {
  const stored = readStored();
  if (stored) return stored;
  const email = String(process.env.ADMIN_EMAIL || 'admin@edu.com').trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || 'admin');
  const passwordHash = process.env.ADMIN_PASSWORD_HASH || await bcrypt.hash(password, 12);
  return { email, passwordHash };
}

async function verify(email, password) {
  const credentials = await getCredentials();
  const emailMatches = String(email || '').trim().toLowerCase() === credentials.email;
  const passwordMatches = await bcrypt.compare(String(password || ''), credentials.passwordHash);
  return emailMatches && passwordMatches;
}

async function update(email, password) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) throw new Error('Enter a valid admin email address.');
  if (typeof password !== 'string' || password.length < 8) throw new Error('New password must be at least 8 characters.');
  const credentials = { email: normalizedEmail, passwordHash: await bcrypt.hash(password, 12) };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temp = `${file}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(credentials, null, 2), { mode: 0o600 });
  fs.renameSync(temp, file);
  cached = credentials;
  return { email: normalizedEmail };
}

module.exports = { verify, update, getEmail: async () => (await getCredentials()).email };
