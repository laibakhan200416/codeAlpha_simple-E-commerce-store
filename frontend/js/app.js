// Mobile menu toggle
document.querySelector('.menu-toggle').addEventListener('click', () => {
  document.querySelector('.nav-links').classList.toggle('active');
});

// Auto-close mobile menu on link click
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector('.nav-links').classList.remove('active');
  });
});

// Products Data
const products = [
  { id: 1, name: "Green Jacket", price: 49.99, image: "https://tse4.mm.bing.net/th?id=OIF.bSyae%2fLPJQiwS0vvaNOhAg&pid=Api&P=0&h=220" },
  { id: 2, name: "Elegant Watch", price: 89.50, image: "https://tse4.mm.bing.net/th/id/OIP.VUDdOrCSDKke9vcwUC9o6gHaHa?pid=Api&P=0&h=220" },
  { id: 3, name: "Sneakers", price: 69.00, image: "https://tse3.mm.bing.net/th/id/OIP.6-pVUAnVefDIdppT_F5iwAHaHa?pid=Api&P=0&h=220" }
];

// Load Products
function loadProducts() {
  const container = document.getElementById('product-list');
  container.innerHTML = "";
  products.forEach(product => {
    container.innerHTML += `
      <div class="product">
        <img src="${product.image}" alt="${product.name}">
        <h3>${product.name}</h3>
        <p>$${product.price}</p>
        <button class="btn" onclick="addToCart(${product.id})">Add to Cart</button>
      </div>
    `;
  });
}
loadProducts();

// Cart Functionality
let cart = [];

function addToCart(id) {
  const product = products.find(p => p.id === id);
  cart.push(product);
  document.getElementById("cart-count").textContent = cart.length;
  renderCart();
}

function renderCart() {
  const cartItems = document.getElementById("cart-items");
  cartItems.innerHTML = "";
  cart.forEach(item => {
    cartItems.innerHTML += `<p>${item.name} - $${item.price}</p>`;
  });
}

// Checkout
document.getElementById("checkout-btn").addEventListener("click", () => {
  document.getElementById("checkout").classList.remove("hidden");
  window.location.hash = "checkout";
});

document.getElementById("checkout-form").addEventListener("submit", e => {
  e.preventDefault();
  alert("✅ Thanks for shopping with us!");
  cart = [];
  document.getElementById("cart-count").textContent = 0;
  document.getElementById("cart-items").innerHTML = "";
  document.getElementById("checkout").classList.add("hidden");
  window.location.hash = "home";
});
