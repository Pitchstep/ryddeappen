const periodText = {
    week: 'denne uken',
    month: 'denne måneden',
    all: 'totalt'
};

async function loadStats(period) {
    for (const button of document.querySelectorAll('.tabs button')) {
        button.setAttribute('aria-pressed', button.dataset.period === period);
    }

    const stats = await api(`/api/stats?period=${period}`);
    const list = document.getElementById('stats');
    list.innerHTML = '';

    // Den som har flest poeng får full stolpe, de andre i forhold til det
    const most = Math.max(...stats.map(p => p.points), 1);

    stats.forEach((person, i) => {
        const bar = el('div', '', 'bar');
        bar.setAttribute('aria-hidden', 'true');
        const fill = document.createElement('div');
        fill.style.width = (person.points / most * 100) + '%';
        bar.append(fill);

        const info = el('div', '', 'stat-person');
        info.append(el('div', person.name), bar);

        const li = document.createElement('li');
        li.append(
            el('span', `${i + 1}.`, 'rank'),
            info,
            el('span', `${countText(person.count)}, ${pointsText(person.points)}`, 'small')
        );
        list.append(li);
    });

    const total = stats.reduce((sum, p) => sum + p.count, 0);
    document.getElementById('total').textContent =
        `Til sammen har familien gjort ${countText(total)} ${periodText[period]}.`;
}

async function init() {
    await startPage();

    for (const button of document.querySelectorAll('.tabs button')) {
        button.addEventListener('click', () => loadStats(button.dataset.period));
    }
    loadStats('week');
}

init();
