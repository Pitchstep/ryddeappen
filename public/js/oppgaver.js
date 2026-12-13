let me;

async function loadChores() {
    const chores = await api('/api/chores');
    const list = document.getElementById('chore-list');
    list.innerHTML = '';

    for (const chore of chores) {
        const li = document.createElement('li');
        const button = el('button', 'Gjort', 'btn');
        button.setAttribute('aria-label', `Registrer ${chore.name} som gjort`);
        button.addEventListener('click', () => registerChore(chore, button));

        li.append(el('span', chore.name, 'name'), el('span', pointsText(chore.points), 'small'), button);
        list.append(li);
    }
}

async function loadSummary() {
    const stats = await api('/api/stats?period=week');
    const mine = stats.find(person => person.id === me.id);
    document.getElementById('summary').textContent =
        `Denne uken har du gjort ${countText(mine.count)} og fått ${pointsText(mine.points)}.`;
}

async function registerChore(chore, button) {
    button.disabled = true;
    try {
        const done = await api('/api/completed', 'POST', { chore_id: chore.id });
        button.textContent = 'Lagret';
        showUndo(done);
        loadSummary();
    } catch (err) {
        showMessage(err.message, 'error');
    }
    setTimeout(() => {
        button.textContent = 'Gjort';
        button.disabled = false;
    }, 1500);
}

// Viser en melding med en Angre-knapp, i tilfelle man trykket feil
function showUndo(done) {
    showMessage(`${done.chore} er registrert. `);

    const undo = el('button', 'Angre', 'btn-light');
    undo.addEventListener('click', async () => {
        await api(`/api/completed/${done.id}`, 'DELETE');
        showMessage('Registreringen er fjernet.');
        loadSummary();
    });
    document.getElementById('message').append(undo);
}

async function init() {
    me = await startPage();
    await Promise.all([loadChores(), loadSummary()]);
}

init();
