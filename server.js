const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Сервирање на сите статички HTML/CSS/JS фајлови
app.use(express.static(path.join(__dirname)));

let games = [
    {
        id: 1,
        title: "Cyberpunk 2077",
        genre: "RPG / Sci-Fi",
        image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600",
        regularPrice: "59.99",
        salePrice: "29.99",
        status: "playing"
    },
    {
        id: 2,
        title: "Elden Ring",
        genre: "Action / RPG",
        image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600",
        regularPrice: "59.99",
        salePrice: "41.99",
        status: "wishlist"
    },
    {
        id: 3,
        title: "Red Dead Redemption 2",
        genre: "Adventure / Open World",
        image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600",
        regularPrice: "59.99",
        salePrice: "19.79",
        status: "completed"
    }
];

// --- REST API RESTFUL ROUTES ---

// 1. GET /api/games - Земање на сите игри
app.get('/api/games', (req, res) => {
    res.json(games);
});

// 2. GET /api/games/:id - Земање поединечна игра
app.get('/api/games/:id', (req, res) => {
    const game = games.find(g => g.id === parseInt(req.params.id));
    if (!game) return res.status(404).json({ message: 'Играта не е пронајдена' });
    res.json(game);
});

// 3. POST /api/games - Додавање нова игра
app.post('/api/games', (req, res) => {
    const newGame = {
        id: games.length + 1,
        title: req.body.title || 'Нова Игра',
        genre: req.body.genre || 'RPG',
        regularPrice: parseFloat(req.body.regularPrice) || 0,
        salePrice: parseFloat(req.body.salePrice) || 0,
        status: req.body.status || 'wishlist'
    };
    games.push(newGame);
    res.status(201).json(newGame);
});

// 4. DELETE /api/games/:id - Бришење на игра
app.delete('/api/games/:id', (req, res) => {
    games = games.filter(g => g.id !== parseInt(req.params.id));
    res.json({ message: 'Играта е успешно избришана' });
});

// Главна домашна рута
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(` Серверот работи на: http://localhost:${PORT}`);
});