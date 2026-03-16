document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.getElementById("menu-btn");
  const closeBtn = document.getElementById("close-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const overlay = document.getElementById("overlay");

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      mobileMenu.classList.add("active");
      overlay.classList.remove("hidden");
      setTimeout(() => (overlay.style.opacity = "1"), 10);
    });

    const closeMenu = () => {
      mobileMenu.classList.remove("active");
      overlay.style.opacity = "0";
      setTimeout(() => overlay.classList.add("hidden"), 300);
    };

    if (closeBtn) closeBtn.addEventListener("click", closeMenu);
    if (overlay) overlay.addEventListener("click", closeMenu);
  }

  // Initial load for products and cart
  updateUI();
  renderCart();
  renderProducts();

  if (typeof lucide !== "undefined") lucide.createIcons();
});

// 2. STYLES (Kept your sharp UI)
const sharpStyles = document.createElement("style");
sharpStyles.textContent = `
    #payout-section {
        position: fixed;
        top: 0;
        right: -100%;
        width: 450px;
        height: 100vh;
        background: #ffffff;
        z-index: 1000;
        transition: right 0.4s cubic-bezier(0.25, 1, 0.5, 1);
        display: flex;
        flex-direction: column;
        box-shadow: -20px 0 50px rgba(0,0,0,0.1);
    }
    #payout-section.active { right: 0; }
    @media (max-width: 480px) { #payout-section { width: 100%; } }
    .cart-scroll::-webkit-scrollbar { width: 3px; }
    .cart-scroll::-webkit-scrollbar-thumb { background: #000; }
    .cart-header-sharp { padding: 30px; border-bottom: 2px solid #000; display: flex; justify-content: space-between; align-items: center; }
    .cart-item-sharp { display: grid; grid-template-columns: 80px 1fr auto; gap: 20px; padding: 25px 30px; border-bottom: 1px solid #eee; align-items: center; }
    .item-img-placeholder { width: 80px; height: 100px; background: #f7f7f7; overflow: hidden; display: flex; align-items: center; justify-content: center; }
    .checkout-footer-sharp { padding: 30px; border-top: 1px solid #000; }
    .sharp-btn { width: 100%; background: #000; color: #fff; padding: 20px; font-weight: 800; text-transform: uppercase; letter-spacing: 3px; border: 1px solid #000; }
    .sharp-btn:hover { background: #fff; color: #000; }
    .close-x { cursor: pointer; transition: transform 0.3s ease; }
    .close-x:hover { transform: rotate(90deg); }
`;
document.head.appendChild(sharpStyles);

// 3. CART LOGIC (Persistence & Sidebar)
let cart = JSON.parse(localStorage.getItem("idy_cart")) || [];

function saveCart() {
  localStorage.setItem("idy_cart", JSON.stringify(cart));
}

window.toggleCart = function (isOpen) {
  const payout = document.getElementById("payout-section");
  const overlay = document.getElementById("overlay");
  if (!payout) return;

  if (isOpen) {
    payout.classList.remove("hidden");
    setTimeout(() => payout.classList.add("active"), 10);
    overlay.classList.remove("hidden");
  } else {
    payout.classList.remove("active");
    setTimeout(() => {
      payout.classList.add("hidden");
      overlay.classList.add("hidden");
    }, 400);
  }
};

window.addToCart = function (name, price, img) {
  const numericPrice =
    typeof price === "string"
      ? parseFloat(price.replace(/[^\d.]/g, ""))
      : price;

  // Core change: Actually pushing data to the array
  cart.push({ id: Date.now(), name, price: numericPrice, img });

  saveCart();
  updateUI();
  renderCart();
  window.toggleCart(true); // Automatically show product in sidebar
};

function updateUI() {
  const cartBadge = document.getElementById("cart-count");
  if (cartBadge) cartBadge.textContent = cart.length;
}

function renderCart() {
  const section = document.getElementById("payout-section");
  if (!section) return;

  if (cart.length === 0) {
    section.innerHTML = `
            <div class="cart-header-sharp">
                <h2 class="text-xl font-black italic tracking-tighter">YOUR BAG</h2>
                <div onclick="toggleCart(false)" class="close-x text-2xl">✕</div>
            </div>
            <div class="flex-1 flex flex-col items-center justify-center p-10 text-center">
                <p class="text-gray-400 uppercase tracking-widest text-sm mb-6 font-light">Your bag is empty.</p>
                <button onclick="toggleCart(false)" class="border-b-2 border-black pb-1 font-bold text-sm uppercase tracking-wider">Return to Shop</button>
            </div>`;
    return;
  }

  let subtotal = cart.reduce((acc, item) => acc + item.price, 0);

  section.innerHTML = `
        <div class="cart-header-sharp">
            <h2 class="text-xl font-black italic tracking-tighter">YOUR BAG (${cart.length})</h2>
            <div onclick="toggleCart(false)" class="close-x text-2xl font-light">✕</div>
        </div>
        <div class="flex-1 overflow-y-auto cart-scroll">
            ${cart
              .map(
                (item) => `
                <div class="cart-item-sharp">
                    <div class="item-img-placeholder">
                        <img src="${item.img || ""}" class="w-full h-full object-cover" onerror="this.src='https://via.placeholder.com/80x100?text=IDY'">
                    </div>
                    <div>
                        <h3 class="font-bold text-xs uppercase tracking-widest mb-1 text-black">${item.name}</h3>
                        <p class="text-sm font-medium text-gray-500">₦${item.price.toLocaleString()}</p>
                    </div>
                    <button onclick="removeItem(${item.id})" class="text-gray-300 hover:text-red-600 transition-colors">
                        ✕
                    </button>
                </div>`,
              )
              .join("")}
        </div>
        <div class="checkout-footer-sharp">
            <div class="flex justify-between items-end mb-6">
                <div>
                    <p class="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-1">Subtotal</p>
                    <p class="text-2xl font-black italic tracking-tight">₦${subtotal.toLocaleString()}</p>
                </div>
                <p class="text-[10px] text-gray-400 font-medium">VAT INCLUDED</p>
            </div>
            <button class="sharp-btn" onclick="processCheckout()">Proceed to Checkout</button>
        </div>`;
}

window.removeItem = function (id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
  updateUI();
  renderCart();
};

// 4. CHECKOUT & WHATSAPP
window.processCheckout = function () {
  if (cart.length === 0) return alert("Your bag is empty.");
  renderCheckoutForm();
};

function renderCheckoutForm() {
  const section = document.getElementById("payout-section");
  const subtotal = cart.reduce((sum, item) => sum + item.price, 0);

  section.innerHTML = `
        <div class="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
            <button onclick="renderCart()" class="text-[10px] font-bold tracking-widest uppercase hover:opacity-50">← Back to Bag</button>
            <h2 class="text-[11px] font-black tracking-[0.2em] uppercase">Delivery Details</h2>
        </div>
        <div class="flex-1 overflow-y-auto p-8 space-y-6">
            <div class="space-y-4">
                <input type="text" id="cust-name" placeholder="Full Name" class="w-full border-b border-gray-200 py-3 text-sm focus:border-black outline-none">
                <input type="tel" id="cust-phone" placeholder="Phone Number" class="w-full border-b border-gray-200 py-3 text-sm focus:border-black outline-none">
                <textarea id="cust-address" placeholder="Delivery Address" class="w-full border-b border-gray-200 py-3 text-sm focus:border-black outline-none resize-none"></textarea>
            </div>
            <div class="bg-gray-50 p-4 rounded text-xs font-bold text-green-600">● Payment on Delivery</div>
        </div>
        <div class="p-6 border-t border-gray-100">
            <button onclick="confirmAndSend()" class="sharp-btn">Place Order (WhatsApp)</button>
        </div>`;
}

window.confirmAndSend = function () {
  const name = document.getElementById("cust-name").value;
  const phone = document.getElementById("cust-phone").value;
  const address = document.getElementById("cust-address").value;

  if (!name || !phone || !address)
    return alert("Please fill in all delivery details.");

  const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
  const itemNames = cart.map((i) => `• ${i.name}`).join("%0A");
  const myNumber = "2348036279064";

  const text = `*NEW ORDER - IDY CONCEPTS*%0A%0A*CUSTOMER*%0A${name}%0A${phone}%0A${address}%0A%0A*ITEMS*%0A${itemNames}%0A%0A*TOTAL:* ₦${subtotal.toLocaleString()}`;

  window.open(`https://wa.me/${myNumber}?text=${text}`, "_blank");
  cart = [];
  localStorage.removeItem("idy_cart");
  updateUI();
  window.toggleCart(false);
};

// 5. PRODUCT RENDERING & INVENTORY
const inventory = [
  {
    id: 1,
    name: "Vintage Print Denim Shirt",
    price: 25000,
    cat: "men",
    img: "images/Vintage Print Denim Shirt.jpg",
    isNew: true,
    featured: true,
  },
  {
    id: 2,
    name: "Heavyweight Oversized Tee",
    price: 25000,
    cat: "women",
    img: "images/red.jpg",
    isNew: true,
    featured: false,
  },
  {
    id: 3,
    name: "Essential Cotton Joggers",
    price: 35000,
    cat: "men",
    img: "images/download (13).jpg",
    isNew: true,
    featured: true,
  },
  {
    id: 4,
    name: "Classic Linen Dress",
    price: 45000,
    cat: "women",
    img: "images/arrival-2.jpg",
    isNew: false,
    featured: true,
  },
];

let currentCategory = "women";
let currentSort = "featured";

function renderProducts() {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  let items =
    currentCategory === "all"
      ? [...inventory]
      : inventory.filter((item) => item.cat === currentCategory);

  grid.innerHTML = items
    .map(
      (item) => `
        <div class="child">
            <div class="image-container group relative overflow-hidden bg-gray-50">
                <img src="${item.img}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
                ${item.isNew ? `<span class="absolute top-3 left-3 bg-black text-white text-[10px] px-2 py-1 uppercase">New</span>` : ""}
            </div>
            <div class="mt-4">
                <h3 class="text-sm font-medium text-gray-900">${item.name}</h3>
                <p class="text-sm text-gray-500 mt-1">₦${item.price.toLocaleString()}.00</p>
            </div>
            <button onclick="addToCart('${item.name}', ${item.price}, '${item.img}')" 
                class="add-btn mt-4 w-full border border-black py-2 text-sm font-bold uppercase hover:bg-black hover:text-white transition-all">
                Add to Cart
            </button>
        </div>`,
    )
    .join("");
}

window.filterItems = function (category, element) {
  currentCategory = category;
  document
    .querySelectorAll(".filter-btn")
    .forEach((btn) => btn.classList.remove("bg-black", "text-white"));
  element.classList.add("bg-black", "text-white");
  renderProducts();
};

window.sortProducts = function (type) {
  currentSort = type;
  renderProducts();
};

window.toggleSortMenu = function () {
  const menu = document.getElementById("sort-menu");
  if (menu) menu.classList.toggle("hidden");
};
