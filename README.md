# Ryddeappen

En webapp der familien kan logge inn, registrere husarbeid de har gjort og se hvem som har gjort hva. Laget som innlevering i IT (innlevering 18. desember).

![Wireframe](docs/wireframe.png)

## Kom i gang

Du trenger Node.js (testet med versjon 26).

```
npm install
npm run seed
npm start
```

Åpne http://localhost:3000.

`npm run seed` lager databasen `ryddeapp.db` på nytt med testdata. Databasen med testdata ligger også i repoet, så dette trengs bare hvis du vil starte på nytt.

### Testbrukere

Alle har passordet `ryddig123`.

| Brukernavn | Navn  | Rolle    |
|------------|-------|----------|
| kari       | Kari  | forelder |
| ola        | Ola   | forelder |
| emma       | Emma  | barn     |
| jonas      | Jonas | barn     |

Foreldre kan i tillegg legge til og slette oppgaver på Admin-siden.

## Hva appen kan

- Logge inn og ut (passordet lagres som en hash med bcrypt, ikke som vanlig tekst, og man holdes innlogget med express-session)
- Se alle oppgaver og registrere at man har gjort en
- Angre en registrering hvis man trykket feil
- Se historikk for hele familien, med filter per person
- Se statistikk per person for denne uken, denne måneden eller totalt, rangert etter poeng
- Foreldre kan legge til og slette oppgaver

## Mappestruktur

```
app.js              oppsett av Express, sesjoner og ruter
server.js           starter serveren
db/
  schema.sql        tabellene
  database.js       åpner SQLite-databasen
  seed.js           lager testdata
middleware/auth.js  requireLogin og requireAdmin
routes/
  auth.js           innlogging, utlogging, hvem er logget inn
  chores.js         oppgaver og utførte oppgaver
  stats.js          statistikk
public/             HTML, CSS og JavaScript for nettsiden
test/api.test.js    automatiske tester
docs/               dokumentasjon
```

## API

Alle endepunkter unntatt `/api/login` krever at man er logget inn. Hvis ikke svarer de med `401`.

| Metode | URL | Hva den gjør | Hvem |
|--------|-----|--------------|------|
| POST | `/api/login` | Logger inn. Body: `{ "username", "password" }` | alle |
| POST | `/api/logout` | Logger ut og sletter sesjonen | innlogget |
| GET | `/api/me` | Gir den innloggede brukeren | innlogget |
| GET | `/api/chores` | Liste over oppgaver | innlogget |
| POST | `/api/chores` | Ny oppgave. Body: `{ "name", "points" }` | forelder |
| DELETE | `/api/chores/:id` | Sletter (skjuler) en oppgave | forelder |
| GET | `/api/completed` | Utførte oppgaver, nyeste først. Valgfri `?limit=` | innlogget |
| POST | `/api/completed` | Registrer utført oppgave. Body: `{ "chore_id" }` | innlogget |
| DELETE | `/api/completed/:id` | Angre en registrering | eier eller forelder |
| GET | `/api/stats?period=` | Antall og poeng per person. `week`, `month` eller `all` | innlogget |

Tallene serveren svarer med når noe er feil:

- `400` ugyldige data (for eksempel tomt navn eller en oppgave som ikke finnes)
- `401` ikke logget inn, eller feil brukernavn/passord
- `403` ikke lov (for eksempel barn som prøver å slette en oppgave)
- `404` finnes ikke
- `409` det finnes allerede en oppgave med samme navn

Serveren finner selv ut hvem som er logget inn (fra sesjonen). Den bruker ikke det nettleseren sier. Da kan ingen registrere oppgaver på vegne av andre.

## Tester

```
npm test
```

Testene bruker en egen testdatabase. Se [docs/testlogg.md](docs/testlogg.md) for hva som er testet.

## Dokumentasjon

- [Brukere, behov og kravliste](docs/brukere-og-krav.md)
- [Databasemodell](docs/databasemodell.md)
- [Testlogg](docs/testlogg.md)
- [Bruk av KI og andre hjelpemidler](docs/ki-bruk.md)
- [Egenvurdering](docs/egenvurdering.md)
- Wireframe: [docs/wireframe.png](docs/wireframe.png), og i [Figma](https://www.figma.com/design/8QvkZQsnTo0bq7RQOtTYIL)

## Kilder og lisenser

Appen bruker ingen bilder eller tekst fra andre. Disse npm-pakkene er brukt:

- [Express](https://expressjs.com/) (MIT-lisens)
- [express-session](https://github.com/expressjs/session) (MIT-lisens)
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js) (MIT-lisens)
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) (MIT-lisens)
