import { mountLayout } from './ui.js';

mountLayout('login');

const form = document.getElementById('forgotForm');
const message = document.getElementById('forgotMessage');

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = document.getElementById('email').value.trim();
    message.classList.remove('hidden');
    message.classList.add('alert-info');
    message.textContent = `Password resets are handled by the administrator. Contact the admin with ${email} and your roll number for a manual reset.`;
});
