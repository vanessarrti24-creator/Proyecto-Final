import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

const dbFile = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'data', 'users.json');

function ensure() {
  const dir = path.dirname(dbFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(dbFile)) fs.writeFileSync(dbFile, JSON.stringify([]));
}

export function getAllUsers() {
  ensure();
  const raw = fs.readFileSync(dbFile);
  return JSON.parse(raw.toString());
}

export function findByEmail(email) {
  const users = getAllUsers();
  return users.find(u => u.email === email);
}

export function findById(id) {
  const users = getAllUsers();
  return users.find(u => u.id === id);
}

export function createUser({name, email, passwordHash, rol='usuario', avatar=null}) {
  const users = getAllUsers();
  const id = uuidv4();
  const user = { id, name, email, passwordHash, rol, avatar };
  users.push(user);
  fs.writeFileSync(dbFile, JSON.stringify(users, null, 2));
  return user;
}

export function updateUser(id, patch) {
  const users = getAllUsers();
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...patch };
  fs.writeFileSync(dbFile, JSON.stringify(users, null, 2));
  return users[idx];
}

export function deleteUser(id) {
  const users = getAllUsers();
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return false;
  const [removed] = users.splice(idx, 1);
  fs.writeFileSync(dbFile, JSON.stringify(users, null, 2));
  return removed;
}
