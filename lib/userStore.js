const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DB_DIR, 'users.json');

function ensureDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: [] }, null, 2), 'utf-8');
  }
}

function readDb() {
  ensureDb();

  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(content || '{"users": []}');
    return Array.isArray(parsed.users) ? parsed : { users: [] };
  } catch (error) {
    return { users: [] };
  }
}

function writeDb(data) {
  ensureDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function findUserByGoogleId(googleId) {
  const db = readDb();
  return db.users.find((user) => user.googleId === googleId) || null;
}

function upsertGoogleUser(profile) {
  const db = readDb();
  const now = new Date().toISOString();

  const normalizedUser = {
    googleId: profile.id,
    name: profile.displayName || '',
    email: profile.emails?.[0]?.value || '',
    picture: profile.photos?.[0]?.value || '',
  };

  const existingIndex = db.users.findIndex((user) => user.googleId === normalizedUser.googleId);

  const nextId =
    db.users.length > 0
      ? Math.max(...db.users.map((user) => Number(user.id) || 0)) + 1
      : 1;

  if (existingIndex >= 0) {
    const existingUser = db.users[existingIndex];

    const updatedUser = {
      id: existingUser.id || nextId,
      ...existingUser,
      ...normalizedUser,
      lastLoginAt: now,
      loginCount: Number(existingUser.loginCount || 0) + 1,
      createdAt: existingUser.createdAt || now,
    };

    db.users[existingIndex] = updatedUser;
    writeDb(db);
    return updatedUser;
  }

  const newUser = {
    id: nextId,
    ...normalizedUser,
    createdAt: now,
    lastLoginAt: now,
    loginCount: 1,
  };

  db.users.push(newUser);
  writeDb(db);
  return newUser;
}

function listUsers() {
  const db = readDb();
  return [...db.users].sort((a, b) => {
    const aTime = new Date(a.lastLoginAt || a.createdAt || 0).getTime();
    const bTime = new Date(b.lastLoginAt || b.createdAt || 0).getTime();
    return bTime - aTime;
  });
}

module.exports = {
  ensureDb,
  findUserByGoogleId,
  upsertGoogleUser,
  listUsers,
};
