async function api(url, method = 'GET', body = null) {
    const options = { method, headers: {} };
    if (body) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }

    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));

    if (res.status === 401 && url !== '/api/login') {
        location.href = '/login.html';
        throw new Error('Ikke logget inn');
    }
    if (!res.ok) {
        throw new Error(data.error || 'Noe gikk galt');
    }
    return data;
}

async function startPage() {
    const me = await api('/api/me');

    document.getElementById('user-name').textContent = me.name;

    if (me.role !== 'forelder') {
        document.getElementById('admin-link').classList.add('hidden');
    }

    for (const link of document.querySelectorAll('.menu a')) {
        if (link.getAttribute('href') === location.pathname) {
            link.setAttribute('aria-current', 'page');
        }
    }

    document.getElementById('logout').addEventListener('click', async () => {
        await api('/api/logout', 'POST');
        location.href = '/login.html';
    });

    return me;
}

function showMessage(text, type = 'ok') {
    const el = document.getElementById('message');
    el.textContent = text;
    el.className = 'message ' + type;
}

function toDate(doneAt) {
    return new Date(doneAt.replace(' ', 'T'));
}

function formatTime(doneAt) {
    return toDate(doneAt).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' });
}

function formatDay(doneAt) {
    const date = toDate(doneAt);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'I dag';
    if (date.toDateString() === yesterday.toDateString()) return 'I går';

    const text = date.toLocaleDateString('nb-NO', { weekday: 'long', day: 'numeric', month: 'long' });
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function pointsText(points) {
    return points === 1 ? '1 poeng' : `${points} poeng`;
}

function el(tag, text = '', className = '') {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
}

function countText(count) {
    return count === 1 ? '1 oppgave' : `${count} oppgaver`;
}
