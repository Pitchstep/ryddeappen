async function loadChores() {
    const chores = await api('/api/chores');
    const list = document.getElementById('chore-list');
    list.innerHTML = '';

    for (const chore of chores) {
        const button = el('button', 'Slett', 'btn-light btn-danger');
        button.setAttribute('aria-label', `Slett ${chore.name}`);
        button.addEventListener('click', () => deleteChore(chore));

        const li = document.createElement('li');
        li.append(el('span', chore.name, 'name'), el('span', pointsText(chore.points), 'small'), button);
        list.append(li);
    }
}

async function deleteChore(chore) {
    if (!confirm(`Vil du slette «${chore.name}»?`)) return;

    try {
        await api(`/api/chores/${chore.id}`, 'DELETE');
        showMessage(`${chore.name} er slettet.`);
        loadChores();
    } catch (err) {
        showMessage(err.message, 'error');
    }
}

async function addChore(event) {
    event.preventDefault();
    const nameInput = document.getElementById('chore-name');
    const name = nameInput.value.trim();
    const points = Number(document.getElementById('chore-points').value);

    if (name.length < 2) {
        showMessage('Skriv inn et navn på oppgaven.', 'error');
        nameInput.focus();
        return;
    }

    try {
        await api('/api/chores', 'POST', { name, points });
        showMessage(`${name} er lagt til.`);
        nameInput.value = '';
        loadChores();
    } catch (err) {
        showMessage(err.message, 'error');
    }
}

async function init() {
    const me = await startPage();

    if (me.role !== 'forelder') {
        document.getElementById('admin-content').classList.add('hidden');
        document.getElementById('no-access').classList.remove('hidden');
        return;
    }

    document.getElementById('chore-form').addEventListener('submit', addChore);
    loadChores();
}

init();
