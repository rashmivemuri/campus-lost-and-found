import { api } from './api.js';
import { loadUser, requireLogin } from './auth.js';
import { mountLayout, escapeHtml, formatDate, badge, emptyState, showToast, readFlash } from './ui.js';

await loadUser();
mountLayout('dashboard');
if (!requireLogin()) throw new Error('Redirecting to login.');

const flash = readFlash();
if (flash) showToast(flash);

const root = document.getElementById('dashboardRoot');
const messageBox = document.getElementById('dashboardMessage');

let items = [];
let submitted = [];
let received = [];

const contactButton = (claim) => ['Approved', 'Completed'].includes(claim.status)
    ? `<button type="button" class="btn btn-outline btn-small" data-action="contact" data-id="${escapeHtml(claim._id)}">Contact details</button>`
    : '';

const itemTable = (list, type, heading, action) => {
    if (!list.length) {
        return emptyState(`No ${type.toLowerCase()} items yet`, 'Reports you publish will appear here.', `<a href="${action}" class="btn btn-primary">Report ${type.toLowerCase()} item</a>`);
    }
    return `
        <div class="panel">
            <div class="panel-header">
                <h2>${heading}</h2>
                <a href="${action}" class="btn btn-light btn-small">+ New report</a>
            </div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Item</th><th>Location</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${list.map((item) => `
                            <tr>
                                <td><a href="item.html?id=${escapeHtml(item._id)}">${escapeHtml(item.title)}</a><br><span class="muted tiny">${escapeHtml(item.category)}</span></td>
                                <td>${escapeHtml(item.location)}</td>
                                <td>${formatDate(item.date)}</td>
                                <td>${badge(item.status)}</td>
                                <td>
                                    <a class="btn btn-light btn-small" href="report.html?edit=${escapeHtml(item._id)}">Edit</a>
                                    <button type="button" class="btn btn-danger btn-small" data-action="delete-item" data-id="${escapeHtml(item._id)}">Delete</button>
                                    <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">
                                        <select data-status-for="${escapeHtml(item._id)}" class="btn btn-light btn-small" style="padding:6px 8px;">
                                            ${['Active', 'Claimed', 'Resolved'].map((status) => `<option ${item.status === status ? 'selected' : ''}>${status}</option>`).join('')}
                                        </select>
                                        <button type="button" class="btn btn-dark btn-small" data-action="save-status" data-id="${escapeHtml(item._id)}">Save</button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
};

const submittedTable = () => {
    if (!submitted.length) {
        return emptyState('No submitted claims', 'When you claim an item, its status will appear here.');
    }
    return `
        <div class="panel">
            <div class="panel-header"><h2>Claims you submitted</h2></div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Item</th><th>Listing owner</th><th>Status</th><th>Submitted</th><th>Action</th></tr></thead>
                    <tbody>
                        ${submitted.map((claim) => `
                            <tr>
                                <td><a href="item.html?id=${escapeHtml(claim.item && claim.item._id)}">${escapeHtml(claim.item ? claim.item.title : 'Removed item')}</a>
                                    <div class="muted tiny">${escapeHtml(claim.message)}</div>
                                </td>
                                <td>${escapeHtml(claim.owner && claim.owner.name ? claim.owner.name : '—')}</td>
                                <td>${badge(claim.status)}</td>
                                <td>${formatDate(claim.createdAt)}</td>
                                <td>${claim.status === 'Pending' ? `<button type="button" class="btn btn-danger btn-small" data-action="withdraw" data-id="${escapeHtml(claim._id)}">Withdraw</button>` : ''} ${contactButton(claim)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
};

const receivedTable = () => {
    if (!received.length) {
        return emptyState('No claims received', 'Claims on your listings will show up here for review.');
    }
    const actions = (claim) => {
        if (claim.status === 'Pending') {
            return `
                <button type="button" class="btn btn-primary btn-small" data-action="claim-status" data-id="${escapeHtml(claim._id)}" data-status="Approved">Approve</button>
                <button type="button" class="btn btn-danger btn-small" data-action="claim-status" data-id="${escapeHtml(claim._id)}" data-status="Rejected">Reject</button>
            `;
        }
        if (claim.status === 'Approved') {
            return `<button type="button" class="btn btn-dark btn-small" data-action="claim-status" data-id="${escapeHtml(claim._id)}" data-status="Completed">Complete</button> ${contactButton(claim)}`;
        }
        return contactButton(claim) || '—';
    };

    return `
        <div class="panel">
            <div class="panel-header"><h2>Claims on your listings</h2></div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Item / explanation</th><th>Claimant</th><th>Status</th><th>Received</th><th>Review</th></tr></thead>
                    <tbody>
                        ${received.map((claim) => `
                            <tr>
                                <td><strong>${escapeHtml(claim.item ? claim.item.title : 'Removed item')}</strong>
                                    <div class="muted tiny">${escapeHtml(claim.message)}</div>
                                    <div class="muted tiny"><em>Details: ${escapeHtml(claim.details)}</em></div>
                                </td>
                                <td>${escapeHtml(claim.claimant && claim.claimant.name ? claim.claimant.name : '—')}</td>
                                <td>${badge(claim.status)}</td>
                                <td>${formatDate(claim.createdAt)}</td>
                                <td>${actions(claim)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
};

function render() {
    const lost = items.filter((item) => item.type === 'LOST');
    const found = items.filter((item) => item.type === 'FOUND');

    document.getElementById('lostCount').textContent = `(${lost.length})`;
    document.getElementById('foundCount').textContent = `(${found.length})`;
    document.getElementById('submittedCount').textContent = `(${submitted.length})`;
    document.getElementById('receivedCount').textContent = `(${received.length})`;

    root.innerHTML = `
        <div class="tab-panel active" data-panel="lost">${itemTable(lost, 'LOST', 'My reported lost items', 'report.html?type=lost')}</div>
        <div class="tab-panel" data-panel="found">${itemTable(found, 'FOUND', 'My reported found items', 'report.html?type=found')}</div>
        <div class="tab-panel" data-panel="submitted">${submittedTable()}</div>
        <div class="tab-panel" data-panel="received">${receivedTable()}</div>
    `;
}

async function load() {
    try {
        const [itemsResponse, submittedResponse, receivedResponse] = await Promise.all([
            api('/items/mine'),
            api('/claims/mine'),
            api('/claims/received')
        ]);
        items = itemsResponse.items;
        submitted = submittedResponse.claims;
        received = receivedResponse.claims;
        render();
    } catch (error) {
        root.innerHTML = emptyState('Dashboard unavailable', error.message);
    }
}

document.getElementById('tabs').addEventListener('click', (event) => {
    const tab = event.target.closest('.tab');
    if (!tab) return;

    document.querySelectorAll('.tab').forEach((button) => button.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.remove('active'));
    tab.classList.add('active');
    root.querySelector(`[data-panel="${tab.dataset.tab}"]`).classList.add('active');
});

root.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const { action, id, status } = button.dataset;

    try {
        if (action === 'delete-item') {
            if (!window.confirm('Delete this listing and its claims?')) return;
            await api(`/items/${id}`, { method: 'DELETE' });
            showToast('Listing deleted.');
        } else if (action === 'save-status') {
            const select = root.querySelector(`[data-status-for="${id}"]`);
            await api(`/items/${id}/status`, { method: 'PATCH', body: { status: select.value } });
            showToast('Item status updated.');
        } else if (action === 'withdraw') {
            await api(`/claims/${id}`, { method: 'DELETE' });
            showToast('Claim withdrawn.');
        } else if (action === 'claim-status') {
            await api(`/claims/${id}/status`, { method: 'PATCH', body: { status } });
            showToast(`Claim marked ${status.toLowerCase()}.`);
        } else if (action === 'contact') {
            const { contact } = await api(`/claims/${id}`);
            const owner = contact && contact.owner ? `${escapeHtml(contact.owner.name)} — ${escapeHtml(contact.owner.email)}` : '—';
            const claimant = contact && contact.claimant ? `${escapeHtml(contact.claimant.name)} — ${escapeHtml(contact.claimant.email)}` : '—';
            messageBox.className = 'alert alert-success';
            messageBox.innerHTML = `<strong>Recovery contact (revealed after approval)</strong><br>Listing owner: ${owner}<br>Claimant: ${claimant}`;
            messageBox.classList.remove('hidden');
            showToast('Contact details revealed for recovery.');
        }
        await load();
    } catch (error) {
        messageBox.className = 'alert alert-error';
        messageBox.textContent = error.message;
        messageBox.classList.remove('hidden');
    }
});

await load();
