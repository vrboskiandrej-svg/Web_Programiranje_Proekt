document.addEventListener('DOMContentLoaded', () => {
    // 1. ЗА СТРАНАТА ЗА ПРЕБАРУВАЊЕ / ПОЧЕТНА (index.html)
    const searchApiBtn = document.getElementById('searchApiBtn');
    if (searchApiBtn) {
        // Автоматски вчитај ги топ попустите во моментот штом се отвори страната
        loadTopDeals();

        searchApiBtn.addEventListener('click', () => {
            const query = document.getElementById('searchApiInput').value;
            if (query.trim() !== '') {
                searchGamesFromAPI(query);
            }
        });
    }

    // 2. ЗА МОЈА КОЛЕКЦИЈА (library.html)
    const gamesListContainer = document.getElementById('games-list');
    if (gamesListContainer) {
        fetchGames();
    }

    // 3. ЗА СТРАНАТА ЗА ДЕТАЛИ (game-details.html)
    const gameDetailsContent = document.getElementById('game-details-content');
    if (gameDetailsContent) {
        loadGameDetails();
    }
});

// --- АВТОМАТСКО ВЧИТУВАЊЕ ТОП ПОПУСТИ НА ПОЧЕТНАТА ---
async function loadTopDeals() {
    const resultsContainer = document.getElementById('api-results-list');
    resultsContainer.innerHTML = '<div class="text-center w-100 my-5"><div class="spinner-border text-info" role="status"></div><p class="mt-2 text-secondary">Ги вчитувам најдобрите попусти...</p></div>';

    try {
        const response = await fetch('https://www.cheapshark.com/api/1.0/deals?pageSize=6');
        const deals = await response.json();
        renderDealsResults(deals);
    } catch (error) {
        console.error(error);
        resultsContainer.innerHTML = '<p class="text-danger text-center w-100">Грешка при вчитување попусти.</p>';
    }
}

function renderDealsResults(deals) {
    const container = document.getElementById('api-results-list');
    container.innerHTML = '';

    deals.forEach(deal => {
        const cardHtml = `
            <div class="col-md-4 mb-4">
                <div class="card h-100 custom-card text-light">
                    <img src="${deal.thumb}" class="card-img-top p-3" alt="${deal.title}" style="height: 160px; object-fit: contain;">
                    <div class="card-body d-flex flex-column text-center">
                        <h6 class="card-title fw-bold text-light mb-3">${deal.title}</h6>
                        <div class="mb-3">
                            <span class="text-secondary text-decoration-line-through me-2">${deal.normalPrice}€</span>
                            <span class="text-success fw-bold fs-4">${deal.salePrice}€</span>
                        </div>
                        
                        <div class="mt-auto d-flex flex-column gap-2">
                            <a href="game-details.html?id=${deal.gameID}" class="btn btn-outline-info btn-sm">Погледни Продавници</a>
                            <button onclick="saveGameToBackend('${deal.title.replace(/'/g, "\\'")}', '${deal.thumb}', '${deal.salePrice}')" class="btn btn-gradient btn-sm fw-bold">
                                + Додај во колекција
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += cardHtml;
    });
}

// --- ПРЕБАРУВАЊЕ СПОРЕД ИМЕ ---
async function searchGamesFromAPI(query) {
    const resultsContainer = document.getElementById('api-results-list');
    const resultsTitle = document.getElementById('results-title');
    if (resultsTitle) resultsTitle.innerText = `🔍 Резултати за: "${query}"`;

    resultsContainer.innerHTML = '<div class="text-center w-100 my-5"><div class="spinner-border text-info" role="status"></div><p class="mt-2 text-secondary">Пребарувам...</p></div>';

    try {
        const response = await fetch(`https://www.cheapshark.com/api/1.0/games?title=${query}&limit=6`);
        const games = await response.json();
        renderAPIResults(games);
    } catch (error) {
        console.error(error);
        resultsContainer.innerHTML = '<p class="text-danger text-center w-100">Грешка при пребарување.</p>';
    }
}

function renderAPIResults(games) {
    const container = document.getElementById('api-results-list');
    container.innerHTML = '';

    if (games.length === 0) {
        container.innerHTML = '<p class="text-warning text-center w-100">Не се пронајдени игри со тоа име.</p>';
        return;
    }

    games.forEach(game => {
        const cardHtml = `
            <div class="col-md-4 mb-4">
                <div class="card h-100 custom-card text-light">
                    <img src="${game.thumb}" class="card-img-top p-3" alt="${game.external}" style="height: 160px; object-fit: contain;">
                    <div class="card-body d-flex flex-column text-center">
                        <h6 class="card-title fw-bold text-light mb-3">${game.external}</h6>
                        <p class="text-success fw-bold fs-4 mb-3">${game.cheapest} €</p>
                        
                        <div class="mt-auto d-flex flex-column gap-2">
                            <a href="game-details.html?id=${game.gameID}" class="btn btn-outline-info btn-sm">Погледни Продавници</a>
                            <button onclick="saveGameToBackend('${game.external.replace(/'/g, "\\'")}', '${game.thumb}', '${game.cheapest}')" class="btn btn-gradient btn-sm fw-bold">
                                + Додај во колекција
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += cardHtml;
    });
}

// --- МОЈА КОЛЕКЦИЈА (library.html) ---
async function fetchGames() {
    try {
        const response = await fetch('/api/games');
        const games = await response.json();
        renderGames(games);
    } catch (error) {
        console.error(error);
    }
}

function renderGames(games) {
    const container = document.getElementById('games-list');
    if (!container) return;

    container.innerHTML = ''; 

    if (games.length === 0) {
        container.innerHTML = '<p class="text-secondary text-center lead my-5 w-100">Твојата колекција е празна. Најди игри преку пребарувачот и додај ги тука!</p>';
        return;
    }

    games.forEach(game => {
        const imageUrl = game.image || 'https://via.placeholder.com/600x300?text=Nema+Slika';
        const cardHtml = `
            <div class="col-md-4 mb-4" id="game-card-${game.id}">
                <div class="card h-100 custom-card text-light">
                    <img src="${imageUrl}" class="card-img-top p-3" alt="${game.title}" style="height: 180px; object-fit: cover; border-radius: 12px 12px 0 0;">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title fw-bold gradient-text">${game.title}</h5>
                        <div class="mt-auto pt-3">
                            <span class="fs-4 fw-bold text-success">${game.salePrice}€</span>
                            <div class="d-grid gap-2 mt-3">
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
        console.error(error);
    }
}

async function saveGameToBackend(title, image, price) {
    const newGame = { title, genre: "API Резултат", image, regularPrice: price, salePrice: price, status: "wishlist" };
    try {
        const response = await fetch('/api/games', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newGame)
        });
        if (response.ok) {
            alert(`Играта ${title} е успешно додадена во твојата колекција!`);
        }
    } catch (error) {
        console.error(error);
    }
}

// --- ДЕТАЛИ (game-details.html) ---
async function loadGameDetails() {
    const params = new URLSearchParams(window.location.search);
    const gameId = params.get('id');
    const container = document.getElementById('game-details-content');

    if (!gameId) {
        container.innerHTML = '<p class="text-danger text-center lead mt-5">Не е пронајдена игра.</p>';
        return;
    }

    try {
        const gameResponse = await fetch(`https://www.cheapshark.com/api/1.0/games?id=${gameId}`);
        const gameData = await gameResponse.json();

        const storesResponse = await fetch('https://www.cheapshark.com/api/1.0/stores');
        const storesData = await storesResponse.json();

        renderGameDetails(gameData, storesData);
    } catch (error) {
        console.error(error);
        container.innerHTML = '<p class="text-danger text-center lead mt-5">Грешка при вчитување детали.</p>';
    }
}

function renderGameDetails(gameData, storesData) {
    const container = document.getElementById('game-details-content');
    const info = gameData.info;
    const deals = gameData.deals;

    let dealsHtml = '';
    deals.forEach(deal => {
        const store = storesData.find(s => s.storeID === deal.storeID);
        const storeName = store ? store.storeName : 'Продавница';
        const storeLogo = store ? `https://www.cheapshark.com${store.images.icon}` : '';

        dealsHtml += `
            <tr>
                <td class="align-middle">
                    <img src="${storeLogo}" alt="${storeName}" width="24" class="me-2 rounded">
                    <span class="fw-bold">${storeName}</span>
                </td>
                <td class="align-middle text-decoration-line-through text-secondary">${deal.retailPrice}€</td>
                <td class="align-middle text-success fw-bold fs-5">${deal.price}€</td>
                <td class="align-middle text-end">
                    <a href="https://www.cheapshark.com/redirect?dealID=${deal.dealID}" target="_blank" class="btn btn-gradient btn-sm fw-bold">
                        🛒 Купи тука
                    </a>
                </td>
            </tr>
        `;
    });

    container.innerHTML = `
        <div class="row align-items-center mb-5 custom-card p-4">
            <div class="col-md-4 text-center mb-4 mb-md-0">
                <img src="${info.thumb}" class="img-fluid rounded shadow" alt="${info.title}" style="max-height: 220px;">
            </div>
            <div class="col-md-8">
                <h1 class="display-4 fw-bold gradient-text mb-3">${info.title}</h1>
                <p class="fs-5 text-secondary">
                    Најниска историска цена: <span class="text-success fw-bold">${gameData.cheapestPriceEver.price}€</span>
                </p>
            </div>
        </div>

        <h3 class="gradient-text fw-bold border-bottom border-secondary pb-2 mb-4">📍 Достапно во продавници:</h3>
        <div class="table-responsive shadow-lg rounded">
            <table class="table table-dark table-hover align-middle m-0">
                <thead class="table-secondary text-dark">
                    <tr>
                        <th class="py-3">Продавница</th>
                        <th class="py-3">Редовна Цена</th>
                        <th class="py-3">Цена со Попуст</th>
                        <th class="text-end py-3">Директен линк</th>
                    </tr>
                </thead>
                <tbody>
                    ${dealsHtml}
                </tbody>
            </table>
        </div>
    `;
}