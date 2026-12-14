const products = [
  {id:1,name:"Лесная история",category:"standard",categoryName:"Классические",price:58900,tag:"Хит продаж",description:"Домик, горка и удобная лестница для активных игр.",image:"https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=900&q=80"},
  {id:2,name:"Солнечный двор",category:"compact",categoryName:"Компактные",price:32900,tag:"Для дачи",description:"Компактный игровой комплекс для небольшого участка.",image:"https://images.unsplash.com/photo-1564429238817-393bd4286b2d?auto=format&fit=crop&w=900&q=80"},
  {id:3,name:"Большое приключение",category:"large",categoryName:"Большие комплексы",price:112500,tag:"Максимум игр",description:"Просторный комплекс с несколькими игровыми зонами.",image:"https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80"},
  {id:4,name:"Маленький исследователь",category:"compact",categoryName:"Компактные",price:27500,tag:"Новинка",description:"Первый игровой уголок для самых юных исследователей.",image:"https://images.unsplash.com/photo-1599629954294-14df9ec8f4b7?auto=format&fit=crop&w=900&q=80"},
  {id:5,name:"Приключения в лесу",category:"standard",categoryName:"Классические",price:74900,tag:"Популярное",description:"Игровая башня с горкой для весёлого отдыха на воздухе.",image:"https://images.unsplash.com/photo-1597735881932-d9664c9f8c99?auto=format&fit=crop&w=900&q=80"},
  {id:6,name:"Городок мечты",category:"large",categoryName:"Большие комплексы",price:139000,tag:"Премиум",description:"Большой комплекс для компании друзей и долгих игр.",image:"https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?auto=format&fit=crop&w=900&q=80"}
];
let cart = JSON.parse(localStorage.getItem("terraCart") || "[]");
const money = value => new Intl.NumberFormat("ru-RU").format(value) + " ₽";
const grid = document.getElementById("productGrid");

function renderProducts(){
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortSelect").value;
  let filtered = products.filter(p => (p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)) && (category === "all" || p.category === category));
  if(sort === "low") filtered.sort((a,b)=>a.price-b.price);
  if(sort === "high") filtered.sort((a,b)=>b.price-a.price);
  grid.innerHTML = filtered.map(p => `<article class="product-card">
    <div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://placehold.co/800x500/F5EBD7/7A8450?text=Terra+Playground'"><span class="product-tag">${p.tag}</span></div>
    <div class="product-info"><span class="product-category">${p.categoryName}</span><h3>${p.name}</h3><p>${p.description}</p>
    <div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-button" data-add="${p.id}">В КОРЗИНУ +</button></div></div>
  </article>`).join("");
  document.getElementById("emptyMessage").hidden = filtered.length !== 0;
}
function saveCart(){localStorage.setItem("terraCart",JSON.stringify(cart));renderCart();}
function addToCart(id){const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});saveCart();showToast("Товар добавлен в корзину");}
function changeQty(id,delta){const item=cart.find(x=>x.id===id);if(!item)return;item.qty+=delta;if(item.qty<=0)cart=cart.filter(x=>x.id!==id);saveCart();}
function cartTotal(){return cart.reduce((sum,item)=>{const p=products.find(x=>x.id===item.id);return sum+(p?p.price*item.qty:0)},0);}
function renderCart(){
  document.getElementById("cartCount").textContent=cart.reduce((s,x)=>s+x.qty,0);
  document.getElementById("cartTotal").textContent=money(cartTotal());
  document.getElementById("formTotal").textContent=money(cartTotal());
  const target=document.getElementById("cartItems");
  if(!cart.length){target.innerHTML='<div class="cart-empty">Корзина пока пуста.<br>Добавьте понравившуюся площадку из каталога.</div>';return;}
  target.innerHTML=cart.map(item=>{const p=products.find(x=>x.id===item.id);if(!p)return "";return `<div class="cart-row"><div><h4>${p.name}</h4><small>${money(p.price)} за шт.</small><div class="quantity"><button data-qty="${p.id}" data-delta="-1">−</button><span>${item.qty}</span><button data-qty="${p.id}" data-delta="1">+</button></div></div><div><strong>${money(p.price*item.qty)}</strong><br><button class="remove-item" data-remove="${p.id}">Удалить</button></div></div>`}).join("");
}
function openCart(){document.getElementById("cartPanel").classList.add("active");document.getElementById("overlay").classList.add("active");}
function closeCart(){document.getElementById("cartPanel").classList.remove("active");document.getElementById("overlay").classList.remove("active");}
function showToast(message){const toast=document.getElementById("toast");toast.textContent=message;toast.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("show"),2400);}

grid.addEventListener("click",e=>{const btn=e.target.closest("[data-add]");if(btn)addToCart(Number(btn.dataset.add));});
document.getElementById("cartItems").addEventListener("click",e=>{
  const qty=e.target.closest("[data-qty]"),remove=e.target.closest("[data-remove]");
  if(qty)changeQty(Number(qty.dataset.qty),Number(qty.dataset.delta));
  if(remove){cart=cart.filter(x=>x.id!==Number(remove.dataset.remove));saveCart();}
});
["searchInput","categoryFilter","sortSelect"].forEach(id=>document.getElementById(id).addEventListener(id==="searchInput"?"input":"change",renderProducts));
document.getElementById("openCart").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);
document.getElementById("overlay").addEventListener("click",closeCart);
document.getElementById("clearCart").addEventListener("click",()=>{cart=[];saveCart();showToast("Корзина очищена");});
document.getElementById("checkoutButton").addEventListener("click",()=>{
  if(!cart.length){showToast("Сначала добавьте товар в корзину");return;}
  closeCart();document.getElementById("checkoutModal").classList.add("active");
});
document.getElementById("closeCheckout").addEventListener("click",()=>document.getElementById("checkoutModal").classList.remove("active"));
document.getElementById("checkoutModal").addEventListener("click",e=>{if(e.target.id==="checkoutModal")e.currentTarget.classList.remove("active");});
document.getElementById("orderForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!cart.length){showToast("Корзина пуста");return;}
  const form=new FormData(e.currentTarget);
  const order={number:"TR-"+Date.now().toString().slice(-7),date:new Date().toLocaleString("ru-RU"),customer:Object.fromEntries(form.entries()),items:cart.map(item=>({...item,product:products.find(p=>p.id===item.id)?.name,price:products.find(p=>p.id===item.id)?.price})),total:cartTotal()};
  const orders=JSON.parse(localStorage.getItem("terraOrders")||"[]");orders.push(order);localStorage.setItem("terraOrders",JSON.stringify(orders));
  cart=[];saveCart();e.currentTarget.reset();document.getElementById("checkoutModal").classList.remove("active");
  showToast("Заявка №"+order.number+" сохранена. Спасибо!");
});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("nav").classList.toggle("open"));
document.querySelectorAll(".nav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("nav").classList.remove("open")));
renderProducts();renderCart();
