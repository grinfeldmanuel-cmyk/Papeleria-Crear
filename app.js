// ── PRODUCTOS: cambiá aquí nombre, precio, categoría e imagen ──────────────
const products = [
  { id: 1, name: 'Block de acuarela A4', price: 16800, category: 'papeles', tag: 'Más vendido', image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=700&q=85' },
  { id: 2, name: 'Set de marcadores pastel', price: 24500, category: 'escritura', tag: 'Nuevo', image: 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?auto=format&fit=crop&w=700&q=85' },
  { id: 3, name: 'Cartón gris 1 mm', price: 8900, category: 'maquetas', tag: '', image: 'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=700&q=85' },
  { id: 4, name: 'Cuaderno punteado A5', price: 14200, category: 'papeles', tag: '', image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=85' },
  { id: 5, name: 'Regla metálica 30 cm', price: 9700, category: 'maquetas', tag: '', image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=700&q=85' },
  { id: 6, name: 'Lápiz portaminas 0.5', price: 11800, category: 'escritura', tag: 'Nuevo', image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=85' },
  { id: 7, name: 'Papel calco A3', price: 12400, category: 'papeles', tag: '', image: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=700&q=85' },
  { id: 8, name: 'Cutter de precisión', price: 13900, category: 'maquetas', tag: '', image: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=700&q=85' }
];
let cart = [];
let activeFilter = 'all';
const money = amount => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(amount);
const productGrid = document.querySelector('#product-grid');

function renderProducts() {
  const visible = activeFilter === 'all' ? products : products.filter(p => p.category === activeFilter);
  productGrid.innerHTML = visible.map(p => `<article class="product-card"><div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy">${p.tag ? `<span class="tag">${p.tag}</span>` : ''}<button class="quick-add" data-add="${p.id}">Agregar al carrito +</button></div><div class="product-info"><h3>${p.name}</h3><p>${money(p.price)}</p></div></article>`).join('');
}
function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelector('#cart-count').textContent = count;
  document.querySelector('#cart-panel-count').textContent = `(${count})`;
  document.querySelector('#cart-total').textContent = money(cart.reduce((sum, item) => sum + item.price * item.qty, 0));
  document.querySelector('#cart-items').innerHTML = cart.length ? cart.map(item => `<div class="cart-item"><img src="${item.image}" alt="${item.name}"><div><h3>${item.name}</h3><p>${item.qty} × ${money(item.price)}</p></div><button class="remove" data-remove="${item.id}" aria-label="Quitar ${item.name}">×</button></div>`).join('') : '<p class="empty-cart">Tu carrito está vacío.<br>Encontrá algo que te guste.</p>';
}
function addToCart(id) { const product = products.find(p => p.id === Number(id)); const found = cart.find(p => p.id === product.id); found ? found.qty++ : cart.push({ ...product, qty: 1 }); renderCart(); openCart(); }
function openCart() { document.querySelector('#cart-panel').classList.add('open'); document.querySelector('#overlay').classList.add('visible'); document.querySelector('#cart-panel').setAttribute('aria-hidden', 'false'); }
function closeCart() { document.querySelector('#cart-panel').classList.remove('open'); document.querySelector('#overlay').classList.remove('visible'); document.querySelector('#cart-panel').setAttribute('aria-hidden', 'true'); }
document.addEventListener('click', event => { const add = event.target.closest('[data-add]'); const remove = event.target.closest('[data-remove]'); if (add) addToCart(add.dataset.add); if (remove) { cart = cart.filter(item => item.id !== Number(remove.dataset.remove)); renderCart(); } });
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => { activeFilter = button.dataset.filter; document.querySelectorAll('.filter').forEach(b => b.classList.toggle('active', b === button)); renderProducts(); }));
document.querySelector('#open-cart').addEventListener('click', openCart); document.querySelector('.close-cart').addEventListener('click', closeCart); document.querySelector('#overlay').addEventListener('click', closeCart);
document.querySelector('.menu-toggle').addEventListener('click', function() { const nav = document.querySelector('.nav'); nav.classList.toggle('open'); this.setAttribute('aria-expanded', nav.classList.contains('open')); });
document.querySelectorAll('.nav a').forEach(link => link.addEventListener('click', () => document.querySelector('.nav').classList.remove('open')));
document.querySelector('#newsletter-form').addEventListener('submit', event => { event.preventDefault(); document.querySelector('#newsletter-message').textContent = '¡Listo! Revisá tu correo para confirmar tu suscripción.'; event.target.reset(); });
document.querySelector('.checkout').addEventListener('click', async event => {
  if (!cart.length) return;
  const button = event.currentTarget;
  button.disabled = true;
  button.textContent = 'Redirigiendo a Mercado Pago…';
  try {
    const response = await fetch('/.netlify/functions/create-preference', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: cart.map(({ id, qty }) => ({ id, qty })) })
    });
    const data = await response.json();
    if (!response.ok || !data.checkoutUrl) throw new Error(data.error || 'No se pudo iniciar el pago.');
    window.location.assign(data.checkoutUrl);
  } catch (error) {
    alert(error.message || 'No se pudo conectar con Mercado Pago. Intentá nuevamente.');
    button.disabled = false;
    button.innerHTML = 'Finalizar compra <span>→</span>';
  }
});
renderProducts(); renderCart();
