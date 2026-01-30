const API_URL = 'http://localhost:3000';

// Usamos DOMContentLoaded para asegurar que el HTML ya exista
document.addEventListener('DOMContentLoaded', () => {
    fetchUserOrders();
    setupUserProfile();
});

async function fetchUserOrders() {
    const container = document.getElementById('orders-history-container');
    const totalStat = document.getElementById('stat-total');
    const pointsStat = document.getElementById('stat-points');

    // Verificación de seguridad: si no existe el contenedor, no seguimos
    if (!container) return;

    try {
        const response = await fetch(`${API_URL}/orders`);
        
        if (!response.ok) throw new Error("Error en el servidor");
        
        const orders = await response.json();

        // Actualizar estadísticas (Total de órdenes y Puntos)
        if (totalStat) totalStat.innerText = orders.length;
        if (pointsStat) pointsStat.innerText = orders.length * 10;

        if (orders.length === 0) {
            container.innerHTML = `
                <div class="text-center py-20 opacity-40">
                    <p class="text-6xl mb-4">📦</p>
                    <p class="font-bold text-gray-500">No orders found yet</p>
                </div>`;
            return;
        }

        // Renderizar tarjetas (Las más recientes arriba)
        // Usamos una copia del array para no mutar el original
        const sortedOrders = [...orders].reverse();

        container.innerHTML = sortedOrders.map(order => {
            const date = new Date(order.date).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric'
            });

            // Forzamos que el total sea número para evitar el "NaN"
            const totalValue = parseFloat(order.total) || 0;

            // Clases de estado dinámicas
            const status = order.status || 'Preparing';
            let statusClass = 'bg-orange-100 text-orange-600'; // Default: Preparing
            
            if (status === 'Delivered') statusClass = 'bg-green-100 text-green-600';
            if (status === 'Cancelled') statusClass = 'bg-red-100 text-red-600';

            return `
                <div class="bg-white p-6 rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.03)] border border-gray-50 flex items-center justify-between mb-4 transition-all hover:shadow-md">
                    <div class="flex items-center gap-5">
                        <div class="bg-gray-50 w-16 h-16 rounded-2xl flex items-center justify-center text-2xl">
                            ${status === 'Delivered' ? '✅' : '🍔'}
                        </div>
                        <div>
                            <h4 class="font-black text-lg text-gray-800">#ORD-${String(order.id).padStart(4, '0')}</h4>
                            <p class="text-gray-400 text-[10px] font-bold uppercase tracking-widest">
                                ${date} • ${order.items ? order.items.length : 0} Items
                            </p>
                        </div>
                    </div>

                    <div class="flex items-center gap-8">
                        <p class="font-black text-xl text-gray-900">$${totalValue.toFixed(2)}</p>
                        
                        <span class="${statusClass} px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest">
                            ${status}
                        </span>

                        <div class="flex gap-3">
                            <button onclick="viewReceipt(${order.id})" class="text-gray-400 font-bold text-xs hover:text-gray-600">View Receipt</button>
                            <button onclick="reorder(${order.id})" class="bg-[#4ade80] hover:bg-green-500 text-white px-6 py-2 rounded-2xl font-bold text-xs shadow-lg shadow-green-100 transition-all">
                                Reorder
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

    } catch (error) {
        console.error("Error cargando órdenes:", error);
        container.innerHTML = `<p class="text-red-400 font-bold text-center">Connection error. Check JSON Server.</p>`;
    }
}

function setupUserProfile() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        const nameEl = document.getElementById('profile-name');
        const emailEl = document.getElementById('profile-email');
        const avatarEl = document.getElementById('profile-pic');

        if (nameEl) nameEl.innerText = user.name;
        if (emailEl) emailEl.innerText = user.email;
        if (avatarEl) avatarEl.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=4ade80&color=fff`;
    }
}

// Funciones globales
window.logout = () => {
    localStorage.clear();
    window.location.href = 'index.html';
};

window.reorder = (id) => {
    // Aquí puedes añadir la lógica para copiar la orden al carrito
    alert("Reordering order #" + id);
    window.location.href = 'menu.html';
};

window.clearAllOrders = async function() {
    // 1. Preguntar al usuario para evitar accidentes
    const confirmacion = confirm("¿Estás seguro de que quieres borrar TODO el historial? Esta acción no se puede deshacer.");
    
    if (confirmacion) {
        try {
            // 2. Obtener todas las órdenes que existen actualmente
            const response = await fetch('http://localhost:3000/orders');
            const orders = await response.json();

            if (orders.length === 0) {
                alert("El historial ya está vacío.");
                return;
            }

            // 3. Crear una lista de peticiones de borrado (una por cada ID)
            const deletePromises = orders.map(order => 
                fetch(`http://localhost:3000/orders/${order.id}`, {
                    method: 'DELETE'
                })
            );

            // 4. Ejecutar todos los borrados al mismo tiempo
            await Promise.all(deletePromises);

            alert("Historial limpiado correctamente.");
            
            // 5. Refrescar la pantalla para que se vea vacía
            // Esta es la función que ya tienes para cargar órdenes
            fetchUserOrders(); 

            // 6. Resetear el contador visual de la derecha
            if(document.getElementById('stat-total')) {
                document.getElementById('stat-total').innerText = '0';
            }

        } catch (error) {
            console.error("Error al limpiar historial:", error);
            alert("Hubo un error al conectar con el servidor.");
        }
    }
};