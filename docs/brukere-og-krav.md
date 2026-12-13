# Brukere, behov og kravliste

## Hvem skal bruke appen

En familie med to foreldre og to barn (13 og 10 år) som vil fordele husarbeidet bedre.

| Bruker | Behov |
|--------|-------|
| Foreldre | Se hvem som faktisk gjør noe, uten å måtte mase. Kunne bestemme hvilke oppgaver som finnes. |
| Barn / ungdom | Registrere fort på mobilen når de er ferdige. Få «kreditt» for det de gjør og se at det teller. |
| Alle | Enkel å bruke, fungere på mobil, ikke ta lang tid. |

## Informasjon fra familien

> Fyll inn hva du fant ut da du snakket med familien (hvem du spurte, hva de sa, hva som ble endret i løsningen på grunn av det).

-
-
-

## Kravliste

### Må ha

| # | Krav | Ferdig |
|---|------|--------|
| K1 | Innloggingsside med brukernavn og passord | Ja |
| K2 | Passord lagres som hash (bcrypt) | Ja |
| K3 | Brukeren forblir innlogget gjennom en sesjon (express-session) | Ja |
| K4 | Man kan logge ut | Ja |
| K5 | Sider og API er stengt for de som ikke er logget inn | Ja |
| K6 | Vise liste over oppgaver | Ja |
| K7 | Registrere en utført oppgave. Lagre hvem og når | Ja |
| K8 | Vise oversikt over utførte oppgaver | Ja |
| K9 | Statistikk: antall oppgaver per familiemedlem | Ja |
| K10 | Fungerer på mobil | Ja |
| K11 | Data sjekkes på serveren, feil gir forståelig melding | Ja |

### Utvidelser

| # | Krav | Ferdig |
|---|------|--------|
| U1 | Foreldre (admin) kan legge til og slette oppgaver | Ja |
| U2 | Statistikk per uke og måned | Ja |
| U3 | Rangering av familiemedlemmer etter poeng | Ja |
| U4 | Angre en registrering | Ja |

### Ikke med (med vilje)

- Registrering av nye brukere. Kontoene lages på forhånd i databasen.
- Flere familier. Se databasemodellen for hvordan det kunne vært gjort.

## Innlogging og rettigheter

1. Brukeren skriver brukernavn og passord på `login.html`.
2. Nettleseren sender dem med `fetch()` til `POST /api/login`.
3. Serveren finner brukeren i databasen og sammenligner passordet med hashen ved hjelp av `bcrypt.compare`.
4. Hvis det stemmer, lagres `userId` og `role` i sesjonen på serveren. Nettleseren får bare en cookie med et nummer som viser hvilken sesjon den hører til.
5. Hver gang nettleseren spør serveren om noe etterpå, sjekker `requireLogin` at det finnes en `userId` i sesjonen. Admin-sidene sjekker i tillegg `requireAdmin`, som krever rollen `forelder`.
6. Utlogging kaller `req.session.destroy()`, så sesjonen ikke kan brukes igjen.

| Handling | Barn | Forelder |
|----------|------|----------|
| Se oppgaver, historikk og statistikk | Ja | Ja |
| Registrere utført oppgave (på seg selv) | Ja | Ja |
| Angre egen registrering | Ja | Ja |
| Fjerne andres registreringer | Nei | Ja |
| Legge til og slette oppgaver | Nei | Ja |
