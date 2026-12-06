import { api, query } from './api.js';
import { loadUser, getUser } from './auth.js';
import {
    mountLayout, escapeHtml, formatDate, badge, imageHtml,
    showToast, setFlash, readFlash, showMessage, hideMessage,
    setLoading, emptyState
} from './ui.js';

await loadUser();
mountLayout('browse');

const flash = readFlash();
if (flash) showToast(flash);

const root = document.getElementById('detailRoot');
const itemId = query().get('id');

if (!itemId) {
    root.innerHTML = emptyState('No item selected', 'Choose an item from the browse page.', '<a href="browse.html" class="btn btn-primary">Browse items</a>');
} else {
    await loadItem();
}

async function loadItem() {
    try {
        const { item } = await api(`/items/${itemId}`);
        const user = getUser();
        const ownerId = item.owner && item.owner._id ? item.owner._id : item.owner;
        const isOwner = Boolean(user && (ownerId === user.id || user.role === 'admin'));

        let myClaim = null;
        if (user && !isOwner) {
            try {
                const { claims } = await api('/claims/mine');
                myClaim = claims.find((claim) => claim.item && claim.item._id === itemId);
            } catch (error) {
                myClaim = null;
            }
        }

        let claimArea = '';
        if (!user) {
            claimArea = `
                <div class="claim-box">
                    <h2>Think this is yours?</h2>
                    <p class="muted">Log in to send a private claim with identifying details.</p>
                    <a class="btn btn-primary" style="margin-top:12px;" href="login.html?returnTo=${encodeURIComponent(`item.html?id=${itemId}`)}">Login to claim</a>
                </div>
            `;
        } else if (isOwner) {
            claimArea = `
                <div class="claim-box">
                    <h2>Manage this listing</h2>
                    <div class="alert alert-info">This is your own listing, so you cannot claim it. Claims from other students will appear in your dashboard.</div>
                    <div class="button-row">
                        <a class="btn btn-light btn-small" href="report.html?edit=${escapeHtml(item._id)}">Edit details</a>
                        <button type="button" class="btn btn-danger btn-small" id="deleteItem">Delete listing</button>
                    </div>
                    <div class="field" style="margin-top:18px;max-width:240px;">
                        <label for="statusSelect">Item status</label>
                        <select id="statusSelect">
                            ${['Active', 'Claimed', 'Resolved'].map((status) => `<option ${item.status === status ? 'selected' : ''}>${status}</option>`).join('')}
                        </select>
                    </div>
                    <button type="button" class="btn btn-dark btn-small" id="saveStatus" style="margin-top:10px;">Save status</button>
                </div>
            `;
        } else if (myClaim) {
            claimArea = `
                <div class="claim-box">
                    <h2>Your claim</h2>
                    <p class="muted">Status: ${badge(myClaim.status)}</p>
                    <p class="muted tiny" style="margin-top:8px;">${escapeHtml(myClaim.message)}</p>
                    ${['Approved', 'Completed'].includes(myClaim.status) ? '<p class="muted tiny" style="margin-top:8px;">Approved: recovery contact details are available in your dashboard.</p>' : ''}
                    <a href="dashboard.html" class="btn btn-light btn-small" style="margin-top:12px;">Track claim in dashboard</a>
                </div>
            `;
        } else if (item.status === 'Resolved') {
            claimArea = `
                <div class="claim-box">
                    <h2>This item has been resolved</h2>
                    <p class="muted">New claims are no longer accepted for this listing.</p>
                </div>
            `;
        } else {
            claimArea = `
                <div class="claim-box">
                    <h2>Claim this item</h2>
                    <p class="muted">Explain why you believe it is yours. Your contact details stay private until the owner approves.</p>
                    <div id="claimMessage" class="alert hidden"></div>
                    <form id="claimForm" class="form-grid" style="margin-top:16px;">
                        <div class="field full">
                            <label for="message">Your explanation *</label>
                            <textarea id="message" name="message" placeholder="Where and when did you lose it?" required></textarea>
                        </div>
                        <div class="field full">
                            <label for="details">Identifying details *</label>
                            <input type="text" id="details" name="details" placeholder="e.g. cracked screen, blue keychain" maxlength="500" required>
                        </div>
                        <div class="field full">
                            <button type="submit" class="btn btn-primary" id="submitClaim">Submit claim</button>
                        </div>
                    </form>
                </div>
            `;
        }

        root.innerHTML = `
            <div class="detail-layout">
                ${imageHtml(item, 'detail-image')}
                <div class="detail-panel">
                    <div class="item-meta">
                        <span class="item-status ${item.type.toLowerCase()}">${escapeHtml(item.type)} ITEM</span>
                        ${badge(item.status)}
                    </div>
                    <h1 style="margin-top:16px;">${escapeHtml(item.title)}</h1>
                    <div class="detail-meta">
                        <span>Location: ${escapeHtml(item.location)}</span>
                        <span>Date: ${formatDate(item.date)}</span>
                        <span>Category: ${escapeHtml(item.category)}</span>
                        <span>Reported by: ${escapeHtml(item.owner && item.owner.name ? item.owner.name : 'Campus member')}</span>
                    </div>
                    <p class="detail-description">${escapeHtml(item.description)}</p>
                    <div class="detail-actions">
                        <a href="browse.html" class="btn btn-light btn-small">← Back to browse</a>
                        <a href="report.html?type=${item.type === 'LOST' ? 'FOUND' : 'LOST'}" class="btn btn-outline btn-small">Report a matching ${item.type === 'LOST' ? 'found' : 'lost'} item</a>
                    </div>
                    ${claimArea}
                </div>
            </div>
        `;

        wireActions(item, isOwner);
    } catch (error) {
        root.innerHTML = emptyState('Item unavailable', error.message, '<a href="browse.html" class="btn btn-primary">Browse items</a>');
    }
}

function wireActions(item, isOwner) {
    const deleteButton = document.getElementById('deleteItem');
    if (deleteButton) {
        deleteButton.addEventListener('click', async () => {
            if (!window.confirm('Delete this listing and all claims on it? This cannot be undone.')) return;
            try {
                await api(`/items/${item._id}`, { method: 'DELETE' });
                setFlash('Listing deleted successfully.');
                window.location.href = 'dashboard.html';
            } catch (error) {
                showToast(error.message, 'error');
            }
        });
    }

    const saveStatus = document.getElementById('saveStatus');
    if (saveStatus) {
        saveStatus.addEventListener('click', async () => {
            const status = document.getElementById('statusSelect').value;
            try {
                await api(`/items/${item._id}/status`, { method: 'PATCH', body: { status } });
                showToast(`Item status set to ${status}.`);
                await loadItem();
            } catch (error) {
                showToast(error.message, 'error');
            }
        });
    }

    const claimForm = document.getElementById('claimForm');
    if (claimForm) {
        claimForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const messageBox = document.getElementById('claimMessage');
            hideMessage(messageBox);
            const button = document.getElementById('submitClaim');
            setLoading(button, true, 'Submitting…');

            try {
                await api('/claims', {
                    method: 'POST',
                    body: {
                        itemId: item._id,
                        message: claimForm.elements.message.value,
                        details: claimForm.elements.details.value
                    }
                });
                showToast('Claim submitted. The listing owner will review it.');
                await loadItem();
            } catch (error) {
                showMessage(messageBox, error.message);
                setLoading(button, false, 'Submit claim');
            }
        });
    }
}
