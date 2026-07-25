document.addEventListener('DOMContentLoaded', () => {
    const gamesListContainer = document.getElementById('games-list');
    
    if (gamesListContainer) {
        fetchGames();
    }

    const addGameForm = document.getElementById('addGameForm');
    if (addGameForm) {
        addGameForm.addEventListener('submit', handleAddGame);
    }
});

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
        // Ако корисникот не ставил линк, ќе ставиме една генеричка слика (placeholder)
        const imageUrl = game.image || 'https://via.placeholder.com/600x300?text=Nema+Slika';

        const cardHtml = `
            <div class="col-md-4 mb-4" id="game-card-${game.id}">
                <div class="card h-100 bg-secondary bg-opacity-25 border-secondary text-light shadow">
                    <!-- Овде ја додаваме сликата -->
                    <img src="${imageUrl}" class="card-img-top" alt="${game.title}" style="height: 200px; object-fit: cover;">
                    
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h5 class="card-title fw-bold text-info">${game.title}</h5>
                            <span class="badge bg-primary">${game.genre}</span>
                        </div>
                        <p class="card-text text-secondary small mb-3">Статус: ${game.status}</p>
                        
                        <div class="mt-auto">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <div>
                                    <span class="text-decoration-line-through text-muted me-2">${game.regularPrice}€</span>
                                    <span class="fs-5 fw-bold text-success">${game.salePrice}€</span>
                                </div>
                            </div>
                            <div class="d-grid gap-2">
                                <a href="game-details.html" class="btn btn-outline-info btn-sm">Детали</a>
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

async function handleAddGame(e) {
    e.preventDefault();
    
    // Овде го земаме линкот од новото поле
    const newGame = {
        title: document.getElementById('gameTitle').value,
        genre: document.getElementById('gameGenre').value,
        image: document.getElementById('gameImage').value, 
        regularPrice: document.getElementById('regularPrice').value,
        salePrice: document.getElementById('salePrice').value,
        status: document.getElementById('status').value
    };

    try {
        const response = await fetch('/api/games', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newGame)
        });

        if (response.ok) {
            alert('Играта е успешно додадена!');
            window.location.href = 'index.html'; 
        }
    } catch (error) {
        console.error('Грешка при додавање игра:', error);
    }
}

async function deleteGame(id) {
    if (!confirm('Дали сте сигурни дека сакате да ја избришете оваа игра?')) return;

    try {
        const response = await fetch(`/api/games/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            const card = document.getElementById(`game-card-${id}`);
            if (card) card.remove();
        }
    } catch (error) {
        console.error('Грешка при бришење:', error);
    }
}