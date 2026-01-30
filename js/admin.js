const API_URL = 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', fetchAdminOrders);

async function fetchAdminOrders() {
    try {
        const res = await fetch(`${API_URL}/orders`);
        const orders = await res.json();
        renderAdminTable(orders);
        updateStats(orders);
    } catch (err) { console.error(err); }
}

function renderAdminTable(orders) {
    const tableBody = document.getElementById('admin-orders-table');
    tableBody.innerHTML = orders.reverse().map(order => `
        <tr class="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer" onclick="showOrderDetails('${order.id}')">
            <td class="px-6 py-4 font-bold text-sm">#ORD-${order.id.toString().slice(-4)}</td>
            <td class="px-6 py-4 text-xs text-gray-500">${new Date(order.date).toLocaleString()}</td>
            <td class="px-6 py-4">
                <span class="px-3 py-1 rounded-lg text-[10px] font-black uppercase ${order.status === 'Delivered' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}">
                    ${order.status || 'Preparing'}
                </span>
            </td>
            <td class="px-6 py-4 font-bold text-sm">$${order.total.toFixed(2)}</td>
            <td class="px-6 py-4 text-center">
                <button onclick="event.stopPropagation(); updateStatus('${order.id}', 'Delivered')" 
                    class="bg-green-500 text-white p-2 rounded-lg text-xs hover:bg-green-600">✓</button>
            </td>
        </tr>
    `).join('');
}

async function updateStatus(id, newStatus) {
    await fetch(`${API_URL}/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
    });
    fetchAdminOrders();
}

function updateStats(orders) {
    document.getElementById('admin-total-orders').innerText = orders.length;
    document.getElementById('admin-pending-orders').innerText = orders.filter(o => o.status !== 'Delivered').length;
    const revenue = orders.reduce((acc, curr) => acc + curr.total, 0);
    document.getElementById('admin-revenue').innerText = `$${revenue.toFixed(2)}`;
}