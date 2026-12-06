import { api, query } from './api.js';
import { loadUser, getUser } from './auth.js';
import { mountLayout, showMessage, hideMessage, setLoading, setFlash } from './ui.js';

await loadUser();
mountLayout('login');

if (getUser()) {
    window.location.replace(getUser().role === 'admin' ? 'admin.html' : 'dashboard.html');
}

const form = document.getElementById('loginForm');
const message = document.getElementById('authMessage');
const button = document.getElementById('submitButton');
const original = button.textContent;

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideMessage(message);
    setLoading(button, true, original);

    const body = {
        email: form.elements.email.value,
        password: form.elements.password.value
    };

    try {
        const response = await api('/auth/login', { method: 'POST', body });
        const returnTo = query().get('returnTo');
        setFlash(`Welcome back, ${response.user.name}.`);
        window.location.replace(returnTo && !returnTo.includes('login.html') ? returnTo : 'dashboard.html');
    } catch (error) {
        showMessage(message, error.message);
        setLoading(button, false, original);
    }
});
