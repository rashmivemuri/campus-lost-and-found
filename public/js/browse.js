import { api, query } from './api.js';
import { loadUser } from './auth.js';
import { mountLayout, itemCard, emptyState, showToast } from './ui.js';

await loadUser();
mountLayout('browse');

const form = document.getElementById('filterForm');
const sortSelect = document.getElementById('sortSelect');
const grid = document.getElementById('browseGrid');
const resultCount = document.getElementById('resultCount');
const pageLabel = document.getElementById('pageLabel');
const previous = document.getElementById('prevPage');
const next = document.getElementById('nextPage');

const initial = query();
['q', 'category', 'location', 'type'].forEach((name) => {
    if (initial.has(name)) form.elements[name].value = initial.get(name);
});
if (initial.has('sort')) sortSelect.value = initial.get('sort');

let page = 1;
let pages = 1;

const currentParams = () => {
    const params = new URLSearchParams();
    ['q', 'category', 'location', 'type'].forEach((name) => {
        const value = form.elements[name].value.trim();
        if (value) params.set(name, value);
    });
    params.set('sort', sortSelect.value);
    params.set('page', String(page));
    return params;
};

async function loadItems() {
    const params = currentParams();
    grid.innerHTML = '<p class="muted">Loading items…</p>';

    try {
        const response = await api(`/items?${params.toString()}`);
        pages = response.pages || 1;
        page = response.page;

        resultCount.textContent = response.total
            ? `${response.total} item${response.total === 1 ? '' : 's'} found · sorted by ${response.sort === 'oldest' ? 'oldest' : 'newest'} date`
            : 'No items found';

        grid.innerHTML = response.items.length
            ? response.items.map(itemCard).join('')
            : emptyState('No matching items', 'Try a different keyword or clear the filters.');

        pageLabel.textContent = `Page ${page} of ${pages}`;
        previous.disabled = page <= 1;
        next.disabled = page >= pages;
        window.history.replaceState({}, '', `browse.html?${params.toString()}`);
    } catch (error) {
        grid.innerHTML = emptyState('Unable to load items', error.message);
    }
}

form.addEventListener('submit', (event) => {
    event.preventDefault();
    page = 1;
    loadItems();
});

sortSelect.addEventListener('change', () => {
    page = 1;
    loadItems();
});

document.getElementById('clearFilters').addEventListener('click', () => {
    form.reset();
    sortSelect.value = 'newest';
    page = 1;
    loadItems();
    showToast('Filters cleared.');
});

previous.addEventListener('click', () => {
    if (page > 1) {
        page -= 1;
        loadItems();
    }
});

next.addEventListener('click', () => {
    if (page < pages) {
        page += 1;
        loadItems();
    }
});

loadItems();
