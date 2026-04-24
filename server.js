require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const passport = require('passport');

const configurePassport = require('./config/passport');
const { ensureAuthenticated } = require('./middleware/auth');
console.log('ensureAuthenticated =', ensureAuthenticated);
const { ensureDb, listUsers } = require('./lib/userStore');

const app = express();
const PORT = process.env.PORT || 3000;

ensureDb();
configurePassport();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 1000 * 60 * 60 * 4,
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
  res.locals.user = req.user || null;
  res.locals.googleConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_CALLBACK_URL
  );
  next();
});

app.get('/', (req, res) => {
  res.render('home', {
    error: req.query.error || null,
    googleConfigured: res.locals.googleConfigured,
  });
});

app.get('/auth/google', (req, res, next) => {
  if (!res.locals.googleConfigured) {
    return res.redirect('/?error=oauth_nao_configurado');
  }

  return passport.authenticate('google', {
    scope: ['profile', 'email'],
    prompt: 'select_account'
  })(req, res, next);
});

app.get('/auth/google/callback', (req, res, next) => {
  if (!res.locals.googleConfigured) {
    return res.redirect('/?error=oauth_nao_configurado');
  }

  return passport.authenticate('google', {
    failureRedirect: '/?error=acesso_negado',
  })(req, res, next);
}, (req, res) => {
  res.redirect('/dashboard');
});

app.get('/dashboard', ensureAuthenticated, (req, res) => {
  console.log('Entrou na rota /dashboard');
  console.log('req.user na /dashboard:', req.user);
  res.render('dashboard', { user: req.user });
});

app.get('/usuarios', ensureAuthenticated, (req, res) => {
  const users = listUsers();
  console.log('Entrou na rota /usuarios');
  console.log('req.user na /usuarios:', req.user);
  console.log('users na /usuarios:', users);
  res.render('users', { user: req.user, users });
});

app.get('/me', ensureAuthenticated, (req, res) => {
  res.render('me', { user: req.user });
});

app.get('/api/me', ensureAuthenticated, (req, res) => {
  res.json({
    authenticated: true,
    user: {
      id: req.user.id,
      googleId: req.user.googleId,
      name: req.user.name,
      email: req.user.email,
      picture: req.user.picture,
    },
  });
});

app.get('/logout', (req, res, next) => {
  req.logout((error) => {
    if (error) {
      return next(error);
    }

    req.session.destroy(() => {
      res.clearCookie('connect.sid');
      res.redirect('/');
    });
  });
});

app.use((req, res) => {
  res.status(404).render('404');
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado em http://localhost:${PORT}`);
});