import { api } from './api.js';
import { loadUser, getUser } from './auth.js';
import { mountLayout, showMessage, hideMessage, setLoading, setFlash } from './ui.js';

await loadUser();
mountLayout('register');

if (getUser()) {
    window.location.replace(getUser().role === 'admin' ? 'admin.html' : 'dashboard.html');
}

const form = document.getElementById('registerForm');
const message = document.getElementById('authMessage');
const button = document.getElementById('submitButton');
const original = button.textContent;

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideMessage(message);

    const password = form.elements.password.value;
    if (password !== form.elements.confirmPassword.value) {
        showMessage(message, 'Passwords do not match.');
        return;
    }

    setLoading(button, true, original);

    const body = {
        name: form.elements.name.value,
        email: form.elements.email.value,
        password
    };

    try {
        const response = await api('/auth/register', { method: 'POST', body });
        setFlash(`Account created. Welcome, ${response.user.name}.`);
        window.location.replace('dashboard.html');
    } catch (error) {
        showMessage(message, error.message);
        setLoading(button, false, original);
    }
});
