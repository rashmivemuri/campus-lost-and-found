import { api } from './api.js';
import { loadUser, requireAdmin } from './auth.js';
import { mountLayout, escapeHtml, formatDate, badge, emptyState, showToast, readFlash } from './ui.js';

await loadUser();
mountLayout('dashboard');
if (!requireAdmin()) throw new Error('Redirecting to dashboard.');

const flash = readFlash();
if (flash) showToast(flash);

const root = document.getElementById('adminRoot');

const bars = (rows, labelKey, valueKey) => {
    if (!rows.length) return '<p class="muted">No data yet.</p>';
    const max = Math.max(...rows.map((row) => row[valueKey]), 1);
    return rows.map((row) => `
        <div class="bar-row">
            <div class="bar-label"><span>${escapeHtml(row[labelKey])}</span><strong>${row[valueKey]}</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.round((row[valueKey] / max) * 100)}%;"></div></div>
        </div>
    `).join('');
};

const claimActions = (claim) => {
    if (claim.status === 'Pending') {
        return `
            <button type="button" class="btn btn-primary btn-small" data-action="claim-status" data-id="${escapeHtml(claim._id)}" data-status="Approved">Approve</button>
            <button type="button" class="btn btn-danger btn-small" data-action="claim-status" data-id="${escapeHtml(claim._id)}" data-status="Rejected">Reject</button>
        `;
    }
    if (claim.status === 'Approved') {
        return `<button type="button" class="btn btn-dark btn-small" data-action="claim-status" data-id="${escapeHtml(claim._id)}" data-status="Completed">Complete</button>`;
    }
    return '—';
};

function render(data) {
    const { stats, breakdown, recentItems, recentClaims } = data;

    root.innerHTML = `
        <div class="stat-grid">
            <div class="stat-card"><p>Total users</p><strong>${stats.totalUsers}</strong></div>
            <div class="stat-card"><p>Total listings</p><strong>${stats.totalListings}</strong></div>
            <div class="stat-card"><p>Lost items</p><strong>${stats.lostItems}</strong></div>
            <div class="stat-card"><p>Found items</p><strong>${stats.foundItems}</strong></div>
            <div class="stat-card"><p>Pending claims</p><strong>${stats.pendingClaims}</strong></div>
            <div class="stat-card"><p>Resolved items</p><strong>${stats.resolvedItems}</strong></div>
        </div>

        <div class="chart-grid">
            <div class="panel">
                <div class="panel-header"><h2>Items by category</h2></div>
                ${bars(breakdown.categories, 'category', 'count')}
            </div>
            <div class="panel">
                <div class="panel-header"><h2>Claim status summary</h2></div>
                ${bars(breakdown.claimStatuses, 'status', 'count')}
            </div>
        </div>

        <div class="dashboard-grid">
            <div class="panel">
                <div class="panel-header"><h2>Recent listings</h2></div>
                ${recentItems.length ? `
                    <div class="table-wrap">
                        <table>
                            <thead><tr><th>Item</th><th>Type</th><th>Location</th><th>Reported</th></tr></thead>
                            <tbody>
                                ${recentItems.map((item) => `
                                    <tr>
                                        <td><a href="item.html?id=${escapeHtml(item._id)}">${escapeHtml(item.title)}</a></td>
                                        <td><span class="badge ${item.type.toLowerCase()}">${escapeHtml(item.type)}</span></td>
                                        <td>${escapeHtml(item.location)}</td>
                                        <td>${formatDate(item.createdAt)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : '<p class="muted">No listings yet.</p>'}
            </div>

            <div class="panel">
                <div class="panel-header"><h2>Recent claims</h2></div>
                ${recentClaims.length ? `
                    <div class="row-list">
                        ${recentClaims.map((claim) => `
                            <div class="row-item">
                                <div>
                                    <h4>${escapeHtml(claim.item ? claim.item.title : 'Removed item')}</h4>
                                    <p>${escapeHtml(claim.claimant && claim.claimant.name ? claim.claimant.name : 'Unknown')} · ${formatDate(claim.createdAt)}</p>
                                </div>
                                ${badge(claim.status)}
                            </div>
                        `).join('')}
                    </div>
                ` : '<p class="muted">No claims yet.</p>'}
            </div>

            <div class="panel">
                <div class="panel-header"><h2>Manage listings</h2></div>
                ${allItems.length ? `
                    <div class="table-wrap">
                        <table>
                            <thead><tr><th>Item</th><th>Owner</th><th>Status</th><th>Update</th><th>Delete</th></tr></thead>
                            <tbody>
                                ${allItems.map((item) => `
                                    <tr>
                                        <td><a href="item.html?id=${escapeHtml(item._id)}">${escapeHtml(item.title)}</a><br><span class="muted tiny">${escapeHtml(item.type)}</span></td>
                                        <td>${escapeHtml(item.owner && item.owner.name ? item.owner.name : '—')}</td>
                                        <td>${badge(item.status)}</td>
                                        <td>
                                            <div style="display:flex;gap:6px;flex-wrap:wrap;">
                                                <select data-status-for="${escapeHtml(item._id)}" class="btn btn-light btn-small" style="padding:6px 8px;">
                                                    ${['Active', 'Claimed', 'Resolved'].map((status) => `<option ${item.status === status ? 'selected' : ''}>${status}</option>`).join('')}
                                                </select>
                                                <button type="button" class="btn btn-dark btn-small" data-action="save-status" data-id="${escapeHtml(item._id)}">Save</button>
                                            </div>
                                        </td>
                                        <td><button type="button" class="btn btn-danger btn-small" data-action="delete-item" data-id="${escapeHtml(item._id)}">Delete</button></td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : emptyState('No listings', 'Reports will appear here.')}
            </div>

            <div class="panel">
                <div class="panel-header"><h2>Manage claims</h2></div>
                ${allClaims.length ? `
                    <div class="table-wrap">
                        <table>
                            <thead><tr><th>Item / details</th><th>Claimant</th><th>Status</th><th>Review</th></tr></thead>
                            <tbody>
                                ${allClaims.map((claim) => `
                                    <tr>
                                        <td><strong>${escapeHtml(claim.item ? claim.item.title : 'Removed item')}</strong>
                                            <div class="muted tiny">${escapeHtml(claim.message)}</div>
                                            <div class="muted tiny">Details: ${escapeHtml(claim.details)}</div>
                                        </td>
                                        <td>${escapeHtml(claim.claimant && claim.claimant.name ? claim.claimant.name : '—')}</td>
                                        <td>${badge(claim.status)}</td>
                                        <td>${claimActions(claim)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : emptyState('No claims', 'Submitted claims will appear here.')}
            </div>
        </div>
    `;
}

let allItems = [];
let allClaims = [];

async function load() {
    try {
        const [overview, itemsResponse, claimsResponse] = await Promise.all([
            api('/admin/stats'),
            api('/admin/items?limit=50&status=all'),
            api('/admin/claims')
        ]);
        allItems = itemsResponse.items;
        allClaims = claimsResponse.claims;
        render(overview);
    } catch (error) {
        root.innerHTML = emptyState('Admin overview unavailable', error.message);
    }
}

root.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const { action, id, status } = button.dataset;

    try {
        if (action === 'delete-item') {
            if (!window.confirm('Delete this listing and its claims?')) return;
            await api(`/admin/items/${id}`, { method: 'DELETE' });
            showToast('Listing deleted.');
        } else if (action === 'save-status') {
            const select = root.querySelector(`[data-status-for="${id}"]`);
            await api(`/admin/items/${id}/status`, { method: 'PATCH', body: { status: select.value } });
            showToast('Item status updated.');
        } else if (action === 'claim-status') {
            await api(`/admin/claims/${id}/status`, { method: 'PATCH', body: { status } });
            showToast(`Claim marked ${status.toLowerCase()}.`);
        }
        await load();
    } catch (error) {
        showToast(error.message, 'error');
    }
});

await load();
