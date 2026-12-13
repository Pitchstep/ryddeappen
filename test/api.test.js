// Tester for API-et. Kjøres med: npm test
// Bruker en egen testdatabase, så den ekte databasen ikke blir endret.

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');

const testDb = path.join(__dirname, 'test.db');
process.env.DB_FILE = testDb;

const { seed, TEST_PASSWORD } = require('../db/seed');
const db = require('../db/database');
const app = require('../app');

let server;
let baseUrl;

before(() => {
    seed();
    server = app.listen(0);
    baseUrl = `http://localhost:${server.address().port}`;
});

after(() => {
    server.close();
    db.close();
    fs.rmSync(testDb, { force: true });
});

// Liten hjelpefunksjon som husker sesjons-cookien, som en nettleser
async function request(method, url, body, cookie) {
    const res = await fetch(baseUrl + url, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(cookie ? { Cookie: cookie } : {})
        },
        body: body ? JSON.stringify(body) : undefined,
        redirect: 'manual'
    });
    const text = await res.text();
    let data = null;
    try { data = JSON.parse(text); } catch { data = text; }
    const setCookie = res.headers.get('set-cookie');
    return { status: res.status, data, cookie: setCookie ? setCookie.split(';')[0] : cookie };
}

async function login(username) {
    const res = await request('POST', '/api/login', { username, password: TEST_PASSWORD });
    assert.strictEqual(res.status, 200);
    return res.cookie;
}

test('innlogging med riktig brukernavn og passord', async () => {
    const res = await request('POST', '/api/login', { username: 'emma', password: TEST_PASSWORD });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.name, 'Emma');
    assert.ok(res.cookie);
});

test('feil passord gir forståelig feilmelding', async () => {
    const res = await request('POST', '/api/login', { username: 'emma', password: 'feil' });
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.data.error, 'Feil brukernavn eller passord');
});

test('tomt skjema gir feilmelding', async () => {
    const res = await request('POST', '/api/login', { username: '', password: '' });
    assert.strictEqual(res.status, 400);
});

test('passord er ikke lagret i klartekst', () => {
    const row = db.prepare('SELECT password_hash FROM users WHERE username = ?').get('emma');
    assert.notStrictEqual(row.password_hash, TEST_PASSWORD);
    assert.match(row.password_hash, /^\$2b\$/);
});

test('ikke innlogget får ikke tilgang til beskyttede endepunkter', async () => {
    for (const url of ['/api/me', '/api/chores', '/api/completed', '/api/stats']) {
        const res = await request('GET', url);
        assert.strictEqual(res.status, 401, url);
    }
    const post = await request('POST', '/api/completed', { chore_id: 1 });
    assert.strictEqual(post.status, 401);
});

test('ikke innlogget blir sendt til innloggingssiden', async () => {
    const res = await request('GET', '/');
    assert.strictEqual(res.status, 302);
});

test('utlogging avslutter sesjonen', async () => {
    const cookie = await login('jonas');
    assert.strictEqual((await request('GET', '/api/me', null, cookie)).status, 200);

    await request('POST', '/api/logout', null, cookie);
    assert.strictEqual((await request('GET', '/api/me', null, cookie)).status, 401);
});

test('registrering av husarbeid lagres i databasen', async () => {
    const cookie = await login('jonas');
    const before = db.prepare('SELECT COUNT(*) AS n FROM completed_chores').get().n;

    const res = await request('POST', '/api/completed', { chore_id: 2 }, cookie);
    assert.strictEqual(res.status, 201);

    const after = db.prepare('SELECT COUNT(*) AS n FROM completed_chores').get().n;
    assert.strictEqual(after, before + 1);

    const row = db.prepare('SELECT * FROM completed_chores ORDER BY id DESC LIMIT 1').get();
    const jonas = db.prepare('SELECT id FROM users WHERE username = ?').get('jonas');
    assert.strictEqual(row.user_id, jonas.id);
    assert.strictEqual(row.chore_id, 2);
});

test('brukeren kan ikke registrere på vegne av andre', async () => {
    const cookie = await login('jonas');
    const res = await request('POST', '/api/completed', { chore_id: 1, user_id: 1 }, cookie);
    const row = db.prepare('SELECT user_id FROM completed_chores WHERE id = ?').get(res.data.id);
    const jonas = db.prepare('SELECT id FROM users WHERE username = ?').get('jonas');
    assert.strictEqual(row.user_id, jonas.id);
});

test('ugyldige data blir avvist', async () => {
    const cookie = await login('emma');
    for (const body of [{}, { chore_id: 'abc' }, { chore_id: 9999 }, { chore_id: -1 }, { chore_id: 1.5 }]) {
        const res = await request('POST', '/api/completed', body, cookie);
        assert.strictEqual(res.status, 400, JSON.stringify(body));
        assert.ok(res.data.error);
    }
});

test('statistikk viser antall per familiemedlem', async () => {
    const cookie = await login('emma');
    const res = await request('GET', '/api/stats?period=all', null, cookie);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.length, 4);
    const total = res.data.reduce((sum, p) => sum + p.count, 0);
    const inDb = db.prepare('SELECT COUNT(*) AS n FROM completed_chores').get().n;
    assert.strictEqual(total, inDb);
});

test('ugyldig periode i statistikk gir 400', async () => {
    const cookie = await login('emma');
    const res = await request('GET', '/api/stats?period=år', null, cookie);
    assert.strictEqual(res.status, 400);
});

test('barn kan ikke legge til eller slette oppgaver', async () => {
    const cookie = await login('emma');
    assert.strictEqual((await request('POST', '/api/chores', { name: 'Test', points: 1 }, cookie)).status, 403);
    assert.strictEqual((await request('DELETE', '/api/chores/1', null, cookie)).status, 403);
});

test('forelder kan legge til og slette oppgaver', async () => {
    const cookie = await login('kari');
    const added = await request('POST', '/api/chores', { name: 'Vanne blomstene', points: 1 }, cookie);
    assert.strictEqual(added.status, 201);

    const deleted = await request('DELETE', `/api/chores/${added.data.id}`, null, cookie);
    assert.strictEqual(deleted.status, 200);

    const list = await request('GET', '/api/chores', null, cookie);
    assert.ok(!list.data.some(c => c.id === added.data.id));
});

test('slettet oppgave beholder historikken', async () => {
    const cookie = await login('kari');
    const added = await request('POST', '/api/chores', { name: 'Måke snø', points: 3 }, cookie);
    await request('POST', '/api/completed', { chore_id: added.data.id }, cookie);
    await request('DELETE', `/api/chores/${added.data.id}`, null, cookie);

    const history = await request('GET', '/api/completed', null, cookie);
    assert.ok(history.data.some(c => c.chore === 'Måke snø'));

    const again = await request('POST', '/api/completed', { chore_id: added.data.id }, cookie);
    assert.strictEqual(again.status, 400);
});

test('ugyldig ny oppgave blir avvist', async () => {
    const cookie = await login('kari');
    for (const body of [{ name: '', points: 1 }, { name: 'Ok navn', points: 0 }, { name: 'Ok navn', points: 11 }, { name: 'x'.repeat(61), points: 2 }]) {
        const res = await request('POST', '/api/chores', body, cookie);
        assert.strictEqual(res.status, 400, JSON.stringify(body));
    }
    const dup = await request('POST', '/api/chores', { name: 'ta ut søpla', points: 1 }, cookie);
    assert.strictEqual(dup.status, 409);
});

test('man kan bare angre sine egne registreringer', async () => {
    const emma = await login('emma');
    const jonas = await login('jonas');
    const res = await request('POST', '/api/completed', { chore_id: 3 }, emma);

    assert.strictEqual((await request('DELETE', `/api/completed/${res.data.id}`, null, jonas)).status, 403);
    assert.strictEqual((await request('DELETE', `/api/completed/${res.data.id}`, null, emma)).status, 200);
});
