# Terminy i Kalendarz prościej (11.12.2026)

Prośba Bartka: zakładki Terminy i Kalendarz są mało przejrzyste i brzydkie; mają pasować do reszty strony,
ma się mniej dziać na ekranie. W kalendarzu treść dnia dopiero po kliknięciu w dzień + filtry.
W Terminach zakładki i ładniejsze grafiki.

**Stan:** gałąź `wyglad/terminy-kalendarz` (od main 667a62b), folder `~/skrot-bm-przejrzyscie`.
**WDROŻONE 11.12.2026** po „Wdrażaj” (main 667a62b → 270d9ca, bez SQL). Pliki na zdawalni.pl są identyczne z main.

Zrzuty „przed (z lewej) / po” obok tego pliku: `terminy-telefon-przed-po.jpg`, `terminy-komputer-przed-po.jpg`,
`kalendarz-telefon-przed-po.jpg` (środek: start, prawa: po dotknięciu dnia), `kalendarz-komputer-przed-po.jpg`.

## Kalendarz

- **Dzień dopiero po dotknięciu.** Na starcie widać tylko dni z kropkami i podpowiedź „Dotknij dnia, żeby zobaczyć,
  co w nim jest”. Dotknięcie dnia otwiera jego kartę, drugie dotknięcie albo ✕ ją zamyka.
- **W kratkach same kropki** zamiast napisów: czerwona = zaliczenie, zielona = zadanie lub projekt,
  niebieskie kółko = Twój wpis. Zniknęły: napisy w kratkach, legenda pod kalendarzem, plakietka
  „1 zaliczenie w tym miesiącu”, czerwone ramki dni.
- **Filtry** nad kalendarzem: Zajęcia, Zaliczenia, Zadania, Moje wpisy. Każdy włącza i wyłącza swoje rzeczy
  (kropki i wiersze w karcie dnia). Wybór się zapamiętuje. Filtry są też legendą kolorów.
- Karta dnia jest krótka (godzina, co, sala). „Więcej szczegółów” pokazuje prowadzących i tematy zajęć.
- Telefon: „Do telefonu” jest zwykłym linkiem, więc nad kalendarzem jest mniej przycisków. Komputer: niższe kratki.

## Terminy

- **Zakładki** jak w przedmiocie: Wszystko · Zaliczenia · Do oddania · Zrobione (z liczbami).
  Zastępują pięć filtrów i „Zrobione” schowane w menu ⋯.
- **Ikona rodzaju w pastelowym kółku** w każdym wierszu (kolokwium, egzamin, zadanie, projekt, formalności)
  zamiast czerwonych tarcz i pustych kółek. Kółko do odhaczania jest po prawej.
- **Sekcja to jedna karta z wierszami** (jak lista przedmiotów), a nie osobne ramki.
- **Krótsza lista:** rozwinięte jest najbliższe 30 dni, dalsze miesiące to jeden wiersz do rozwinięcia.
  Telefon: 2664 → 1840 px.
- Zniknął mini-kalendarz z lewej (jest zakładka Kalendarz) i strzałka „Plan projektu” w wierszu
  (plan jest w oknie terminu po dotknięciu wiersza).

## Decyzje, które podjąłem sam

1. W kalendarzu na starcie żaden dzień nie jest otwarty (także dziś) – tak zrozumiałem „dopiero jak kliknę”.
2. Zajęcia nie mają kropki w kratkach (są prawie codziennie, byłby szum); widać je w karcie dnia.
3. Filtry to cztery gotowe przełączniki, nie własne filtry do nazywania i zapisywania.
4. „Plan projektu” wymaga teraz 2 dotknięć zamiast 1 (wiersz → Plan projektu), za to w wierszu jest
   najwyżej jeden przycisk.
5. Motywy ze sklepu dostają nowy układ (zakładki, kropki, karta dnia) w swoich kolorach; pastelowe kółka
   i karty sekcji są tylko w zielonych motywach.

## Testy

Każdy test puściłem na starej wersji (main) i na nowej, żeby odróżnić nowe błędy od starych.

- **Nowy test `terminy-kalendarz.mjs`: 20 z 20** (dzień po dotknięciu, kropki, filtry zapamiętane po odświeżeniu,
  zakładki i ich liczniki, zwinięte miesiące, odhaczenie → „Zrobione”, brak błędów i poziomego przewijania).
- **27 starszych testów ekranów:** bez nowych błędów. Wyniki takie same jak na main, dwa testy lepiej
  (fundament-etap7 i h2-etap1 na main przekroczyły czas).
- **Testy jednostkowe:** 411 z 414, te same 2 stare błędy co na main (zakazane słowa w starszych tekstach, komenda paczki).
- Trzy testy dopasowałem do nowego układu: h2-etap7 (karta sekcji i zakładki zamiast filtrów),
  polaczenia-7 („Plan projektu” w oknie terminu, etap projektu w karcie dnia), a wcześniej żaden inny.
- **Test UX-6 (zadania z limitem kliknięć) złapał prawdziwy błąd:** starosta po zmianie daty terminu na dalszy
  miesiąc nie widział go, bo miesiąc był zwinięty. Poprawione: po zapisie miesiąc terminu sam się rozwija,
  a zwijają się dopiero miesiące dalsze niż 30 dni. Wszystkie zadania UX-6 mieszczą się w limitach.
- Stare błędy, takie same na main: kopie (3), fundament-etap2 (3), fundament-etap3 (2), lekcje-v4 „mapa kursu” (2),
  profil-nauki (2), rewanze (1). Testy polaczenia-1, polaczenia-3, polaczenia-odrabianie, ux2-etap1, ux2-etap5,
  ux4-cele, ux4-etapW1 i etap9 przerywają się tak samo na main (przekroczony czas albo brak elementu).
  lekcje-v4 przy dużym obciążeniu komputera daje czasem 2 dodatkowe błędy zegara nauki; uruchomiony osobno
  daje to samo na obu wersjach.

## Czego nie sprawdziłem

- Prawdziwego iPhone’a (Safari) – tylko Chromium w rozmiarze telefonu i komputera.
- Motywów ze sklepu poza różowym (zrzut wygląda dobrze: zakładki, kropki i karta dnia w jego kolorach).

## Co czeka na Ciebie

Nic – wdrożone 11.12. Ekranów po zalogowaniu nie oglądałem na żywo (do tego potrzeba Twojego konta).
