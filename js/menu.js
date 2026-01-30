/**
 * menu.js - RestorApp Logic
 */

const API_URL = 'http://localhost:3000';
let products = [];
let orderItems = [];

// Selectores
const menuContainer = document.getElementById('menu-container');
const orderContainer = document.getElementById('order-items');
const subtotalEl = document.getElementById('subtotal');
const ivaEl = document.getElementById('iva');
const totalEl = document.getElementById('total');
const confirmBtn = document.getElementById('confirm-order');

// --- 1. CARGA DE DATOS ---
async function fetchProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        // IMPORTANTE: Guardamos los datos en la variable global 'products'
        products = await response.json();
        console.log("Productos cargados:", products); // Revisa que esto salga en la consola (F12)
        renderMenu(products);
    } catch (error) {
        console.error("Error cargando productos:", error);
    }
}

// --- 2. RENDERIZADO DEL MENÚ (Estilo Figma) ---
function renderMenu(items) {
    if (!menuContainer) return;

    menuContainer.innerHTML = items.map(product => `
        <div class="bg-white p-5 rounded-[2.5rem] shadow-[0_10px_30px_rgba(0,0,0,0.03)] border border-gray-50 relative group transition-all hover:-translate-y-1">
            <span class="absolute top-4 left-4 bg-white/90 backdrop-blur-md text-gray-700 text-[10px] font-black px-3 py-1.5 rounded-xl uppercase z-10 shadow-sm">
                ${product.category}
            </span>
            
            <div class="overflow-hidden rounded-[2rem] mb-4">
                <img src="${product.image}" alt="${product.name}" 
                     class="w-full h-48 object-cover transition-transform duration-700 group-hover:scale-110">
            </div>

            <div class="flex justify-between items-center mb-1 px-1">
                <h3 class="font-extrabold text-lg text-gray-800">${product.name}</h3>
                <span class="text-[#4ade80] font-black text-lg">$${product.price.toFixed(2)}</span>
            </div>
            
            <p class="text-gray-400 text-xs px-1 mb-6 line-clamp-2 leading-relaxed">
                ${product.description || 'Deliciosa opción de nuestro menú preparado con ingredientes frescos.'}
            </p>
            
            <button onclick="addToCart(${product.id})" 
                    class="flex items-center gap-2 text-gray-400 hover:text-[#4ade80] font-bold text-sm transition-colors px-1">
                <span class="bg-gray-50 p-2 rounded-full text-lg">🛒</span> 
                Add to order
            </button>
        </div>
    `).join('');
}

// --- 3. LÓGICA DEL CARRITO ---
window.addToCart = function (productId) {
    // Usamos == para evitar errores de tipo (String vs Number)
    const product = products.find(p => p.id == productId);

    if (!product) {
        console.error("No se encontró el producto con ID:", productId);
        return;
    }

    const existing = orderItems.find(item => item.id == productId);

    if (existing) {
        existing.quantity += 1;
    } else {
        orderItems.push({
            ...product,
            quantity: 1
        });
    }
    renderOrder();
};

window.changeQuantity = function (index, delta) {
    orderItems[index].quantity += delta;
    if (orderItems[index].quantity <= 0) {
        orderItems.splice(index, 1);
    }
    renderOrder();
};

window.removeItem = function (index) {
    orderItems.splice(index, 1);
    renderOrder();
};

// --- 4. RENDERIZADO DE LA ORDEN ---
function renderOrder() {
    if (!orderContainer) return;
    orderContainer.innerHTML = '';
    let subtotal = 0;

    if (orderItems.length === 0) {
        orderContainer.innerHTML = `
            <div class="flex flex-col items-center justify-center h-64 opacity-20">
                <span class="text-6xl mb-4">🛍️</span>
                <p class="font-bold">Your cart is empty</p>
            </div>`;
    }

    orderItems.forEach((item, index) => {
        subtotal += item.price * item.quantity;

        const card = document.createElement('div');
        card.className = "flex items-center gap-4 group animate-in fade-in slide-in-from-right-4 duration-300";
        card.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-[1.2rem] object-cover shadow-sm">
            <div class="flex-1">
                <div class="flex justify-between items-start">
                    <p class="font-bold text-sm text-gray-800 leading-tight">${item.name}</p>
                    <p class="font-bold text-sm text-gray-900">$${(item.price * item.quantity).toFixed(2)}</p>
                </div>
                <div class="flex items-center justify-between mt-2">
                    <div class="flex items-center bg-gray-50 rounded-xl px-3 py-1 gap-4 border border-gray-100">
                        <button onclick="changeQuantity(${index}, -1)" class="text-gray-400 hover:text-red-500 font-bold">-</button>
                        <span class="text-xs font-black text-gray-700">${item.quantity}</span>
                        <button onclick="changeQuantity(${index}, 1)" class="text-gray-400 hover:text-green-500 font-bold">+</button>
                    </div>
                    <button onclick="removeItem(${index})" class="text-red-300 text-[10px] uppercase font-black hover:text-red-600 transition-colors">Remove</button>
                </div>
            </div>
        `;
        orderContainer.appendChild(card);
    });

// --- 5. ENVIAR ORDEN AL SERVIDOR Y REDIRIGIR ---
confirmBtn.addEventListener('click', async () => {
    if (orderItems.length === 0) return alert("Your cart is empty!");

    const subtotalValue = orderItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const totalValue = subtotalValue * 1.08; // Subtotal + 8% IVA

    const newOrder = {
        userId: 1, 
        items: orderItems,
        subtotal: subtotalValue,
        total: totalValue,
        status: "Preparing", // Estado inicial según Figma
        date: new Date().toISOString()
    };

    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newOrder)
        });

        if (response.ok) {
            alert("¡Order confirmed!");
            orderItems = [];
            renderOrder();
            // LA CLAVE: Redirigir a la página de órdenes
            window.location.href = 'orders.html'; 
        }
    } catch (error) {
        alert("Error saving order. Is JSON Server running?");
    }
});

// Inicialización
fetchProducts();

    // Cálculos e IVA (8% según diseño Figma)
    const iva = subtotal * 0.08;
    const total = subtotal + iva;

    subtotalEl.innerText = `$${subtotal.toFixed(2)}`;
    ivaEl.innerText = `$${iva.toFixed(2)}`;
    totalEl.innerText = `$${total.toFixed(2)}`;

    // Actualizar badge del carrito si existe
    const badge = document.getElementById('cart-count');
    if (badge) badge.innerText = orderItems.reduce((acc, i) => acc + i.quantity, 0);
}

// Inicialización
fetchProducts();