# Ściąga, Ćwicz i Zaliczenie: czytelniej (9.12.2026)

Gałąź `wyglad/sciaga-zaliczenie`. Dotyczy ekranu przedmiotu w nowym wyglądzie („Przedmiot prościej”).
Pomiar: telefon 390 px, przedmiot z 6 lekcjami w 3 działach, wysokość zakładki i liczba słów.

| Zakładka | Przed | Po |
|---|---|---|
| Ściąga | 2196 px, 267 słów | 1554 px, 155 słów (−29%) |
| Ćwicz | 1568 px, 162 słowa | 999 px, 100 słów (−36%) |
| Zaliczenie | 2939 px, 402 słowa | 1322 px, 140 słów (−55%) |

## Ściąga (zakładka i okno „Ściąga” w lekcji)
- Każde pojęcie to jeden wiersz z kreską pod spodem: **pojęcie po angielsku**, obok szybkie tłumaczenie i strzałka. Kremowe karty, które się zlewały, zniknęły.
- Definicja otwiera się po dotknięciu, na zielonym tle. Przy szukaniu pasujące pojęcia są od razu otwarte.
- Lekcja w dziale ma numer w kółku i ciemny tytuł. Wzory są w osobnej niebieskiej ramce „Wzory”.
- Drukowana ściąga dalej pokazuje wszystko: definicje są rozwinięte, a strzałek i numerów nie widać.

## Ćwicz
- Na górze są kolorowe kafle: Quiz z całego przedmiotu (niebieski), Fiszki do powtórek (pomarańczowy), Powtórki (zielony) i Zagraj (różowy). Na telefonie są w 2 kolumnach, na komputerze w 4.
- „Quiz i fiszki z jednego materiału” jest pogrupowane po działach. Wiersz ma numer lekcji, krótką nazwę bez powtarzanego „Nazwa przedmiotu: …” oraz małe przyciski Fiszki i Quiz w tym samym wierszu.
- Rozwiązane zadania też pokazują krótką nazwę lekcji.

## Zaliczenie
- Z tej zakładki zniknął długi „Plan tematów i wymagania” (ECTS, godziny, koordynator, lista tematów po angielsku i 5 rozwijanych sekcji). Zamiast niego jest jeden wiersz „Plan tematów, literatura i ECTS →”, który otwiera pełną kartę przedmiotu.
- Każda część (Wykład, Ćwiczenia) pokazuje u góry licznik „za N dni”. Gdy zostaje 14 dni lub mniej, licznik jest czerwony. Pod spodem są „Kiedy” i jedno zdanie „jak”.
- Szczegółowe zasady są schowane pod „Szczegóły (N)”. Duży przycisk „Przygotuj się: plan i próbny test” zamieniono na link „Przygotuj się →”, bo duży przycisk jest na górze zakładki.
- „Na co uważać (N)” i „Źródła” są zwinięte. Pusty termin pokazuje krótki tekst „Na razie brak terminów.”

## Testy
- `przedmiot-prosto.mjs`: 56/56. Test druku sprawdza teraz także, czy definicje pojęć są rozwinięte.
- Okno „Ściąga” w lekcji sprawdzone na telefonie i komputerze, bez błędów w konsoli.
- Zrzuty przed i po pokazują prawdziwe treści z banku, dlatego nie trafiły do repozytorium. Bartek dostał je w rozmowie.
