require('dotenv').config();
const express = require('express');
const path = require('path');
const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use((req, res, next) => { res.locals.apiBase = process.env.API_BASE_URL || 'http://localhost:5000/api'; next(); });
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => res.render('index', { page: 'home' }));
app.get('/browse', (req, res) => res.render('browse', { page: 'browse' }));
app.get('/submit', (req, res) => res.render('submit', { page: 'submit' }));
app.get('/login', (req, res) => res.render('auth', { page: 'login' }));
app.get('/register', (req, res) => res.render('auth', { page: 'register' }));
app.get('/dashboard', (req, res) => res.render('dashboard', { page: 'dashboard' }));
app.get('/about', (req, res) => res.render('about', { page: 'about' }));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Frontend running at http://localhost:${port}`));
