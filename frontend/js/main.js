
const API = 'http://localhost:3000/api';

let currentBrandId = '';
let currentSearch = '';

function goToAccount() {
    const user = localStorage.getItem('user');
    if (user) {
        window.location.href = 'account.html';
    } else {
        window.location.href = 'login.html';
    }
}

function showToast(msg, isError) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.className = 'toast show' + (isError ? ' error' : '');
    setTimeout(function() {
        toast.className = 'toast';
    }, 3000);
}

async function loadBrands() {
    try {
        const response = await fetch(API + '/brands');
        const brands = await response.json();

        const container = document.getElementById('brandsFilter');

        brands.forEach(function(brand) {
            const btn = document.createElement('button');
            btn.className = 'brand-btn';
            btn.textContent = brand.name;
            btn.setAttribute('data-brand', brand.id);
            btn.onclick = function() {
                filterByBrand(btn, brand.id);
            };
            container.appendChild(btn);
        });

    } catch (err) {
        console.log('Не удалось загрузить бренды:', err);
    }
}

function filterByBrand(btn, brandId) {
    // убираем active у всех кнопок
    document.querySelectorAll('.brand-btn').forEach(function(b) {
        b.classList.remove('active');
    });
    btn.classList.add('active');

    currentBrandId = brandId;
    currentSearch = '';
    document.getElementById('searchInput').value = '';

    loadProducts();
}

function doSearch() {
    const val = document.getElementById('searchInput').value.trim();
    currentSearch = val;
    currentBrandId = '';

    document.querySelectorAll('.brand-btn').forEach(function(b) {
        b.classList.remove('active');
    });
    document.querySelector('.brand-btn[data-brand=""]').classList.add('active');

    loadProducts();
}

document.getElementById('searchInput').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        doSearch();
    }
});

async function loadProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><div class="icon">⏳</div><p>Загружаем...</p></div>';

    let url = API + '/products?';
    if (currentBrandId) url += 'brand_id=' + currentBrandId + '&';
    if (currentSearch) url += 'search=' + encodeURIComponent(currentSearch);

    try {
        const response = await fetch(url);
        const products = await response.json();

        document.getElementById('productsCount').textContent = 'Найдено: ' + products.length;

        if (products.length === 0) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column:1/-1">
                    <div class="icon">🔍</div>
                    <p>Ничего не найдено. Попробуйте другой запрос.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = '';
        products.forEach(function(product) {
            grid.appendChild(createProductCard(product));
        });

    } catch (err) {
        console.log('Ошибка загрузки товаров:', err);
        grid.innerHTML = `
            <div class="empty-state" style="grid-column:1/-1">
                <div class="icon">⚠️</div>
                <p>Не удалось загрузить товары. Убедитесь что сервер запущен.</p>
            </div>
        `;
    }
}

function createProductCard(product) {
    const div = document.createElement('div');
    div.className = 'product-card';

    const price = parseFloat(product.price).toLocaleString('ru-RU');

    let imgHtml = '';
    if (product.image_url) {
        const imgSrc = product.image_url.startsWith('/uploads')
            ? 'http://localhost:3000' + product.image_url
            : product.image_url;
        imgHtml = `<img class="product-card-img" src="${imgSrc}" alt="${product.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
                   <div class="product-card-img-placeholder" style="display:none">🌸</div>`;
    } else {
        imgHtml = `<div class="product-card-img-placeholder">🌸</div>`;
    }

    div.innerHTML = `
        <a href="product.html?id=${product.id}">
            ${imgHtml}
        </a>
        <div class="product-card-body">
            <div class="product-card-brand">${product.brand_name || ''}</div>
            <div class="product-card-name">
                <a href="product.html?id=${product.id}" style="color:inherit;">${product.name}</a>
            </div>
            <div class="product-card-price">${price} <span>₽</span></div>
            <button class="btn-add-cart" onclick="addToCart(${product.id})">В корзину</button>
        </div>
    `;

    return div;
}

async function addToCart(productId) {
    const user = localStorage.getItem('user');
    if (!user) {
        showToast('Войдите в аккаунт чтобы добавить в корзину', true);
        setTimeout(function() {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }

    try {
        const response = await fetch(API + '/basket/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ product_id: productId })
        });

        const data = await response.json();

        if (response.ok) {
            showToast('Товар добавлен в корзину!');
            updateCartBadge();
        } else {
            showToast(data.error || 'Ошибка', true);
        }

    } catch (err) {
        showToast('Не удалось подключиться к серверу', true);
    }
}

async function updateCartBadge() {
    const user = localStorage.getItem('user');
    if (!user) return;

    try {
        const response = await fetch(API + '/basket', { credentials: 'include' });
        const items = await response.json();

        if (Array.isArray(items) && items.length > 0) {
            const badge = document.getElementById('cartBadge');
            badge.textContent = items.length;
            badge.style.display = 'flex';
        }
    } catch (err) {
    }
}

loadBrands();
loadProducts();
updateCartBadge();
