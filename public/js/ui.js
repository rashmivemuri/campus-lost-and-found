import { getUser, logout } from './auth.js';

export const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const formatDate = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const badge = (label) => {
    const tone = String(label).toLowerCase();
    return `<span class="badge ${escapeHtml(tone)}">${escapeHtml(label)}</span>`;
};

export const imageHtml = (item, className = '') => {
    const image = item && item.image;
    if (!image) {
        return `<div class="${className}"><div class="image-placeholder">FOUND.</div></div>`;
    }
    return `<div class="${className}"><img src="${escapeHtml(image)}" alt="${escapeHtml(item.title || 'Reported item')}"></div>`;
};

export const itemCard = (item) => `
    <article class="item-card">
        ${imageHtml(item, 'item-image')}
        <div class="item-info">
            <div class="item-meta">
                <span class="item-status ${item.type.toLowerCase()}">${escapeHtml(item.type)} ITEM</span>
                <span class="item-date">${formatDate(item.date)}</span>
            </div>
            <h3>${escapeHtml(item.title)}</h3>
            <p class="item-location">${escapeHtml(item.location)} · ${escapeHtml(item.category)}</p>
            <a href="item.html?id=${escapeHtml(item._id)}" class="item-link">View details →</a>
        </div>
    </article>
`;

export const emptyState = (title, message, action = '') => `
    <div class="empty-state">
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(message)}</p>
        ${action}
    </div>
`;

export function setFlash(message) {
    sessionStorage.setItem('found_flash', message);
}

export function readFlash() {
    const message = sessionStorage.getItem('found_flash');
    sessionStorage.removeItem('found_flash');
    return message;
}

export function showToast(message, type = 'success') {
    document.querySelectorAll('.toast').forEach((toast) => toast.remove());
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : ''}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4200);
}

export function showMessage(element, message, type = 'error') {
    if (!element) return;
    element.className = `alert alert-${type}`;
    element.textContent = message;
    element.classList.remove('hidden');
}

export function hideMessage(element) {
    if (element) element.classList.add('hidden');
}

export function setLoading(button, isLoading, originalText = '') {
    if (!button) return;
    button.disabled = isLoading;
    button.textContent = isLoading ? 'Please wait…' : originalText;
}

export function mountLayout(active = '') {
    if (document.querySelector('.site-header')) return;

    document.body.dataset.nav = active;

    const header = document.createElement('header');
    header.className = 'site-header';
    header.innerHTML = `
        <div class="container">
            <nav class="navbar">
                <a href="index.html" class="logo">FOUND.</a>
                <button class="nav-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false">☰</button>
                <ul class="nav-links" id="navLinks"></ul>
            </nav>
        </div>
    `;
    document.body.insertBefore(header, document.body.firstChild);

    const footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.innerHTML = `
        <div class="container">
            <div class="footer-layout">
                <div>
                    <a href="index.html" class="logo">FOUND.</a>
                    <p>A thoughtful campus lost and found portal. Report it, browse it, claim it — all in one calm place.</p>
                </div>
                <div class="footer-links">
                    <div>
                        <h4>Explore</h4>
                        <a href="browse.html">Browse items</a>
                        <a href="report.html?type=lost">Report lost</a>
                        <a href="report.html?type=found">Report found</a>
                    </div>
                    <div>
                        <h4>Account</h4>
                        <a href="login.html">Login</a>
                        <a href="register.html">Register</a>
                        <a href="dashboard.html">Dashboard</a>
                    </div>
                </div>
            </div>
            <div class="footer-bottom">
                <span>© ${new Date().getFullYear()} FOUND. Campus Lost &amp; Found Portal</span>
                <span>Built for students, by students.</span>
            </div>
        </div>
    `;
    document.body.appendChild(footer);

    const toggle = header.querySelector('.nav-toggle');
    toggle.addEventListener('click', () => {
        const links = header.querySelector('#navLinks');
        links.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(links.classList.contains('open')));
    });

    refreshNav();
}

export function refreshNav() {
    const links = document.querySelector('#navLinks');
    if (!links) return;

    const active = document.body.dataset.nav || '';
    const user = getUser();
    const navClass = (name) => (active === name ? 'class="active"' : '');

    const accountLinks = user
        ? `
            <li><a href="${user.role === 'admin' ? 'admin.html' : 'dashboard.html'}" ${navClass('dashboard')}>${user.role === 'admin' ? 'Admin' : 'Dashboard'}</a></li>
            <li><span class="muted tiny">${escapeHtml(user.name)}</span></li>
            <li><button type="button" class="btn btn-light btn-small" id="logoutButton">Logout</button></li>
        `
        : `
            <li><a href="register.html">Register</a></li>
            <li><a href="login.html" class="login-button" ${navClass('login')}>Login</a></li>
        `;

    links.innerHTML = `
        <li><a href="index.html" ${navClass('home')}>Home</a></li>
        <li><a href="browse.html" ${navClass('browse')}>Browse</a></li>
        <li><a href="report.html" ${navClass('report')}>Report</a></li>
        ${accountLinks}
    `;

    const logoutButton = links.querySelector('#logoutButton');
    if (logoutButton) {
        logoutButton.addEventListener('click', async () => {
            await logout();
        });
    }
}
