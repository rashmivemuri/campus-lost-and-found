import { api } from './api.js';

let currentUser = null;

export const getUser = () => currentUser;

export async function loadUser() {
    try {
        const response = await api('/auth/me');
        currentUser = response.user;
    } catch (error) {
        currentUser = null;
    }
    return currentUser;
}

const protectedPages = new Set(['report.html', 'dashboard.html', 'admin.html']);

window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    const page = window.location.pathname.split('/').pop();
    if (protectedPages.has(page)) window.location.reload();
});

export function requireLogin() {
    if (currentUser) return true;
    const returnTo = window.location.pathname.split('/').pop() + window.location.search;
    window.location.replace(`login.html?returnTo=${encodeURIComponent(returnTo)}`);
    return false;
}

export function requireAdmin() {
    if (currentUser && currentUser.role === 'admin') return true;
    window.location.replace('dashboard.html');
    return false;
}

export async function logout() {
    try {
        await api('/auth/logout', { method: 'POST' });
    } catch (error) {
        console.error(error);
    }
    currentUser = null;
    window.location.replace('index.html');
}
