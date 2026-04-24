const { upsertGoogleUser, findUserByGoogleId } = require('../lib/userStore');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

function configurePassport() {
  const clientID = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackURL = process.env.GOOGLE_CALLBACK_URL;

  if (!clientID || !clientSecret || !callbackURL) {
    console.warn('Google OAuth não configurado. Preencha o arquivo .env para habilitar o login.');
    return;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID,
        clientSecret,
        callbackURL,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const savedUser = upsertGoogleUser(profile);
          return done(null, savedUser);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  passport.serializeUser((user, done) => {
    done(null, user.googleId);
  });

  passport.deserializeUser((googleId, done) => {
  const user = findUserByGoogleId(googleId);
  console.log('deserialize googleId:', googleId);
  console.log('user found:', user);
  done(null, user || false);
  });

}

module.exports = configurePassport;
