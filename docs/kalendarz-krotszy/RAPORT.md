# Kalendarz krótszy i przejrzystszy (9.12.2026)

Prośba Bartka: „zrób żeby kalendarz był krótszy i bardziej przejrzysty” (ekran Kalendarz w Skrót BM / zdawalni.pl).
Gałąź `wyglad/kalendarz-krotszy` (folder `~/skrot-bm-kalendarz`), odgałęziona od main 4d8c6bd. **WDROŻONE 9.12.2026** po „Wdrażaj” Bartka: main przesunięty fast-forward 4d8c6bd → 2072aed, pliki na zdawalni.pl zgodne z commitem.
Bez SQL i bez nowych funkcji. Zmienione pliki: index.html, przejrzyscie.css, wyglad-ux.css (usunięte martwe style), i18n-en.js.

## Co zniknęło albo się skróciło

| Było | Jest |
|---|---|
| Telefon, „2 tygodnie”: pasek 14 dni, a pod nim **lista wszystkich 14 dni** jedna pod drugą (ok. 3 ekrany przewijania) | Pasek 14 dni służy do **wyboru dnia**, a pod nim jest **tylko karta wybranego dnia** (na start dziś). Dotknięcie dnia w pasku pokazuje jego kartę. |
| Wiersze „Sob 12 – pon 14 gru · nic w planie” | Zniknęły. Pusty dzień ma w karcie jedno zdanie „Nic tego dnia.” |
| Nagłówek w 3 rzędach: tytuł / „Do telefonu” + „+ Mój wpis” / przełącznik widoku | 2 rzędy: „Kalendarz ?” + „+ Mój wpis”, niżej przełącznik widoku + „Do telefonu”. Na komputerze bez zmian. |
| Telefon, „Miesiąc”: kratki po 92 px (i tak bez tekstu, same kreski) | Kratki 56 px, miesiąc mieści się nad panelem dnia. |
| Dopisek pod miesiącem na telefonie: „Własny wpis dodasz przyciskiem „+ Mój wpis”.” | Usunięty (przycisk jest na górze ekranu). |

„+ Mój wpis” dodaje wpis do wybranego dnia (wcześniej też korzystał z `S.calSel`). Dzięki temu na telefonie
wybór dnia w pasku i przycisk działają razem. Strzałka „›” w karcie dnia otwiera ten dzień w widoku miesiąca, tak jak przedtem.

## Liczby (telefon 390×844, płatne konto z atrapą bazy, 7.12.2026 9:00)

| Ekran | Wysokość przed | po | Słowa przed | po |
|---|---|---|---|---|
| Telefon, 2 tygodnie | 2503 px | **953 px** (−62%) | 304 | **84** |
| Telefon, miesiąc | 2023 px | **1784 px** | 188 | 188 |
| Komputer 1280 | 1116 px | 1114 px | 199 | 199 |

Komputer prawie się nie zmienił: od 7.12 i tak mieści się na jednym ekranie (siatka + panel dnia).

## Zrzuty (obok tego pliku)

- `telefon-2tygodnie-przed-po.jpg`: z lewej przed, z prawej po
- `telefon-miesiac-przed-po.jpg`
- `komputer-przed-po.jpg`: u góry przed, na dole po
- `wybrany-dzien-jasny-ciemny-en.jpg`: wybrany piątek 11 w motywie jasnym, ciemnym i po angielsku

## Sprawdzone

- Wybór dnia w pasku (jasny, ciemny, EN): `aria-pressed` na wybranym dniu, karta pokazuje ten dzień, bez błędów w konsoli.
- Testy: ux4-etapW3 59/59, ux4-etapW4 35/35, motyw-spojnosc 80/80, h2-etap10 24/24. W ux4-cele 22/23 wszystkie
  sprawdzenia Kalendarza przechodzą. Jeden błąd dotyczy haczyka `.tl-tick` w Terminach. Ten sam błąd jest na main,
  podobnie jak 2 błędy kroju w ux4-etapW1 (stary test oczekuje Onest) i timeout w polaczenia-3.
