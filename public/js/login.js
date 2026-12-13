const form = document.getElementById('login-form');
const message = document.getElementById('message');

// Er man allerede logget inn, trenger man ikke se denne siden
fetch('/api/me').then(res => {
    if (res.ok) location.href = '/';
});

form.addEventListener('submit', async event => {
    event.preventDefault();
    message.textContent = '';

    const username = form.username.value.trim();
    const password = form.password.value;

    if (!username || !password) {
        message.textContent = 'Skriv inn både brukernavn og passord.';
        return;
    }

    try {
        await api('/api/login', 'POST', { username, password });
        location.href = '/';
    } catch (err) {
        message.textContent = err.message;
        form.password.value = '';
        form.password.focus();
    }
});
