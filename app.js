// --- РЕЧНИК ЗА ДВОЈАЗИЧНОСТ (MK / EN) ---
const translations = {
    mk: {
        nav_search: "🔍 Најди Попусти",
        nav_library: "📚 Моја Колекција",
        nav_login: "Најави се",
        nav_register: "Регистрација",
        nav_logout: "Одјави се",
        
        // index.html
        hero_title: "Најди ги најдобрите попусти за твоите омилени игри!",
        hero_subtitle: "Пребарувај и споредувај цени од десетици дигитални продавници во реално време.",
        search_placeholder: "Пребарај игра (на пр. Witcher, GTA)...",
        search_btn: "Пребарај",
        top_deals: "🔥 Актуелни топ попусти",
        
        // library.html
        library_title: "📚 Моја Колекција & Backlog",
        library_subtitle: "Игри што ги зачува за купување или играње",
        empty_library: "Најави се и додај игри за да ја видиш твојата приватна колекција!",
        delete_btn: "🗑️ Избриши",
        
        // login.html & register.html
        login_title: "🔑 Најава",
        reg_title: "📝 Регистрација",
        lbl_username: "Корисничко име",
        lbl_email: "Е-пошта",
        lbl_password: "Лозинка",
        btn_login: "Најави се",
        btn_register: "Регистрирај се",
        no_account: "Немаш профил?",
        reg_here: "Регистрирај се тука",
        has_account: "Веќе имаш профил?",
        login_here: "Најави се тука",

        // Common / Dynamic
        add_to_collection: "+ Додај во колекција",
        view_stores: "Погледни Продавници",
        buy_here: "🛒 Купи тука",
        msg_logged_in_req: "⚠️ Мора да бидете најавени за да додавате игри во колекцијата!",
        msg_game_added: "е успешно додадена во твојата колекција!",
        confirm_delete: "Дали сте сигурни дека сакате да ја избришете оваа игра?"
    },
    en: {
        nav_search: "🔍 Find Deals",
        nav_library: "📚 My Collection",
        nav_login: "Log In",
        nav_register: "Register",
        nav_logout: "Log Out",
        
        // index.html
        hero_title: "Find the best deals for your favorite games!",
        hero_subtitle: "Search and compare prices across dozens of digital stores in real-time.",
        search_placeholder: "Search game (e.g. Witcher, GTA)...",
        search_btn: "Search",
        top_deals: "🔥 Top Trending Deals",
        
        // library.html
        library_title: "📚 My Collection & Backlog",
        library_subtitle: "Games saved for purchasing or playing",
        empty_library: "Log in and add games to see your private collection!",
        delete_btn: "🗑️ Delete",

        // login.html & register.html
        login_title: "🔑 Log In",
        reg_title: "📝 Register",
        lbl_username: "Username",
        lbl_email: "Email",
        lbl_password: "Password",
        btn_login: "Log In",
        btn_register: "Register",
        no_account: "Don't have an account?",
        reg_here: "Register here",
        has_account: "Already have an account?",
        login_here: "Log in here",

        // Common / Dynamic
        add_to_collection: "+ Add to Collection",
        view_stores: "View Stores",
        buy_here: "🛒 Buy Here",
        msg_logged_in_req: "⚠️ You must be logged in to add games to your collection!",
        msg_game_added: "successfully added to your collection!",
        confirm_delete: "Are you sure you want to delete this game?"
    }
};

// Селектиран јазик (стандардно MK или од localStorage)
let currentLang = localStorage.getItem('app_lang') || 'mk';

document.addEventListener('DOMContentLoaded', () => {
    applyLanguage(currentLang);
    checkAuthStatus();

    // 1. ПОЧЕТНА СТРАНА
    const searchApiBtn = document.getElementById('searchApiBtn');
    if (searchApiBtn) {
        loadTopDeals();
        searchApiBtn.addEventListener('click', () => {
            const query = document.getElementById('searchApiInput').value;
            if (query.trim() !== '') {
                searchGamesFromAPI(query);
            }
        });
    }

    // 2. МОЈА КОЛЕКЦИЈА
    const gamesListContainer = document.getElementById('games-list');
    if (gamesListContainer) {
        fetchGames();
    }

    // 3. ДЕТАЛИ
    const gameDetailsContent = document.getElementById('game-details-content');
    if (gameDetailsContent) {
        loadGameDetails();
    }

    // 4. ФОРМИ
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    const registerForm = document.getElementById('registerForm');
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
});

// --- ЛОГИКА ЗА ЈАЗИК ---
function changeLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('app_lang', lang);
    applyLanguage(lang);

    // Освежи го диначкиот содржина доколку сме на некоја од страниците
    if (document.getElementById('games-list')) fetchGames();
    if (document.getElementById('game-details-content')) loadGameDetails();
    checkAuthStatus();
}

function applyLanguage(lang) {
    const t = translations[lang];

    // Ги наоѓа сите елементи што имаат 'data-i18n' атрибут
    document.querySelectorAll('[data-i18n]').forEach(elem => {
        const key = elem.getAttribute('data-i18n');
        if (t[key]) {
            elem.innerText = t[key];
        }
    });

    // Ги наоѓа елементите за placeholder (на пр. Search input)
    document.querySelectorAll('[data-i18n-placeholder]').forEach(elem => {
        const key = elem.getAttribute('data-i18n-placeholder');
        if (t[key]) {
            elem.placeholder = t[key];
        }
    });
}

function getText(key) {
    return translations[currentLang][key] || key;
}

// --- АВТЕНТИКАЦИЈА ---
async function checkAuthStatus() {
    try {
        const response = await fetch('/api/me');
        const data = await response.json();
        const authNav = document.getElementById('authNavButtons');

        if (authNav) {
            if (data.loggedIn) {
                authNav.innerHTML = `
                    <span class="navbar-text me-2 text-info fw-bold">👤 ${data.user.username}</span>
                    <button onclick="handleLogout()" class="btn btn-outline-danger btn-sm">${getText('nav_logout')}</button>
                `;
            } else {
                authNav.innerHTML = `
                    <a href="login.html" class="btn btn-outline-info btn-sm">${getText('nav_login')}</a>
                    <a href="register.html" class="btn btn-gradient btn-sm fw-bold">${getText('nav_register')}</a>
                `;
            }
        }
    } catch (error) {
        console.error('Грешка при проверка на статус:', error);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const alertBox = document.getElementById('registerAlert');

    try {
        const res = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        const data = await res.json();

        if (res.ok) {
            alert('Успешна регистрација!');
            window.location.href = 'login.html';
        } else {
            alertBox.innerText = data.error;
            alertBox.classList.remove('d-none');
        }
    } catch (err) {
        console.error(err);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const alertBox = document.getElementById('loginAlert');

    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (res.ok) {
            window.location.href = 'index.html';
        } else {
            alertBox.innerText = data.error;
            alertBox.classList.remove('d-none');
        }
    } catch (err) {
        console.error(err);
    }
}

async function handleLogout() {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = 'index.html';
}

// --- ПОПУСТИ НА ПОЧЕТНАТА ---
async function loadTopDeals() {
    const resultsContainer = document.getElementById('api-results-list');
    resultsContainer.innerHTML = '<div class="text-center w-100 my-5"><div class="spinner-border text-info" role="status"></div></div>';

    try {
        const response = await fetch('https://www.cheapshark.com/api/1.0/deals?pageSize=6');
        const deals = await response.json();
        renderDealsResults(deals);
    } catch (error) {
        console.error(error);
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
                            <a href="game-details.html?id=${deal.gameID}" class="btn btn-outline-info btn-sm">${getText('view_stores')}</a>
                            <button onclick="saveGameToBackend('${deal.title.replace(/'/g, "\\'")}', '${deal.thumb}', '${deal.salePrice}')" class="btn btn-gradient btn-sm fw-bold">
                                ${getText('add_to_collection')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += cardHtml;
    });
}

// --- ПРЕБАРУВАЊЕ ---
async function searchGamesFromAPI(query) {
    const resultsContainer = document.getElementById('api-results-list');
    resultsContainer.innerHTML = '<div class="text-center w-100 my-5"><div class="spinner-border text-info" role="status"></div></div>';

    try {
        const response = await fetch(`https://www.cheapshark.com/api/1.0/games?title=${query}&limit=6`);
        const games = await response.json();
        renderAPIResults(games);
    } catch (error) {
        console.error(error);
    }
}

function renderAPIResults(games) {
    const container = document.getElementById('api-results-list');
    container.innerHTML = '';

    games.forEach(game => {
        const cardHtml = `
            <div class="col-md-4 mb-4">
                <div class="card h-100 custom-card text-light">
                    <img src="${game.thumb}" class="card-img-top p-3" alt="${game.external}" style="height: 160px; object-fit: contain;">
                    <div class="card-body d-flex flex-column text-center">
                        <h6 class="card-title fw-bold text-light mb-3">${game.external}</h6>
                        <p class="text-success fw-bold fs-4 mb-3">${game.cheapest} €</p>
                        
                        <div class="mt-auto d-flex flex-column gap-2">
                            <a href="game-details.html?id=${game.gameID}" class="btn btn-outline-info btn-sm">${getText('view_stores')}</a>
                            <button onclick="saveGameToBackend('${game.external.replace(/'/g, "\\'")}', '${game.thumb}', '${game.cheapest}')" class="btn btn-gradient btn-sm fw-bold">
                                ${getText('add_to_collection')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += cardHtml;
    });
}

// --- МОЈА КОЛЕКЦИЈА ---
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
        container.innerHTML = `<p class="text-secondary text-center lead my-5 w-100">${getText('empty_library')}</p>`;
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
                                <button onclick="deleteGame(${game.id})" class="btn btn-outline-danger btn-sm">${getText('delete_btn')}</button>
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
    if (!confirm(getText('confirm_delete'))) return;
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
    const newGame = { title, genre: "API Result", image, regularPrice: price, salePrice: price, status: "wishlist" };
    try {
        const response = await fetch('/api/games', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newGame)
        });
        
        if (response.status === 401) {
            alert(getText('msg_logged_in_req'));
            window.location.href = 'login.html';
            return;
        }

        if (response.ok) {
            alert(`"${title}" ${getText('msg_game_added')}`);
        }
    } catch (error) {
        console.error(error);
    }
}

// --- ДЕТАЛИ ---
async function loadGameDetails() {
    const params = new URLSearchParams(window.location.search);
    const gameId = params.get('id');
    const container = document.getElementById('game-details-content');

    if (!gameId || !container) return;

    try {
        const gameResponse = await fetch(`https://www.cheapshark.com/api/1.0/games?id=${gameId}`);
        const gameData = await gameResponse.json();

        const storesResponse = await fetch('https://www.cheapshark.com/api/1.0/stores');
        const storesData = await storesResponse.json();

        renderGameDetails(gameData, storesData);
    } catch (error) {
        console.error(error);
    }
}

function renderGameDetails(gameData, storesData) {
    const container = document.getElementById('game-details-content');
    const info = gameData.info;
    const deals = gameData.deals;

    let dealsHtml = '';
    deals.forEach(deal => {
        const store = storesData.find(s => s.storeID === deal.storeID);
        const storeName = store ? store.storeName : 'Store';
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
                        ${getText('buy_here')}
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
                    Cheapest Price Ever: <span class="text-success fw-bold">${gameData.cheapestPriceEver.price}€</span>
                </p>
            </div>
        </div>

        <h3 class="gradient-text fw-bold border-bottom border-secondary pb-2 mb-4">📍 Available Stores:</h3>
        <div class="table-responsive shadow-lg rounded">
            <table class="table table-dark table-hover align-middle m-0">
                <thead class="table-secondary text-dark">
                    <tr>
                        <th class="py-3">Store</th>
                        <th class="py-3">Regular Price</th>
                        <th class="py-3">Sale Price</th>
                        <th class="text-end py-3">Link</th>
                    </tr>
                </thead>
                <tbody>
                    ${dealsHtml}
                </tbody>
            </table>
        </div>
    `;
}