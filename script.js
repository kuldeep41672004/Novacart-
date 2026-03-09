/* Theme toggle and persistence */
const themeToggle = document.getElementById('themeToggle');
function setTheme(t) {
    if (t === 'dark') document.documentElement.setAttribute('data-theme','dark');
    else document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('nc_theme', t);
}
function toggleTheme() {
    const cur = localStorage.getItem('nc_theme') || 'light';
    setTheme(cur === 'light' ? 'dark' : 'light');
}
if (localStorage.getItem('nc_theme')) setTheme(localStorage.getItem('nc_theme'));
themeToggle.addEventListener('click', toggleTheme);

/* Loader */
window.addEventListener('load', () => {
    const l = document.getElementById('loader');
    if (l) l.style.display = 'none';
});

/* Navigation toggle */
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('open');
});

/* Smooth scrolling */
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
        // close mobile menu
        if (navMenu.classList.contains('open')) navMenu.classList.remove('open');
    });
});

/* Products data */
const products = [
    { id: 1, title: 'Smart Watch', price: 10789, category: 'tech', rating: 4.5, image: 'https://via.placeholder.com/300', description: 'A stylish smart watch.' },
    { id: 2, title: 'Wireless Headphones', price: 7474, category: 'tech', rating: 4.7, image: 'https://via.placeholder.com/300', description: 'Noise-cancelling headphones.' },
    { id: 3, title: 'Running Shoes', price: 5810, category: 'fitness', rating: 4.3, image: 'https://via.placeholder.com/300', description: 'Lightweight running shoes.' },
    { id: 4, title: 'Yoga Mat', price: 2074, category: 'fitness', rating: 4.1, image: 'https://via.placeholder.com/300', description: 'Eco-friendly yoga mat.' },
    { id: 5, title: 'Sunglasses', price: 4150, category: 'fashion', rating: 4.2, image: 'https://via.placeholder.com/300', description: 'UV-protected sunglasses.' },
    { id: 6, title: 'Leather Wallet', price: 3320, category: 'fashion', rating: 4.4, image: 'https://via.placeholder.com/300', description: 'Classic leather wallet.' }
];

/* Cart logic */
let cart = JSON.parse(localStorage.getItem('cart')) || {};
function saveCart() { localStorage.setItem('cart', JSON.stringify(cart)); }
function loadCart() { cart = JSON.parse(localStorage.getItem('cart')) || {}; updateCartCount(); }
function updateCartCount() {
    const count = Object.values(cart).reduce((sum, e) => sum + e.qty, 0);
    document.querySelectorAll('#cartCount, .cart-count').forEach(el => el.textContent = count);
}
function addToCart(id) {
    const p = products.find(x => x.id === id);
    if (!p) return;
    if (cart[id]) cart[id].qty += 1;
    else cart[id] = { product: p, qty: 1 };
    saveCart();
    updateCartCount();
    alert(p.title + ' added to cart');
}
function removeFromCart(id) {
    delete cart[id]; saveCart(); updateCartUI(); updateCartCount();
}
function changeQty(id, delta) {
    if (!cart[id]) return;
    cart[id].qty += delta;
    if (cart[id].qty < 1) delete cart[id];
    saveCart();
    updateCartUI();
    updateCartCount();
}
function clearCart() { cart = {}; saveCart(); updateCartUI(); updateCartCount(); }

function updateCartUI() {
    const items = document.getElementById('cartItems');
    items.innerHTML = '';
    let total = 0;
    Object.values(cart).forEach(entry => {
        const p = entry.product;
        const q = entry.qty;
        total += p.price * q;
        const row = document.createElement('div');
        row.className = 'cart-row';
        row.innerHTML = `
          <div style="display:flex;gap:12px;align-items:center">
            <img src="${p.image}" alt="${p.title}" />
            <div>
              <div style="font-weight:800">${p.title}</div>
              <div class="small muted">₹${p.price.toFixed(2)}</div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end">
            <div class="qty"><button class="icon-btn" onclick="changeQty(${p.id},-1)">-</button><div class="small">${q}</div><button class="icon-btn" onclick="changeQty(${p.id},1)">+</button></div>
            <button class="icon-btn" onclick="removeFromCart(${p.id})">Remove</button>
          </div>
        `;
        items.appendChild(row);
    });
    document.getElementById('cartTotal').innerText = total.toFixed(2);
}

/* Cart sidebar controls */
const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const closeCart = document.getElementById('closeCart');
cartBtn.addEventListener('click', () => { cartSidebar.classList.add('open'); updateCartUI(); });
closeCart.addEventListener('click', () => cartSidebar.classList.remove('open'));

/* Checkout */
const checkoutBtn = document.getElementById('checkoutBtn');
checkoutBtn.addEventListener('click', () => {
    if (Object.keys(cart).length) alert('Proceeding to checkout... (demo)');
    else alert('Your cart is empty');
});

/* Search & filter */
function initCategories() {
    const sel = document.getElementById('categoryFilter');
    const cats = [...new Set(products.map(p => p.category))];
    cats.forEach(c => {
        const o = document.createElement('option');
        o.value = c; o.textContent = c.charAt(0).toUpperCase() + c.slice(1);
        sel.appendChild(o);
    });
}

function renderProducts() {
    const term = document.getElementById('searchInput').value.toLowerCase();
    const cat = document.getElementById('categoryFilter').value;
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';
    products.forEach(p => {
        if (cat !== 'all' && p.category !== cat) return;
        if (term && !p.title.toLowerCase().includes(term)) return;
        const card = document.createElement('div');
        card.className = 'product-card animate';
        card.innerHTML = `
            <img src="${p.image}" alt="${p.title}" onclick="viewProduct(${p.id})"/>
            <h3>${p.title}</h3>
            <div class="rating">${'★'.repeat(Math.floor(p.rating))}</div>
            <div class="price">₹${p.price.toFixed(2)}</div>
            <button class="btn" onclick="addToCart(${p.id})">Add to Cart</button>
        `;
        grid.appendChild(card);
    });
    document.querySelectorAll('.animate').forEach(el => observer.observe(el));
}

/* Testimonials carousel */
let currentTest = 0;
const tests = document.querySelectorAll('.testimonial');
function showTest(i) { tests.forEach(t => t.classList.remove('active')); tests[i].classList.add('active'); }
setInterval(() => { currentTest = (currentTest + 1) % tests.length; showTest(currentTest); }, 5000);

/* FAQ accordion */
document.querySelectorAll('.accordion-header').forEach(h => {
    h.addEventListener('click', () => {
        const c = h.nextElementSibling;
        c.style.maxHeight = c.style.maxHeight ? null : c.scrollHeight + 'px';
    });
});

/* Contact form */
document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('cname').value.trim();
    const email = document.getElementById('cemail').value.trim();
    const msg = document.getElementById('cmessage').value.trim();
    if (!name || !email || !msg) { alert('Please fill out all fields'); return; }
    alert('Thank you, ' + name + '! We will be in touch.');
    e.target.reset();
});

/* Scroll-to-top */
const scrollTopBtn = document.getElementById('scrollTop');
window.addEventListener('scroll', () => {
    if (window.scrollY > 300) scrollTopBtn.style.display = 'block';
    else scrollTopBtn.style.display = 'none';
});
scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* Scroll animations & counters */
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            if (entry.target.classList.contains('counter')) animateCounter(entry.target);
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });
document.querySelectorAll('.animate, .counter').forEach(el => observer.observe(el));

function animateCounter(el) {
    const target = +el.dataset.target;
    let count = 0;
    const step = target / 200;
    function update() {
        count += step;
        if (count < target) {
            el.textContent = Math.ceil(count);
            requestAnimationFrame(update);
        } else {
            el.textContent = target;
        }
    }
    update();
}

/* Product modal */
const modal = document.getElementById('productModal');
const modalBody = document.getElementById('modalBody');
document.querySelector('.close-modal').addEventListener('click', () => modal.classList.remove('open'));
function viewProduct(id) {
    const p = products.find(x => x.id === id);
    if (!p) return;
    modalBody.innerHTML = `
        <h3>${p.title}</h3>
        <img src="${p.image}" alt="${p.title}" style="width:100%;border-radius:8px;" />
        <p>${p.description}</p>
        <p>Price: ₹${p.price.toFixed(2)}</p>
        <button class="btn" onclick="addToCart(${p.id});modal.classList.remove('open')">Add to Cart</button>
    `;
    modal.classList.add('open');
}
window.viewProduct = viewProduct;

// initialization
loadCart();
initCategories();
renderProducts();
