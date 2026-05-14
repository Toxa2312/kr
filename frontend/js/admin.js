const API = 'http://localhost:3000/api';

const userStr = localStorage.getItem('user');
if (!userStr) {
    window.location.href = 'login.html';
}

const user = JSON.parse(userStr || '{}');

if (user.role !== 'admin') {
    alert('Доступ запрещён. Нужны права администратора.');
    window.location.href = 'index.html';
}

document.getElementById('adminUserName').textContent = user.name;

function showSection(name, clickedLink) {
    document.querySelectorAll('.admin-section').forEach(function(el) {
        el.classList.remove('active');
    });
    document.querySelectorAll('.sidebar-menu a').forEach(function(el) {
        el.classList.remove('active');
    });

    document.getElementById('section-' + name).classList.add('active');
    if (clickedLink) clickedLink.classList.add('active');

    const titles = {
        dashboard: 'Главная',
        products: 'Товары',
        brands: 'Бренды',
        users: 'Пользователи'
    };
    document.getElementById('topbarTitle').textContent = titles[name] || '';

    if (name === 'products') {
        loadAdminProducts();
        loadBrandsForSelect();
    }
    if (name === 'brands') {
        loadAdminBrands();
    }
    if (name === 'users') {
        loadAdminUsers();
    }
    if (name === 'dashboard') {
        loadStats();
    }
}

function showMsg(elemId, text, type) {
    const el = document.getElementById(elemId);
    el.textContent = text;
    el.className = 'form-msg ' + type + ' show';
    setTimeout(function() {
        el.classList.remove('show');
    }, 4000);
}

function previewImage(input) {
    if (input.files && input.files[0]) {
        const preview = document.getElementById('imagePreview');
        const img = document.getElementById('previewImg');
        const reader = new FileReader();
        reader.onload = function(e) {
            img.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(input.files[0]);
    }
}

async function loadBrandsForSelect() {
    try {
        const response = await fetch(API + '/brands');
        const brands = await response.json();

        const select = document.getElementById('prodBrand');
        select.innerHTML = '<option value="">— Выберите бренд —</option>';
        brands.forEach(function(brand) {
            const opt = document.createElement('option');
            opt.value = brand.id;
            opt.textContent = brand.name;
            select.appendChild(opt);
        });
    } catch (err) {
        console.log('Ошибка загрузки брендов:', err);
    }
}

async function loadStats() {
    try {
        const [productsRes, brandsRes, usersRes] = await Promise.all([
            fetch(API + '/admin/products', { credentials: 'include' }),
            fetch(API + '/brands'),
            fetch(API + '/admin/users', { credentials: 'include' })
        ]);

        const products = await productsRes.json();
        const brands = await brandsRes.json();
        const users = await usersRes.json();

        document.getElementById('statProducts').textContent = Array.isArray(products) ? products.length : '—';
        document.getElementById('statBrands').textContent = Array.isArray(brands) ? brands.length : '—';
        document.getElementById('statUsers').textContent = Array.isArray(users) ? users.length : '—';

    } catch (err) {
        console.log('Ошибка загрузки статистики:', err);
    }
}

document.getElementById('addProductForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const formData = new FormData();
    formData.append('name', document.getElementById('prodName').value);
    formData.append('description', document.getElementById('prodDesc').value);
    formData.append('price', document.getElementById('prodPrice').value);
    formData.append('brand_id', document.getElementById('prodBrand').value);
    formData.append('category', document.getElementById('prodCategory').value);
    formData.append('stock', document.getElementById('prodStock').value);

    const imageFile = document.getElementById('prodImage').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
        const response = await fetch(API + '/admin/products', {
            method: 'POST',
            credentials: 'include',
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            showMsg('productMsg', 'Товар успешно добавлен!', 'success');
            document.getElementById('addProductForm').reset();
            document.getElementById('imagePreview').style.display = 'none';
            loadAdminProducts();
        } else {
            showMsg('productMsg', data.error || 'Ошибка при добавлении', 'error');
        }

    } catch (err) {
        showMsg('productMsg', 'Не удалось подключиться к серверу', 'error');
        console.log('Ошибка:', err);
    }
});

async function loadAdminProducts() {
    const tbody = document.getElementById('productsTableBody');
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#999;padding:24px;">Загружаем...</td></tr>';

    try {
        const response = await fetch(API + '/admin/products', { credentials: 'include' });
        const products = await response.json();

        if (!Array.isArray(products) || products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#999;padding:24px;">Товаров пока нет</td></tr>';
            return;
        }

        tbody.innerHTML = '';
        products.forEach(function(p) {
            const tr = document.createElement('tr');
            const price = parseFloat(p.price).toLocaleString('ru-RU');

            let imgHtml = '';
            if (p.image_url) {
                const src = p.image_url.startsWith('/uploads')
                    ? 'http://localhost:3000' + p.image_url
                    : p.image_url;
                imgHtml = `<img class="product-thumb" src="${src}" alt="${p.name}">`;
            } else {
                imgHtml = `<div class="product-thumb-placeholder">🌸</div>`;
            }

            tr.innerHTML = `
                <td>${imgHtml}</td>
                <td style="max-width:200px">${p.name}</td>
                <td>${p.brand_name || '—'}</td>
                <td>${p.category || '—'}</td>
                <td>${price} ₽</td>
                <td>${p.stock} шт.</td>
                <td>
                    <button class="btn-admin-danger" onclick="deleteProduct(${p.id})">Удалить</button>
                </td>
            `;
            tbody.appendChild(tr);
        });

    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#c0392b;padding:24px;">Ошибка загрузки</td></tr>';
    }
}

async function deleteProduct(id) {
    if (!confirm('Удалить этот товар? Это действие нельзя отменить.')) return;

    try {
        const response = await fetch(API + '/admin/products/' + id, {
            method: 'DELETE',
            credentials: 'include'
        });

        const data = await response.json();

        if (response.ok) {
            loadAdminProducts();
            showMsg('productMsg', 'Товар удалён', 'success');
        } else {
            alert(data.error || 'Ошибка при удалении');
        }

    } catch (err) {
        alert('Не удалось удалить товар');
    }
}
document.getElementById('addBrandForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const name = document.getElementById('brandName').value.trim();
    const description = document.getElementById('brandDesc').value.trim();
    const country = document.getElementById('brandCountry').value.trim();

    try {
        const response = await fetch(API + '/admin/brands', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ name, description, country })
        });

        const data = await response.json();

        if (response.ok) {
            showMsg('brandMsg', 'Бренд добавлен!', 'success');
            document.getElementById('addBrandForm').reset();
            document.getElementById('brandCountry').value = 'Korea';
            loadAdminBrands();
        } else {
            showMsg('brandMsg', data.error || 'Ошибка', 'error');
        }

    } catch (err) {
        showMsg('brandMsg', 'Ошибка подключения', 'error');
    }
});

async function loadAdminBrands() {
    const tbody = document.getElementById('brandsTableBody');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#999;padding:24px;">Загружаем...</td></tr>';

    try {
        const response = await fetch(API + '/brands');
        const brands = await response.json();

        if (brands.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#999;padding:24px;">Брендов пока нет</td></tr>';
            return;
        }

        tbody.innerHTML = '';
        brands.forEach(function(b) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${b.id}</td>
                <td><strong>${b.name}</strong></td>
                <td>${b.country || 'Korea'}</td>
                <td style="max-width:300px;color:#6b6b6b;font-size:13px">${b.description || '—'}</td>
                <td>
                    <button class="btn-admin-danger" onclick="deleteBrand(${b.id})">Удалить</button>
                </td>
            `;
            tbody.appendChild(tr);
        });

    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#c0392b;padding:24px;">Ошибка загрузки</td></tr>';
    }
}

async function deleteBrand(id) {
    if (!confirm('Удалить этот бренд?')) return;

    try {
        const response = await fetch(API + '/admin/brands/' + id, {
            method: 'DELETE',
            credentials: 'include'
        });

        const data = await response.json();

        if (response.ok) {
            loadAdminBrands();
        } else {
            alert(data.error);
        }

    } catch (err) {
        alert('Ошибка при удалении');
    }
}

async function loadAdminUsers() {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#999;padding:24px;">Загружаем...</td></tr>';

    try {
        const response = await fetch(API + '/admin/users', { credentials: 'include' });
        const users = await response.json();

        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#999;padding:24px;">Пользователей пока нет</td></tr>';
            return;
        }

        tbody.innerHTML = '';
        users.forEach(function(u) {
            const date = new Date(u.created_at).toLocaleDateString('ru-RU');
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${u.id}</td>
                <td>${u.name}</td>
                <td>${u.email}</td>
                <td><span class="role-badge ${u.role}">${u.role === 'admin' ? 'Администратор' : 'Покупатель'}</span></td>
                <td>${date}</td>
            `;
            tbody.appendChild(tr);
        });

    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#c0392b;padding:24px;">Ошибка загрузки</td></tr>';
    }
}

loadStats();
