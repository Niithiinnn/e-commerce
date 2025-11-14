// Static JS for e-commerce demo (no frameworks).

const PRODUCTS = [
  {id:'p1', title:'Minimal Wooden Chair', price:79.99, category:'furniture', img:'https://images.unsplash.com/photo-1567016543965-4f0b0d9f4d3f?q=80&w=800&auto=format&fit=crop', rating:4.5, description:'Comfortable handcrafted chair made from sustainable wood.'},
  {id:'p2', title:'Slim Laptop - 13 inch', price:999.00, category:'electronics', img:'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=800&auto=format&fit=crop', rating:4.7, description:'Lightweight laptop with long battery life and vibrant display.'},
  {id:'p3', title:'Running Shoes', price:129.99, category:'fashion', img:'https://images.unsplash.com/photo-1528701800489-4766c22a9ed4?q=80&w=800&auto=format&fit=crop', rating:4.3, description:'Breathable running shoes built for comfort and speed.'},
  {id:'p4', title:'Wireless Headphones', price:199.00, category:'electronics', img:'https://images.unsplash.com/photo-1585386959984-a4155223f2d9?q=80&w=800&auto=format&fit=crop', rating:4.6, description:'Noise-cancelling over-ear headphones with 30h battery life.'},
  {id:'p5', title:'Ceramic Coffee Mug', price:14.99, category:'home', img:'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=800&auto=format&fit=crop', rating:4.2, description:'Hand-glazed ceramic mug for daily coffee rituals.'},
  {id:'p6', title:'Smartphone Case', price:19.99, category:'accessories', img:'https://images.unsplash.com/photo-1536305030013-8b0d2f0c1b7b?q=80&w=800&auto=format&fit=crop', rating:4.0, description:'Slim, shock-absorbent smartphone case.'}
];

// Utilities
const fmt = n => n.toLocaleString('en-IN',{style:'currency',currency:'INR'});
const $ = s => document.querySelector(s);
const qs = s => document.querySelectorAll(s);

// App state
let cart = {};
const STORAGE_KEY = 'capstone_static_cart_v1';

function loadCart(){ try{ const raw = localStorage.getItem(STORAGE_KEY); cart = raw?JSON.parse(raw):{} }catch(e){ cart = {} } }
function saveCart(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); broadcastCart(); updateCartUI(); }

// BroadcastChannel for simple realtime across tabs
const bc = ('BroadcastChannel' in window) ? new BroadcastChannel('capstone-cart-static') : null;
if(bc){ bc.onmessage = (e)=>{ if(e.data?.type==='cart_update'){ cart = e.data.cart || {}; updateCartUI(); } } }
function broadcastCart(){ if(bc) bc.postMessage({type:'cart_update', cart}); }

// Render products
function renderProducts(list){
  const root = $('#productList');
  root.innerHTML = '';
  list.forEach(p=>{
    const el = document.createElement('article');
    el.className = 'card';
    el.innerHTML = `
      <div class="imgwrap"><img loading="lazy" src="${p.img}" alt="${p.title}"></div>
      <div class="body">
        <div class="title">${p.title}</div>
        <div class="desc">${p.description}</div>
        <div class="meta">
          <div><strong>${fmt(p.price)}</strong><div class="muted">${p.rating} ★</div></div>
          <button class="addsmall" data-id="${p.id}">Add</button>
        </div>
      </div>`;
    // click image opens modal
    el.querySelector('.imgwrap').addEventListener('click', ()=>openModal(p));
    el.querySelector('.addsmall').addEventListener('click', (ev)=>{ ev.stopPropagation(); addToCart(p.id); });
    root.appendChild(el);
  });
}

// Filters & search
function buildCategories(){
  const sel = $('#category');
  const cats = ['all', ...new Set(PRODUCTS.map(p=>p.category))];
  cats.forEach(c=>{
    const o = document.createElement('option'); o.value = c; o.textContent = c.toUpperCase(); sel.appendChild(o);
  });
}
function applyFilters(){ const q = $('#search').value.trim().toLowerCase(); const cat = $('#category').value;
  const filtered = PRODUCTS.filter(p=> (cat==='all' || p.category===cat) && ( !q || p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) ));
  renderProducts(filtered);
}

// Modal
function openModal(p){ $('#modal').classList.add('show'); $('#modal').setAttribute('aria-hidden','false');
  $('#modalImg').src = p.img; $('#modalTitle').textContent = p.title; $('#modalDesc').textContent = p.description; $('#modalPrice').textContent = fmt(p.price);
  $('#modalCategory').textContent = p.category;
  $('#modalAdd').dataset.id = p.id;
}
function closeModal(){ $('#modal').classList.remove('show'); $('#modal').setAttribute('aria-hidden','true'); }

// Cart operations
function addToCart(id, qty=1){ cart[id] = (cart[id]||0)+qty; saveCart(); }
function removeFromCart(id){ delete cart[id]; saveCart(); }
function setQty(id, qty){ if(qty<=0) removeFromCart(id); else { cart[id]=qty; saveCart(); } }
function cartItems(){ return Object.entries(cart).map(([id,q])=>{ const p = PRODUCTS.find(x=>x.id===id); return p?({...p,qty:q}):null }).filter(Boolean); }

// Update cart UI
function updateCartUI(){
  const items = cartItems();
  $('#cartCount').textContent = items.reduce((s,it)=>s+it.qty,0);
  const container = $('#cartItems');
  container.innerHTML = '';
  if(items.length===0){ container.innerHTML = '<p class="muted">Cart is empty.</p>'; $('#cartTotal').textContent = fmt(0); return; }
  let total=0;
  items.forEach(it=>{
    total += it.price*it.qty;
    const div = document.createElement('div'); div.className='item';
    div.innerHTML = `
      <img src="${it.img}" alt="${it.title}">
      <div style="flex:1">
        <div style="font-weight:600">${it.title}</div>
        <div class="muted">${fmt(it.price)}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;align-items:center">
        <div style="display:flex;gap:6px">
          <button class="qtydec" data-id="${it.id}">-</button>
          <div>${it.qty}</div>
          <button class="qtyinc" data-id="${it.id}">+</button>
        </div>
        <button class="remove" data-id="${it.id}">Remove</button>
      </div>`;
    container.appendChild(div);
  });
  $('#cartTotal').textContent = fmt(total);

  // attach handlers
  qs('.qtyinc').forEach(b=>b.addEventListener('click', e=>{ const id=e.currentTarget.dataset.id; setQty(id, (cart[id]||0)+1); }));
  qs('.qtydec').forEach(b=>b.addEventListener('click', e=>{ const id=e.currentTarget.dataset.id; setQty(id, (cart[id]||0)-1); }));
  qs('.remove').forEach(b=>b.addEventListener('click', e=>{ removeFromCart(e.currentTarget.dataset.id); }));
}

// UI wiring
document.addEventListener('DOMContentLoaded', ()=>{
  buildCategories();
  renderProducts(PRODUCTS);
  loadCart();
  updateCartUI();

  // events
  $('#search').addEventListener('input', debounce(applyFilters, 200));
  $('#category').addEventListener('change', applyFilters);

  // cart drawer
  $('#cartBtn').addEventListener('click', ()=>{ $('#cartDrawer').classList.toggle('open'); $('#cartDrawer').setAttribute('aria-hidden', !$('#cartDrawer').classList.contains('open')); });
  $('#closeCart').addEventListener('click', ()=>{ $('#cartDrawer').classList.remove('open'); $('#cartDrawer').setAttribute('aria-hidden','true'); });
  $('#checkout').addEventListener('click', ()=>{ alert('Checkout demo — integrate a payments API for real orders.'); });

  // modal
  $('#closeModal').addEventListener('click', closeModal);
  $('#modalAdd').addEventListener('click', (e)=>{ addToCart(e.currentTarget.dataset.id); closeModal(); });

  // keyboard accessibility: Esc closes modal
  document.addEventListener('keydown', (e)=>{ if(e.key==='Escape'){ closeModal(); $('#cartDrawer').classList.remove('open'); } });

  // simple gesture: tap product image already opens modal
});

// small helpers
function debounce(fn, wait){ let t; return function(...a){ clearTimeout(t); t=setTimeout(()=>fn.apply(this,a), wait); }; }
