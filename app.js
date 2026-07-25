document.addEventListener('DOMContentLoaded', () => {
    // 1. ЗА ПОЧЕТНАТА СТРАНА (index.html)
    const gamesListContainer = document.getElementById('games-list');
    if (gamesListContainer) {
        fetchGames();
    }

    // 2. ЗА СТРАНАТА ЗА ПРЕБАРУВАЊЕ (add-game.html)
    const searchApiBtn = document.getElementById('searchApiBtn');
    if (searchApiBtn) {
        searchApiBtn.addEventListener('click', () => {
            const query = document.getElementById('searchApiInput').value;
            if (query.trim() !== '') {
                searchGamesFromAPI(query);
            }
        });
    }
});

// --- ЛОГИКА ЗА ПОЧЕТНАТА СТРАНА ---
async function fetchGames() {
    try {
        const response = await fetch('/api/games');
        const games = await response.json();
        renderGames(games);
    } catch (error) {
        console.error('Грешка при превлекување игри:', error);
    }
}

function renderGames(games) {
    const container = document.getElementById('games-list');
    if (!container) return;

    container.innerHTML = ''; 

    games.forEach(game => {
        const imageUrl = game.image || 'https://via.placeholder.com/600x300?text=Nema+Slika';

        const cardHtml = `
            <div class="col-md-4 mb-4" id="game-card-${game.id}">
                <div class="card h-100 bg-secondary bg-opacity-25 border-secondary text-light shadow">
                    <img src="${imageUrl}" class="card-img-top" alt="${game.title}" style="height: 200px; object-fit: cover;">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h5 class="card-title fw-bold text-info">${game.title}</h5>
                            <span class="badge bg-primary">${game.genre}</span>
                        </div>
                        <div class="mt-auto">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <div>
                                    <span class="fs-5 fw-bold text-success">${game.salePrice}€</span>
                                </div>
                            </div>
                            <div class="d-grid gap-2">
                                <button onclick="deleteGame(${game.id})" class="btn btn-outline-danger btn-sm">🗑️ Избриши</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += cardHtml;
    });
}

async function deleteGame(id) {
    if (!confirm('Дали сте сигурни дека сакате да ја избришете оваа игра?')) return;
    try {
        const response = await fetch(`/api/games/${id}`, { method: 'DELETE' });
        if (response.ok) {
            const card = document.getElementById(`game-card-${id}`);
            if (card) card.remove();
        }
    } catch (error) {
        console.error('Грешка при бришење:', error);
    }
}

// --- ЛОГИКА ЗА CHEAPSHARK API (ПРЕБАРУВАЊЕ) ---
async function searchGamesFromAPI(query) {
    const resultsContainer = document.getElementById('api-results-list');
    // Покажи порака дека се вчитува
    resultsContainer.innerHTML = '<div class="text-center w-100 my-4"><div class="spinner-border text-info" role="status"></div><p class="mt-2 text-secondary">Пребарувам во базата...</p></div>';

    try {
        // Ова е магијата! Го прашуваме вистинскиот CheapShark сервер
        const response = await fetch(`https://www.cheapshark.com/api/1.0/games?title=${query}&limit=6`);
        const games = await response.json();
        
        renderAPIResults(games);
    } catch (error) {
        console.error('Грешка при API:', error);
        resultsContainer.innerHTML = '<p class="text-danger text-center w-100">Имаше проблем со серверот за пребарување.</p>';
    }
}

function renderAPIResults(games) {
    const container = document.getElementById('api-results-list');
    container.innerHTML = '';

    if (games.length === 0) {
        container.innerHTML = '<p class="text-warning text-center w-100">Не се пронајдени игри со тоа име. Пробај друго име.</p>';
        return;
    }

    games.forEach(game => {
        // Cheapshark ни враќа: game.external (име), game.thumb (слика), game.cheapest (цена)
        const cardHtml = `
            <div class="col-md-4 mb-4">
                <div class="card h-100 bg-dark border-info text-light shadow-lg">
                    <img src="${game.thumb}" class="card-img-top p-2" alt="${game.external}" style="height: 150px; object-fit: contain; background: #222;">
                    <div class="card-body d-flex flex-column text-center">
                        <h6 class="card-title fw-bold text-light mb-3">${game.external}</h6>
                        <p class="text-success fw-bold fs-5 mb-4">${game.cheapest} €</p>
                        
                        <button onclick="saveGameToBackend('${game.external.replace(/'/g, "\\'")}', '${game.thumb}', '${game.cheapest}')" class="btn btn-info w-100 mt-auto fw-bold text-dark">
                            + Додај во колекција
                        </button>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += cardHtml;
    });
}

// Функција за праќање на играта од API-то кон нашиот локален сервер (бекенд)
async function saveGameToBackend(title, image, price) {
    const newGame = {
        title: title,
        genre: "API Резултат", // По default ставаме нешто
        image: image,
        regularPrice: price,
        salePrice: price,
        status: "wishlist"
    };

    try {
        const response = await fetch('/api/games', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newGame)
        });

        if (response.ok) {
            alert(`Играта ${title} е успешно додадена во твојата колекција!`);
            window.location.href = 'index.html'; // Те враќа на почетната
        }
    } catch (error) {
        console.error('Грешка при зачувување:', error);
    }
}