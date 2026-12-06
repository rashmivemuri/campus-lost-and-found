import { api, query } from './api.js';
import { loadUser, getUser, requireLogin } from './auth.js';
import { mountLayout, showMessage, hideMessage, setLoading, setFlash } from './ui.js';

await loadUser();
mountLayout('report');
if (!requireLogin()) throw new Error('Redirecting to login.');

const form = document.getElementById('reportForm');
const message = document.getElementById('authMessage') || document.getElementById('formMessage');
const button = document.getElementById('submitButton');
const original = button.textContent;
const params = query();
const editId = params.get('edit');
const dateInput = document.getElementById('date');

dateInput.max = new Date().toISOString().slice(0, 10);
dateInput.value = dateInput.max;

if (params.get('type') === 'FOUND') form.elements.type.value = 'FOUND';
if (params.get('type') === 'LOST') form.elements.type.value = 'LOST';

let existingImage = '';

if (editId) {
    document.getElementById('pageTitle').textContent = 'Edit Report';
    document.getElementById('formHeading').textContent = 'Edit item details';
    document.getElementById('pageDescription').textContent = 'Update the details of your existing listing.';
    button.textContent = 'Save changes';

    try {
        const { item } = await api(`/items/${editId}`);
        const ownerId = item.owner && item.owner._id ? item.owner._id : item.owner;
        if (ownerId !== getUser().id && getUser().role !== 'admin') {
            showMessage(message, 'You can only edit your own listings.');
            button.disabled = true;
        } else {
            form.elements.type.value = item.type;
            form.elements.title.value = item.title;
            form.elements.category.value = item.category;
            form.elements.location.value = item.location;
            form.elements.date.value = new Date(item.date).toISOString().slice(0, 10);
            form.elements.description.value = item.description;
            existingImage = item.image || '';
        }
    } catch (error) {
        showMessage(message, error.message);
        button.disabled = true;
    }
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideMessage(message);

    const body = new FormData();
    body.append('type', form.elements.type.value);
    body.append('title', form.elements.title.value);
    body.append('category', form.elements.category.value);
    body.append('location', form.elements.location.value);
    body.append('date', form.elements.date.value);
    body.append('description', form.elements.description.value);
    body.append('image', existingImage);
    if (form.elements.image.files[0]) body.append('image', form.elements.image.files[0]);

    setLoading(button, true, 'Saving…');

    try {
        const response = editId
            ? await api(`/items/${editId}`, { method: 'PUT', body })
            : await api('/items', { method: 'POST', body });

        setFlash(editId ? 'Listing updated successfully.' : 'Report published successfully. It is now visible to everyone.');
        window.location.href = `item.html?id=${response.item._id}`;
    } catch (error) {
        showMessage(message, error.message);
        setLoading(button, false, editId ? 'Save changes' : 'Publish report');
    }
});
