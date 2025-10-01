// ---------- PRODUCT DATA ----------
const PRODUCTS = [
  // Phones - iPhone
  { id: 'iphone-14', category: 'phones', brand: 'iphone', name: 'iPhone 14 Pro', price: 520000, icon: '📱' },
  { id: 'iphone-13', category: 'phones', brand: 'iphone', name: 'iPhone 13', price: 320000, icon: '📱' },
  { id: 'iphone-se', category: 'phones', brand: 'iphone', name: 'iPhone SE', price: 150000, icon: '📱' },

  // Phones - Samsung
  { id: 'samsung-s23', category: 'phones', brand: 'samsung', name: 'Samsung S23', price: 480000, icon: '📱' },
  { id: 'samsung-a54', category: 'phones', brand: 'samsung', name: 'Samsung A54', price: 145000, icon: '📱' },

  // Phones - Infinix
  { id: 'infinix-zero', category: 'phones', brand: 'infinix', name: 'Infinix Zero', price: 110000, icon: '📱' },
  { id: 'infinix-hot', category: 'phones', brand: 'infinix', name: 'Infinix Hot 30', price: 90000, icon: '📱' },

  // Phones - Pixel
  { id: 'pixel-8', category: 'phones', brand: 'pixel', name: 'Google Pixel 8', price: 360000, icon: '📱' },
  { id: 'pixel-7a', category: 'phones', brand: 'pixel', name: 'Pixel 7a', price: 155000, icon: '📱' },

  // Phones - Itel
  { id: 'itel-vision', category: 'phones', brand: 'itel', name: 'Itel Vision 3', price: 45000, icon: '📱' },
  { id: 'itel-a78', category: 'phones', brand: 'itel', name: 'Itel A78', price: 35000, icon: '📱' },

  // Tablets
  { id: 'tab-s8', category: 'tablets', brand: 'samsung', name: 'Samsung Tab S8', price: 310000, icon: '📱' },
  { id: 'tab-huawei', category: 'tablets', brand: 'huawei', name: 'Huawei MatePad', price: 140000, icon: '📱' },
  { id: 'tab-lenovo', category: 'tablets', brand: 'lenovo', name: 'Lenovo Tab P11', price: 105000, icon: '📱' },

  // iPads
  { id: 'ipad-pro', category: 'ipads', brand: 'apple', name: 'iPad Pro 11"', price: 680000, icon: '🔲' },
  { id: 'ipad-air', category: 'ipads', brand: 'apple', name: 'iPad Air', price: 320000, icon: '🔲' },
  { id: 'ipad-mini', category: 'ipads', brand: 'apple', name: 'iPad Mini', price: 240000, icon: '🔲' },
];

// ---------- DOM REFS ----------
const sections = {
  home: document.getElementById('home'),
  phones: document.getElementById('phones'),
  tablets: document.getElementById('tablets'),
  ipads: document.getElementById('ipads')
};
const featuredGrid = document.getElementById('featuredGrid');
const phonesGrid = document.getElementById('phonesGrid');
const tabletsGrid = document.getElementById('tabletsGrid');
const ipadsGrid = document.getElementById('ipadsGrid');

const navButtons = document.querySelectorAll('.nav-btn');
const ctaButtons = document.querySelectorAll('.cta-btn');
const subnavButtons = document.querySelectorAll('.subnav-btn');

const cartBtn = document.getElementById('cartBtn');
const cartPanel = document.getElementById('cartPanel');
const closeCart = document.getElementById('closeCart');
const cartItemsEl = document.getElementById('cartItems');
const cartCountEl = document.getElementById('cartCount');
const cartSubtotalEl = document.getElementById('cartSubtotal');
const toast = document.getElementById('toast');
const clearCartBtn = document.getElementById('clearCart');
const checkoutBtn = document.getElementById('checkoutBtn');

// ---------- CART STATE ----------
let cart = {}; // { productId: qty, ... }
loadCartFromStorage();

// ---------- RENDER HELPERS ----------
function formatPrice(n) {
  // display as Naira with commas (digit-by-digit safe)
  const s = Math.trunc(n).toString().split('').reverse();
  let out = [];
  for (let i = 0; i < s.length; i++) {
    out.push(s[i]);
    if ((i+1) % 3 === 0 && i !== s.length -1) out.push(',');
  }
  return '₦' + out.reverse().join('');
}

function createCard(product) {
  const el = document.createElement('div');
  el.className = 'card';
  el.innerHTML = `
    <div class="thumb">${product.icon}</div>
    <h3>${product.name}</h3>
    <div class="brand">${product.brand.toUpperCase()}</div>
    <div class="price">${formatPrice(product.price)}</div>
    <div class="meta">
      <button class="add-btn" data-id="${product.id}">Add to cart</button>
      <div class="small-meta">Model: ${product.id}</div>
    </div>
  `;
  return el;
}

function renderGrid(containerEl, productList) {
  containerEl.innerHTML = '';
  productList.forEach(p => {
    containerEl.appendChild(createCard(p));
  });
  // attach event listeners to add buttons
  containerEl.querySelectorAll('.add-btn').forEach(btn => {
    const id = btn.dataset.id;
    if (cart[id]) {
      btn.textContent = 'Added to cart';
      btn.disabled = true;
    }
    btn.addEventListener('click', () => handleAddToCart(id, btn));
  });
}

function renderAllSections() {
  // featured: top 6 priced items for showcase
  const featured = PRODUCTS.slice().sort((a,b)=> b.price - a.price).slice(0,6);
  renderGrid(featuredGrid, featured);

  renderGrid(phonesGrid, PRODUCTS.filter(p => p.category === 'phones'));
  renderGrid(tabletsGrid, PRODUCTS.filter(p => p.category === 'tablets'));
  renderGrid(ipadsGrid, PRODUCTS.filter(p => p.category === 'ipads'));

  updateCartUI();
}

// ---------- CART LOGIC ----------
function handleAddToCart(productId, btn) {
  // add 1 unit, disable button & show toast
  if (!cart[productId]) cart[productId] = 0;
  cart[productId] += 1;
  saveCartToStorage();
  updateCartUI();

  // visual
  btn.textContent = 'Added to cart';
  btn.disabled = true;
  showToast('Added to cart ✓');
}

function buildCartItems() {
  cartItemsEl.innerHTML = '';
  const keys = Object.keys(cart);
  if (keys.length === 0) {
    cartItemsEl.innerHTML = '<div style="opacity:.9;padding:18px;text-align:center">Your cart is empty.</div>';
    return;
  }
  keys.forEach(id => {
    const prod = PRODUCTS.find(p => p.id === id);
    if (!prod) return;
    const qty = cart[id];
    const item = document.createElement('div');
    item.className = 'cart-item';
    item.innerHTML = `
      <div class="ci-thumb">${prod.icon}</div>
      <div class="ci-info">
        <div class="ci-title">${prod.name}</div>
        <div class="ci-meta">${formatPrice(prod.price)} × ${qty} = ${formatPrice(prod.price * qty)}</div>
      </div>
      <div class="ci-actions">
        <button class="small-btn" data-id="${id}" data-action="dec">-</button>
        <button class="small-btn" data-id="${id}" data-action="inc">+</button>
        <button class="small-btn" data-id="${id}" data-action="rem">Remove</button>
      </div>
    `;
    cartItemsEl.appendChild(item);
  });

  // attach action handlers
  cartItemsEl.querySelectorAll('.small-btn').forEach(b=>{
    b.addEventListener('click', ()=> {
      const id = b.dataset.id;
      const action = b.dataset.action;
      if (action === 'inc') {
        cart[id] = (cart[id]||0) + 1;
      } else if (action === 'dec') {
        cart[id] = Math.max(0,(cart[id]||0) - 1);
        if (cart[id] === 0) delete cart[id];
      } else if (action === 'rem') {
        delete cart[id];
      }
      // Re-enable add button if product removed
      const addBtn = document.querySelector(`.add-btn[data-id="${id}"]`);
      if (!cart[id] && addBtn) {
        addBtn.disabled = false;
        addBtn.textContent = 'Add to cart';
      }
      saveCartToStorage();
      updateCartUI();
    });
  });
}

function calculateSubtotal() {
  let total = 0;
  for (const id in cart) {
    const p = PRODUCTS.find(x => x.id === id);
    if (p) total += p.price * cart[id];
  }
  return total;
}

function updateCartUI() {
  // count = sum qty
  let count = 0;
  for (const k in cart) count += cart[k];
  cartCountEl.textContent = count;
  cartSubtotalEl.textContent = formatPrice(calculateSubtotal());
  buildCartItems();
  // disable add buttons for items present in cart
  document.querySelectorAll('.add-btn').forEach(btn=>{
    const id = btn.dataset.id;
    if (cart[id]) {
      btn.disabled = true;
      btn.textContent = 'Added to cart';
    } else {
      btn.disabled = false;
      btn.textContent = 'Add to cart';
    }
  });
}

// ---------- STORAGE ----------
function saveCartToStorage(){
  try {
    localStorage.setItem('gadgethub_cart_v1', JSON.stringify(cart));
  } catch(e) {
    console.warn('Could not save cart', e);
  }
}
function loadCartFromStorage(){
  try {
    const raw = localStorage.getItem('gadgethub_cart_v1');
    if (raw) cart = JSON.parse(raw);
    else cart = {};
  } catch(e) { cart = {} }
}

// ---------- UI INTERACTIONS ----------
function showToast(msg='Added') {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(()=> toast.classList.remove('show'), 1600);
}

// open/close cart
cartBtn.addEventListener('click', ()=> cartPanel.classList.add('open'));
closeCart.addEventListener('click', ()=> cartPanel.classList.remove('open'));
clearCartBtn.addEventListener('click', ()=>{
  cart = {};
  saveCartToStorage();
  renderAllSections();
  showToast('Cart cleared');
});

// checkout (demo)
checkoutBtn.addEventListener('click', ()=>{
  if (Object.keys(cart).length === 0) {
    alert('Your cart is empty.');
    return;
  }
  // for demo, just clear cart and show thank you
  alert('Thank you for your purchase! (Demo checkout)');
  cart = {};
  saveCartToStorage();
  renderAllSections();
  cartPanel.classList.remove('open');
});

// nav switching
navButtons.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    navButtons.forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const section = btn.dataset.section;
    document.querySelectorAll('.page-section').forEach(s=> s.classList.remove('active-section'));
    if (sections[section]) sections[section].classList.add('active-section');
    // scroll to top
    window.scrollTo({top:0,behavior:'smooth'});
  });
});

// CTA quick links
ctaButtons.forEach(a=>{
  a.addEventListener('click', ()=> {
    const target = a.dataset.sectionTarget;
    document.querySelector(`.nav-btn[data-section="${target}"]`).click();
  });
});

// phones subnav filter
subnavButtons.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    subnavButtons.forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const brand = btn.dataset.brand;
    const list = PRODUCTS.filter(p => p.category === 'phones' && (brand==='all' ? true : p.brand===brand));
    renderGrid(phonesGrid, list);
  });
});

// hamburger toggler for small screens
const hamburger = document.getElementById('hamburger');
hamburger && hamburger.addEventListener('click', ()=>{
  // simple toggling show/hide of nav menu for narrow screens
  const mainNav = document.querySelector('.main-nav');
  if (mainNav.style.display === 'flex') mainNav.style.display = 'none';
  else mainNav.style.display = 'flex';
});

// initial render
renderAllSections();
