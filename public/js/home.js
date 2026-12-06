import { api } from './api.js';
import { loadUser } from './auth.js';
import { mountLayout, itemCard, emptyState, readFlash, showToast } from './ui.js';

await loadUser();
mountLayout('home');

const flash = readFlash();
if (flash) showToast(flash);

const grid = document.getElementById('recentItems');
const tabs = document.getElementById('recentTabs');

async function loadRecent(type = '') {
    grid.innerHTML = '<p class="muted">Loading recent items…</p>';

    try {
        const query = type ? `?type=${type}` : '';
        const { items } = await api(`/items/recent${query}`);
        grid.innerHTML = items.length
            ? items.map(itemCard).join('')
            : emptyState('Nothing reported yet', 'Be the first to post an item on the portal.', '<a href="report.html" class="btn btn-primary">Report an item</a>');
    } catch (error) {
        grid.innerHTML = emptyState('Unable to load items', error.message);
    }
}

tabs.addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (!chip) return;

    tabs.querySelectorAll('.chip').forEach((button) => button.classList.remove('active'));
    chip.classList.add('active');
    loadRecent(chip.dataset.type);
});

await loadRecent();
