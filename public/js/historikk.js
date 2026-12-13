let me;
let entries = [];

function fillFilter() {
    const select = document.getElementById('filter');
    const names = [...new Set(entries.map(e => e.user))].sort();

    for (const name of names) {
        const option = el('option', name);
        option.value = name;
        select.append(option);
    }
    select.addEventListener('change', render);
}

function render() {
    const filter = document.getElementById('filter').value;
    const container = document.getElementById('history');
    container.innerHTML = '';

    const shown = filter ? entries.filter(e => e.user === filter) : entries;

    if (shown.length === 0) {
        container.append(el('p', 'Ingen registreringer ennå.', 'intro'));
        return;
    }

    // Lager en ny overskrift og liste hver gang dagen endrer seg
    let currentDay = null;
    let list;

    for (const entry of shown) {
        const day = formatDay(entry.done_at);
        if (day !== currentDay) {
            currentDay = day;
            container.append(el('h2', day));
            list = el('ul', '', 'list');
            container.append(list);
        }

        const li = document.createElement('li');
        li.append(
            el('span', formatTime(entry.done_at), 'small'),
            el('span', `${entry.user}: ${entry.chore}`, 'name'),
            el('span', pointsText(entry.points), 'small')
        );

        // Man kan fjerne sine egne, foreldre kan fjerne alle
        if (entry.user_id === me.id || me.role === 'forelder') {
            const button = el('button', 'Fjern', 'btn-light');
            button.setAttribute('aria-label', `Fjern ${entry.chore} fra ${entry.user}`);
            button.addEventListener('click', () => removeEntry(entry));
            li.append(button);
        }

        list.append(li);
    }
}

async function removeEntry(entry) {
    if (!confirm(`Vil du fjerne «${entry.chore}» for ${entry.user}?`)) return;

    try {
        await api(`/api/completed/${entry.id}`, 'DELETE');
        entries = entries.filter(e => e.id !== entry.id);
        render();
        showMessage('Registreringen er fjernet.');
    } catch (err) {
        showMessage(err.message, 'error');
    }
}

async function init() {
    me = await startPage();
    entries = await api('/api/completed?limit=200');
    fillFilter();
    render();
}

init();
