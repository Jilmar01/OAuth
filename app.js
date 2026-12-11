import express from 'express';
import session from 'express-session';
import passport from 'passport';

import 'dotenv/config';

const app = express();

app.set('view engine', 'ejs');

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

app.use(passport.initialize());

app.use(passport.session());

app.use(express.static('views'));

const isLoggedIn = (req, res, next) => {
    req.user ? next() : res.redirect('/');
}

// Ruta principal
app.get('/', (req, res) => {
    res.render('index');
});

// Ruta para iniciar sesion con google
app.get('/auth/google', passport.authenticate('google', { scope: ['profile, email'] }));

// Ruta de callback despues de autenticar
app.get('/auth/google/callback',
    passport.authenticate('google', {
        failureRedirect: '/',
        successRedirect: '/profile'
    })
);

// Ruta de perfil protegida
app.get('/profile', isLoggedIn, (req, res) => {
    res.render('profile', { user: req.user });
})

// Ruta para cerrar sesion
app.get('/logout', (req, res) => {
    req.logOut(() => {
        res.redirect('/');
    });
})

// Iniciar el servidor
app.listen(3000, () => {
    console.log('http://localhost:3000');
});
