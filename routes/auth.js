const express = require('express');
const bcrypt = require('bcrypt');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createUser, findByEmail, findById, updateUser, deleteUser } = require('../utils/users');
const router = express.Router();

// __dirname correcto
const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    cb(null, unique + '-' + file.originalname.replace(/\s+/g, '_'));
  }
});

const upload = multer({ storage });

// Rutas
router.get('/register', (req, res) => {
  res.render('register', { error: null });
});

router.post('/register', upload.single('avatar'), async (req, res) => {
  const { name, email, password } = req.body;

  if (!email || !password)
    return res.render('register', { error: 'Email y password son requeridos' });

  if (findByEmail(email))
    return res.render('register', { error: 'Email ya registrado' });

  const hash = await bcrypt.hash(password, 10);
  const avatar = req.file ? req.file.filename : null;

  const user = createUser({
    name,
    email,
    passwordHash: hash,
    avatar
  });

  req.session.user = {
    id: user.id,
    email: user.email,
    rol: user.rol,
    name: user.name,
    avatar: user.avatar
  };

  res.redirect('/profile');
});

router.get('/login', (req, res) => {
  res.render('login', { error: null });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const user = findByEmail(email);
  if (!user) return res.render('login', { error: 'Credenciales incorrectas' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.render('login', { error: 'Credenciales incorrectas' });

  req.session.user = {
    id: user.id,
    email: user.email,
    rol: user.rol,
    name: user.name,
    avatar: user.avatar
  };

  res.redirect('/profile');
});

router.post('/login-admin', async (req, res) => {
  const { email, password } = req.body;

  const user = findByEmail(email);
  if (!user || user.rol !== 'admin')
    return res.render('login', { error: 'Credenciales admin incorrectas' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok)
    return res.render('login', { error: 'Credenciales admin incorrectas' });

  req.session.user = {
    id: user.id,
    email: user.email,
    rol: user.rol,
    name: user.name,
    avatar: user.avatar
  };

  res.redirect('/admin');
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

router.get('/profile', (req, res) => {
  if (!req.session.user) return res.redirect('/');
  const user = findById(req.session.user.id);
  res.render('profile', { user, message: null });
});

router.post('/profile', upload.single('avatar'), (req, res) => {
  if (!req.session.user) return res.redirect('/');

  const u = findById(req.session.user.id);
  if (!u) return res.redirect('/');

  if (req.file) {
    if (u.avatar) {
      const old = path.join(uploadDir, u.avatar);
      if (fs.existsSync(old)) fs.unlinkSync(old);
    }
    u.avatar = req.file.filename;
  }

  const name = req.body.name || u.name;

  const updated = updateUser(u.id, { name, avatar: u.avatar });

  req.session.user.name = updated.name;
  req.session.user.avatar = updated.avatar;

  res.render('profile', { user: updated, message: 'Perfil actualizado' });
});

router.post('/delete-account', (req, res) => {
  if (!req.session.user) return res.redirect('/');

  const u = findById(req.session.user.id);
  if (!u) return res.redirect('/');

  if (u.avatar) {
    const file = path.join(uploadDir, u.avatar);
    if (fs.existsSync(file)) fs.unlinkSync(file);
  }

  deleteUser(u.id);

  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;
