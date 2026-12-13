# Databasemodell

Databasen er SQLite og ligger i filen `ryddeapp.db`. Tabellene lages av `db/schema.sql`.

```mermaid
erDiagram
    users ||--o{ completed_chores : "utfører"
    chores ||--o{ completed_chores : "blir utført som"

    users {
        INTEGER id PK
        TEXT username "unik"
        TEXT password_hash
        TEXT name
        TEXT role "forelder eller barn"
    }
    chores {
        INTEGER id PK
        TEXT name
        INTEGER points "1 til 10"
        INTEGER active "1 = vises, 0 = slettet"
    }
    completed_chores {
        INTEGER id PK
        INTEGER user_id FK
        INTEGER chore_id FK
        TEXT done_at "dato og tid"
    }
```

## Tabellene

**users** – familiemedlemmene.

| Kolonne | Type | Forklaring |
|---------|------|------------|
| id | INTEGER | Primærnøkkel |
| username | TEXT | Brukernavn, må være unikt |
| password_hash | TEXT | bcrypt-hash av passordet, aldri selve passordet |
| name | TEXT | Navnet som vises i appen |
| role | TEXT | `forelder` eller `barn` |

**chores** – oppgavene man kan gjøre.

| Kolonne | Type | Forklaring |
|---------|------|------------|
| id | INTEGER | Primærnøkkel |
| name | TEXT | For eksempel «Ta ut søpla» |
| points | INTEGER | Hvor mye oppgaven er verdt (1–10) |
| active | INTEGER | 1 hvis oppgaven er i bruk, 0 hvis den er slettet |

**completed_chores** – hver gang noen har gjort en oppgave.

| Kolonne | Type | Forklaring |
|---------|------|------------|
| id | INTEGER | Primærnøkkel |
| user_id | INTEGER | Fremmednøkkel til `users.id` |
| chore_id | INTEGER | Fremmednøkkel til `chores.id` |
| done_at | TEXT | Når den ble gjort. Settes automatisk av databasen |

## Relasjoner

- En bruker kan ha mange utførte oppgaver (en-til-mange).
- En oppgave kan bli utført mange ganger (en-til-mange).
- `completed_chores` kobler altså brukere og oppgaver sammen. Én rad betyr «denne personen gjorde denne oppgaven på dette tidspunktet».

## Hvorfor slettede oppgaver bare blir skjult

Hvis en forelder sletter «Måke snø» helt, vil de gamle registreringene peke på en oppgave som ikke finnes lenger. Databasen lar oss ikke gjøre det på grunn av fremmednøkkelen. Den andre muligheten er å slette historikken også, men da forsvinner poeng folk allerede har fått. Derfor setter vi bare `active = 0`. Oppgaven forsvinner fra listen, men historikken og poengene blir værende.

## Eksempler på spørringer

Statistikk per person fra en dato (brukt i `routes/stats.js`):

```sql
SELECT u.id, u.name,
       COUNT(cc.id) AS count,
       COALESCE(SUM(c.points), 0) AS points
FROM users u
LEFT JOIN completed_chores cc ON cc.user_id = u.id AND cc.done_at >= ?
LEFT JOIN chores c ON c.id = cc.chore_id
GROUP BY u.id
ORDER BY points DESC;
```

`LEFT JOIN` gjør at personer som ikke har gjort noe også kommer med, med 0.

Registrere en utført oppgave:

```sql
INSERT INTO completed_chores (user_id, chore_id) VALUES (?, ?);
```

`?` blir byttet ut med de ekte verdiene av better-sqlite3. Det gjør at ingen kan lure inn egen SQL-kode gjennom for eksempel et oppgavenavn.

## Hvordan utvidelser ville påvirket databasen

**Flere familier.** Ny tabell `families (id, name)`. `users` og `chores` får en ny kolonne `family_id` som peker på familien (fremmednøkkel). Alle spørringer må da ha med `WHERE family_id = ?`, ellers kan man se data fra andre familier.

**Tidsbruk på oppgaver.** Ny kolonne `minutes INTEGER` i `completed_chores`, siden tiden kan variere fra gang til gang. Statistikken kan da bruke `SUM(minutes)`.

**Avatarer.** Ny kolonne `avatar TEXT` i `users` med filnavnet til bildet. Selve bildene lagres i en mappe, ikke i databasen.
