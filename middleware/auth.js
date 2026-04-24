function ensureAuthenticated(req, res, next) {
  console.log('Autenticado?', req.isAuthenticated ? req.isAuthenticated() : false);
  console.log('Usuário atual:', req.user);

  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }

  return res.redirect('/');
}

module.exports = { ensureAuthenticated };