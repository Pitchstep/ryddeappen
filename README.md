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