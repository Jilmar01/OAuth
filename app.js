const express = require('express');
const session = require('express-session');
const passport = require('passport');
const dotenv = require('dotenv');

dotenv.config();
const courses = require('./routes/courses');
const logsRoutes = require('./routes/logs');

const logger = require('./logger');
const morganMiddleware = require("./logger/morganMiddleware");

require('./auth');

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

app.use(morganMiddleware);

const isLoggedIn = (req, res, next) => {
    req.user ? next() : res.redirect('/login');
}


app.use('/logs', logsRoutes);

app.use('/courses', isLoggedIn, courses);

// Ruta principal
app.get('/', (req, res) => {
    res.render('index');
});

// Ruta de login
app.get('/login', (req, res) => {
    res.render('login');
});

// Ruta para iniciar sesion con google
app.get('/auth/google',
    passport.authenticate('google', { scope: ['profile', 'email'] }),
);

// Ruta de callback despues de autenticar
app.get('/auth/google/callback', (req, res, next) => {
    passport.authenticate('google', (err, user) => {
        if (err) return next(err);
        if (!user) return res.redirect('/');

        req.logIn(user, (loginError) => {
            if (loginError) return next(loginError);

            logger.info(`Usuario ${user.displayName} inicio sesion`);
            res.redirect('/profile');
        });
    })(req, res, next);
});

// Ruta de perfil protegida
app.get('/profile', isLoggedIn, (req, res) => {
    res.render('profile', { user: req.user });
    logger.info(`Usuario ${req.user.displayName} consulto su perfil`);
})

// Ruta para cerrar sesion
app.get('/logout', (req, res) => {
    logger.info(`Usuario ${req.user.displayName} cerro sesion`);
    req.logOut(() => {
        res.redirect('/');
    });
})

// Middleware para manejar rutas no encontradas
app.use((req, res, next) => {
    res.status(404).json('Ruta no encontrada');
    logger.warn(`404 - Ruta no encontrada ${req.originalUrl}`)
});

// Middleware para manejar errores no controlados
app.use((err, req, res, next) => {
    logger.error(`Error no controlado: ${err.message}`);
    res.status(500).send('Error interno de servidor');
}); 

// Iniciar el servidor
app.listen(3000, () => {
    console.log('http://localhost:3000');
    logger.info('Servidor iniciado en http://localhost:3000');
});
