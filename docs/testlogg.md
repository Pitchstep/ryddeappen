# Testlogg

Testene i `test/api.test.js` kjøres med `npm test`. De starter serveren med en egen testdatabase, sender forespørsler med `fetch()` og sjekker svarene og hva som havner i databasen.

I tillegg er sidene testet for hånd i nettleseren, både i vanlig bredde og i mobilbredde (375 x 812).

Sist kjørt: 13. desember 2026. Alle 17 automatiske tester besto.

| Hva skal testes | Hvordan | Forventet | Resultat |
|-----------------|---------|-----------|----------|
| Innlogging med riktig brukernavn og passord | Automatisk + for hånd (emma, kari) | 200, sendes til Oppgaver | OK |
| Feil passord gir forståelig feilmelding | Automatisk + for hånd | 401 og «Feil brukernavn eller passord» under skjemaet | OK |
| Tomt skjema | Automatisk | 400, «Skriv inn brukernavn og passord» | OK |
| Passord er ikke lagret i klartekst | Automatisk, leser databasen | Hashen starter med `$2b$` | OK |
| Ikke innlogget får ikke tilgang til API | Automatisk: GET `/api/me`, `/api/chores`, `/api/completed`, `/api/stats` og POST `/api/completed` uten cookie | 401 på alle | OK |
| Ikke innlogget får ikke se sidene | Automatisk + for hånd: åpne `/` uten å være logget inn | Sendes til `login.html` | OK |
| Utlogging avslutter sesjonen | Automatisk: logg inn, logg ut, prøv `/api/me` med samme cookie. For hånd: Logg ut-knappen | 401 etter utlogging | OK |
| Registrering lagres i databasen | Automatisk: tell rader før og etter, sjekk `user_id` og `chore_id`. For hånd: trykk Gjort, se i Historikk | Én ny rad med riktig bruker | OK |
| Kan ikke registrere for andre | Automatisk: send med `user_id` til en annen bruker | `user_id` blir likevel den innloggede | OK |
| Ugyldige data ved registrering | Automatisk: tom body, `"abc"`, 9999, -1, 1.5 | 400 med feilmelding | OK |
| Ugyldig ny oppgave | Automatisk: tomt navn, 0 poeng, 11 poeng, 61 tegn, navn som finnes | 400 / 409 | OK |
| Ugyldig periode i statistikk | Automatisk: `?period=år` | 400 | OK |
| Barn kan ikke bruke admin | Automatisk: emma prøver POST og DELETE på `/api/chores`. For hånd: Admin-lenken er skjult for barn | 403 | OK |
| Forelder kan legge til og slette | Automatisk + for hånd som kari | 201 / 200, oppgaven forsvinner fra listen | OK |
| Slettet oppgave beholder historikk | Automatisk | Finnes i historikken, kan ikke registreres på nytt | OK |
| Kan bare angre egne registreringer | Automatisk: jonas prøver å slette emma sin | 403, emma selv får 200 | OK |
| Statistikken stemmer | Automatisk: summen av antall per person = antall rader i databasen | Like | OK |
| Fungerer på mobilskjerm | For hånd i 375 px bredde, sjekket at ingen side scroller sidelengs | Menyen ligger nederst, alt får plass | OK |

## Feil som ble funnet underveis

- Hvis man sendte en tom forespørsel til `POST /api/chores`, krasjet serveren (feil 500) fordi `req.body` var tom. Rettet ved å bruke `req.body || {}`.
- Poeng-feltet på Admin-siden ble for bredt på mobil. Satt fast bredde i CSS.
