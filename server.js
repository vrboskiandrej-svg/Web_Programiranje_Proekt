const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const bcrypt = require('bcryptjs');
const session = require('express-session');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Сесии
app.use(session({
    secret: 'gametracker_tajna_kluc_123',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 24 часа траење
}));

// 1. Поврзување со MySQL базата
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Andrej.3', 
    database: 'gametracker'
});

db.connect((err) => {
    if (err) {
        console.error('❌ Грешка при поврзување со MySQL:', err.message);
        return;
    }
    console.log('🚀 Успешно поврзување со MySQL базата!');

    // Креирање табела "users"
    const createUsersTable = `
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(100) UNIQUE NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL
        )
    `;
    db.query(createUsersTable, (err) => {
        if (err) console.error('Грешка при креирање users табела:', err.message);
        else console.log('👤 Табелата "users" е подготведена!');
    });

    // Креирање/Ажурирање табела "games" со user_id
    const createGamesTable = `
        CREATE TABLE IF NOT EXISTS games (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            title VARCHAR(255) NOT NULL,
            genre VARCHAR(100),
            image TEXT,
            regularPrice DECIMAL(10,2),
            salePrice DECIMAL(10,2),
            status VARCHAR(50)
        )
    `;
    db.query(createGamesTable, (err) => {
        if (err) console.error('Грешка при креирање games табела:', err.message);
        else console.log('📋 Табелата "games" е подготведена!');
    });

    // Додај колона user_id во games доколку веќе постоела табелата
    db.query("ALTER TABLE games ADD COLUMN user_id INT", (err) => {
        // Доколку веќе постои колоната, ја игнорираме грешката
    });
});

// --- API РУТИ ЗА АВТЕНТИКАЦИЈА ---

// 1. Регистрација
app.post('/api/register', async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Сите полиња се задолжителни!' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
        
        db.query(sql, [username, email, hashedPassword], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ error: 'Корисничкото име или е-поштата веќе постојат!' });
                }
                return res.status(500).json({ error: 'Грешка во базата' });
            }
            res.json({ message: 'Успешна регистрација!' });
        });
    } catch (error) {
        res.status(500).json({ error: 'Грешка при серверот' });
    }
});

// 2. Најава (Login)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Внеси корисничко име и лозинка!' });
    }

    const sql = 'SELECT * FROM users WHERE username = ?';
    db.query(sql, [username], async (err, results) => {
        if (err || results.length === 0) {
            return res.status(401).json({ error: 'Погрешно корисничко име или лозинка!' });
        }

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ error: 'Погрешно корисничко име или лозинка!' });
        }

        // Зачувај во сесија
        req.session.user = { id: user.id, username: user.username, email: user.email };
        res.json({ message: 'Успешна најава!', user: req.session.user });
    });
});

// 3. Одјава (Logout)
app.post('/api/logout', (req, res) => {
    req.session.destroy(() => {
        res.json({ message: 'Успешна одјава!' });
    });
});

// 4. Проверка на моментално најавен корисник
app.get('/api/me', (req, res) => {
    if (req.session.user) {
        res.json({ loggedIn: true, user: req.session.user });
    } else {
        res.json({ loggedIn: false });
    }
});

// --- API РУТИ ЗА ИГРИ (ВРЗАНИ СО КОРИСНИКОТ) ---

// Земање само на игрите на најавениот корисник
app.get('/api/games', (req, res) => {
    if (!req.session.user) {
        return res.json([]);
    }

    const userId = req.session.user.id;
    db.query('SELECT * FROM games WHERE user_id = ?', [userId], (err, results) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(results);
    });
});

// Додавање игра за најавениот корисник
app.post('/api/games', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Мора да бидете најавени за да додавате игри!' });
    }

    const { title, genre, image, regularPrice, salePrice, status } = req.body;
    const userId = req.session.user.id;

    const sql = `INSERT INTO games (user_id, title, genre, image, regularPrice, salePrice, status) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    
    db.query(sql, [userId, title, genre, image, regularPrice, salePrice, status], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ id: result.insertId, title, genre, image, regularPrice, salePrice, status });
    });
});

// Бришење игра
app.delete('/api/games/:id', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Неовластен пристап!' });
    }

    const id = req.params.id;
    const userId = req.session.user.id;

    db.query('DELETE FROM games WHERE id = ? AND user_id = ?', [id, userId], (err, result) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Играта е избришана' });
    });
});

// Стартување на серверот
app.listen(PORT, () => {
    console.log(`Серверот работи на http://localhost:${PORT}`);
});