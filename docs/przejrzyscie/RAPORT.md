# Przejrzyście – Powtórki, Terminy, Kalendarz i ekran wejścia (7.12.2026)

Zlecenie Bartka (7.12, ok. 1:10): ekrany Powtórki, Terminy i Kalendarz mają być prostsze, „smart”,
z dużym kontrastem i w nowym stylu (Baloo 2, krem, pastelowe kółka). Potem ekran wejścia
(strona główna dla gościa) ma bardziej zachęcać, np. animacjami. Decyzje podejmowałem sam.

**Stan:** wszystko jest na gałęzi `wyglad/przejrzyscie` (folder `~/skrot-bm-przejrzyscie`, odgałęziona od main 63f2dc2).
**WDROŻONE 7.12.2026** po Twoim „wdrażaj”: main przesunięty do przodu 63f2dc2 → fa4a5c8 (bez scalania z niczym innym,
main nie miał nowych commitów), widać na zdawalni.pl.
Sprawdzone na żywo jako gość (telefon i komputer): pastylka „Sesja zimowa za 57 dni”, dymek Stasia,
odwrócona fiszka, nowe style. Jedyny błąd w konsoli to stary 404 funkcji bazy `nauka_rocznik_licznik`
(z `supabase/skrot-v54-odzyskiwanie.sql`, licznik rocznika z 17.11) – nie dotyczy tej zmiany.
Nie trzeba żadnego SQL ani nowych funkcji – to tylko wygląd (index.html, 2 pliki CSS, napisy EN).

Zrzuty „przed (z lewej) / po (z prawej)” leżą obok tego pliku:
`powtorki-przed-po.jpg`, `terminy-przed-po.jpg`, `kalendarz-przed-po.jpg`,
`wejscie-telefon-przed-po.jpg` (z prawej: karta po odwróceniu), `wejscie-komputer-przed-po.jpg`.

---

## 1. Powtórki

| Było | Jest |
|---|---|
| Jasnozielona karta z nadtytułem „Dziś do powtórki” i zielonym przyciskiem | Ciemna karta: wielkie **„12 fiszek na dziś”**, czas, wiersz **„Najpierw: PKB i inflacja, Łańcuch dostaw”** i jeden limonkowy przycisk **Zaczynamy** |
| Osobny panel „Na dziś – najważniejsze teraz…” niżej | Wchłonięty przez wiersz „Najpierw:” w karcie (jedno miejsce zamiast dwóch) |
| „Gdzie są Twoje fiszki”: 7 pudełek („nowe”, „do jutra”, „2–3 dni”… „dalej”) | **„Najbliższe 7 dni”**: słupki, ile fiszek wróci każdego dnia (dziś, jutro, śr…), liczba nad każdym słupkiem i jedno zdanie, ile jest dalej |
| Mapa postępów z kolorowymi kropkami | Kółka przedmiotów z inicjałami (jak na Dziś), czytelniejsza legenda |
| „Na dziś koniec. Następne powtórki jutro (…)” drobnym tekstem | **„Na dziś zrobione. Jutro wróci 3 fiszki.”** dużym tekstem na limonce (nagroda) |

## 2. Terminy

- Karta „Najbliższe”: ciemne kółko z limonkowym „jutro” zamiast różowego (mocny kontrast), bez nadtytułu.
- Filtry (Wszystko, Zaliczenia, Zadania…) w jednym rzędzie, wybrany jest ciemny.
- Zaliczenia i egzaminy mają ikonę tarczy w miejscu, gdzie wcześniej była pusta kolumna.
- Licznik dni mówi, jak pilne: „3 dni temu” pełna czerwień, „jutro” i „3 dni” czerwona ramka, dalsze terminy zwykłym pogrubionym tekstem (zamiast takich samych pastelowych pigułek).
- Przedmiot nie powtarza się pod tytułem, jeśli już jest w tytule („Kolokwium: prawo cywilne”).

## 3. Kalendarz

- „Najbliższe 2 tygodnie” → **„2 tygodnie”**, a nad listą **pasek 14 dni** (pon–nd × 2) z kropkami:
  czerwona = zaliczenie lub egzamin (dzień ma też czerwoną ramkę), zielona = inny termin albo Twój wpis.
  Dotknięcie dnia przewija do niego.
- Kilka pustych dni z rzędu = jeden wiersz „nic w planie” (zamiast 3 pustych kart).
- Godziny pogrubione, etykiety (Zadanie, Prezentacja, Kolokwium) pełnym kolorem z białym napisem.
- Widok miesiąca: płaska siatka i jeden panel wybranego dnia (terminy, zajęcia i Twoje wpisy razem).

## 4. Ekran wejścia (gość, przed zalogowaniem)

- **Licznik sesji.** Telefon: pastylka „Sesja zimowa za 57 dni” w zielonym panelu. Komputer: Staś mówi
  „Cześć, jestem Staś. Sesja za 57 dni – pomogę Ci zdać.” W czasie sesji: „Trwa sesja zimowa. Powodzenia!”.
  Daty wziąłem z oficjalnego zarządzenia rektora US (źródła niżej): sesja zimowa **2–15.02.2027**,
  letnia **28.06–11.07.2027**. Po 11.07.2027 licznik po prostu znika (Staś mówi wtedy jak dawniej) –
  za rok trzeba dopisać daty 2027/28 w `SESJE_US` w index.html.
- **Fiszka, która sama się odwraca** (jeden „autorski” ruch, raz, bez zapętlenia):
  na komputerze po ok. 1,6 s pytanie „Czym różni się PKB od PNB?” obraca się na odpowiedź,
  „Umiem” się wciska i zielenieje, pasek postępu rośnie. Na telefonie przycisk „Zobacz przykładową
  lekcję” stał się kartą z tą fiszką – odwraca się, gdy ktoś do niej przewinie. Gość widzi, jak wygląda
  nauka, zanim się zapisze.
- Na telefonie pod słowem „zdanych” rysuje się limonkowa kreska.
- Przy „Ogranicz ruch” w systemie i w trybie spokojnym nic się nie rusza – widać samo pytanie.
- Wstęp bez samotnego słowa w ostatniej linii.
- Wersja angielska ma wszystkie nowe napisy.

## Decyzje, które podjąłem sam

1. **Limonka tylko dla startu i nagrody** (zasada z DESIGN.md): przycisk „Zaczynamy” i stan „zrobione”.
   Reszta: ciemna zieleń, krem i biel – stąd duży kontrast bez nowych kolorów.
2. **Prognoza zamiast pudełek.** Pudełka mówiły „gdzie są fiszki”, a uczeń pyta „ile mam jutro?”.
   Słupki „na 7 dni” to wzorzec znany z Anki („Future due”). Jeden kolor, liczby wprost nad słupkami.
3. **Licznik sesji tylko z oficjalnych dat US**, bez zgadywania. Gość nie ma jeszcze swoich terminów,
   więc liczę do sesji całej uczelni.
4. **Motywy ze sklepu (różowy, noc, morze, riwiera itd.) zostały bez zmian** – nowy wygląd dotyczy
   zielonych motywów (jasnego i ciemnego). Na zrzutach motywu różowego i nocnego wszystko wygląda jak dawniej.
5. **Animacja wejścia raz, bez sprężynowania** – płynne wyhamowanie, zgodnie z zasadami Impeccable.
6. **Nie ruszałem** układu prawej kolumny na komputerze (biała karta z ciemną kartą „3 dni za darmo”
   w środku). Detektor Impeccable zgłasza to jako „karta w karcie”, ale tak było już przed zmianą
   i to osobna decyzja projektowa.

## Jak sprawdzałem

- Zrzuty telefon (390 px) i komputer (1280 px), jasny i ciemny motyw, wersja angielska,
  nowy gość (bez wybranego kierunku), motywy ze sklepu, tryb spokojny.
- Kontrast: liczby, przyciski i podpisy ≥ 4,5 : 1 (sprawdzane w testach wyglądu).
- Detektor Impeccable na obu plikach CSS i na działającej stronie: 0 nowych problemów.
- Ruch: sprawdzony automatycznie – fiszka odwraca się na komputerze po wejściu, na telefonie
  po przewinięciu; przy „Ogranicz ruch” zostaje pytanie.
- Testy ekranów porównane z bazą (main bez moich zmian) – wyniki niżej.
- Skok układu przy wczytaniu (CLS) na telefonie 390 px: 0,050 (baza 0,066, próg 0,1). Pierwsza wersja
  licznika sesji miała 0,101, bo pastylkę dokładał skrypt – teraz jej miejsce jest w HTML od początku.

## Testy (gałąź kontra baza)

Każdy test puściłem dwa razy: na gałęzi i na „bazie” (main bez moich zmian), żeby odróżnić
nowe błędy od starych.

| Co | Gałąź | Baza | Wniosek |
|---|---|---|---|
| Testy jednostkowe (`node --test tests/*.test.js`) | 407 z 410 ✓, 2 ✗ | 399 z 405 ✓, 2 ✗ | te same 2 stare błędy (zakazane słowa „guarantee/unlimited” w starszych tekstach, komenda paczki); 5 nowych testów licznika sesji ✓ |
| 29 testów ekranów (Dziś, Fundament, H2, Połączenia, lekcje, kopie, przypomnienia, UX2/UX3…) | bez nowych błędów | – | wszystkie błędy, które zostały, są też na bazie: fundament-etap3 (2), lejek (1), kopie (3), lekcje-v4 „mapa kursu” (2), scalenie-zdawalni (4) |
| Testy ekranu wejścia: h2-etap9, logowanie-review | 0 ✗ | 0 ✗ | ✓ |
| Test ekranu wejścia ux1-etap1 (pierwszy ekran, skoki układu, kontrast) | 87 ✓, 2 ✗ | 87 ✓, 2 ✗ | te same 2 stare błędy: test czeka na dawne tło #F4F5F0, a od „Przyjaźniej” tło jest kremowe |
| Test wyglad-logowanie | przerywa się | przerywa się tak samo | stary błąd testu: szuka elementu, którego na stronie już nie ma |
| Testy Powtórek, Terminów, Kalendarza (h2-etap5, h2-etap7, h2-etap10, profil-nauki, rewanze, ux3) | ✓ | – | dopasowane do nowego układu; stare błędy z bazy: rewanze B, profil-nauki (2 sprawdzenia FSRS) |

Dwa testy trzeba było dopasować, bo zmieniłem coś celowo: **h2-etap2** klikał nazwę przedmiotu
pod tytułem terminu (już się nie powtarza, klika teraz tytuł), a **lekcje-v4** szukał napisu
„Na dziś koniec” (teraz „Na dziś zrobione”). Po poprawce oba bez nowych błędów.
Test `ux4-cele` wymaga pakietu axe-core, którego nie ma na tym Macu – pominięty (na bazie tak samo).

## Źródła

- [Organisation of the academic year 2026/2027 (US, PDF)](https://admissions.usz.edu.pl/wp-content/uploads/2026/05/Organisation-of-the-academic-year-2026-2027-in-English.pdf) – daty zajęć i sesji.
- [Zarządzenie Rektora US nr 59/2026 (PDF)](https://studenci.usz.edu.pl/wp-content/uploads/Zarzadzenie-59.2026-w-spr.-okreslenia-organizacji-roku-akademickiego-2026.2027-w-US.pdf) – to samo po polsku, obowiązuje wszystkie studia.
- Zasady Impeccable (kontrast, bez nadtytułów, jeden ruch zamiast wielu) i dataviz (wykres jednym kolorem z podpisami wprost).

## Co czeka na Ciebie

1. Obejrzyj 5 zrzutów obok tego pliku.
2. ~~Napisz „wdrażaj”~~ – zrobione 7.12, bez SQL.
3. Za rok (lato 2027): daty sesji 2027/28 do `SESJE_US`.
