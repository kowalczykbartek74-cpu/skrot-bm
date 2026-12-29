# Zdawalni: zasady wyglądu

Cel: apka wygląda jak zrobiona przez jeden zespół, a nie złożona z wielu pomysłów. Przyjaźnie i czytelnie, jak w Duolingo i w naszym Kombinuj!: okrągłe litery w nazwach, kremowe tło, pastele, duży kontrast, mało tekstu, jeden przycisk, jedna skala.
Stan na 1.12.2026 (motyw „przyjaźniej i czytelniej”, zielone motywy jasny i ciemny).
Kolory i kontrast: [PALETA.md](PALETA.md) (pilnuje go `tests/tresci.test.js`). Plan zmian i makiety „przed i po”: raport z 19.11.2026.

## Co zostaje, bo to nasze

- **Staś** jest jedyną ilustracją: wita, cieszy się z serii, ale nie jest ozdobnikiem na każdym ekranie.
- **Przyciski z krawędzią** (`box-shadow: 0 5px 0 <ciemniejszy kolor>`) jak w Duolingo. To jedyny cień bez rozmycia w apce.
- **Ciemna zieleń + limonka.** Limonka tylko tam, gdzie jest nagroda albo start dnia („Zaczynam”), nigdzie indziej.
- **Krem i pastele.** Tło strony to gładki, jasny krem `#FDF9F0`, karty są białe, a dziesięć pasteli oznacza przedmioty (każdy przedmiot kierunku ma własny) i kółka ikon. Nic szarozielonego: linie, tła i pola biorą kolor z ciepłej palety ([PALETA.md](PALETA.md)).
- Nasz sposób pisania: krótko, po ludzku, bez wielkich liter i etykiet nad nagłówkami.

## Osiem zasad

1. **Dwa kroje, dwie role.** **Baloo 2** (`--f-head`, 500/700/800) na wszystkim, co jest nazwą, liczbą albo da się wcisnąć: tytuły ekranów i kart, przyciski, zakładki, chipy, etykiety, duże liczby, znak „Zdawalni”. **Onest** (`--f-display`, `--f-body`) na wszystkim, co się czyta jak zdanie: opisy, treść lekcji, tabele, formularze. Pogrubienie w środku zdania zostaje w Onest (nie mieszamy krojów w jednym wierszu). Motywy ze sklepu mają swoje kroje (Playfair, Cormorant) i Onest w nagłówkach.
2. **Jedna skala pisma**, zawsze przez zmienne (w `rem`, więc szanuje ustawienia telefonu):

   | Zmienna | px | Do czego |
   |---|---|---|
   | `--fs-xs` | 12 | podpisy, etykiety chipów (najmniejszy tekst w apce) |
   | `--fs-s` | 14 | tekst pomocniczy, przyciski małe |
   | `--fs-m` | 16 | tekst główny, przyciski |
   | `--fs-l` | 18 | nagłówki sekcji, tytuły kart większych |
   | `--fs-xl` | 20 | powitanie, ważne liczby |
   | `--fs-2xl` | 24 | tytuł karty głównej |
   | `--fs-3xl` | 28 | tytuł ekranu |
   | `--fs-4xl` | 32 | duże liczby (wynik, seria) |
   | `--fs-5xl` | 40 | tylko ekran wejścia |

   Nie wpisujemy `font-size: .86rem` ani `13px`. Rozmiary emoji i ikon (> 40 px) to nie tekst i mogą zostać.
3. **Trzy zaokrąglenia:** `--r-s` 12 px (chipy kwadratowe, małe przyciski), `--r-m` 20 px (przyciski, kafle, pola, dymki), `--r-l` 28 px (karty, okna). W motywach ze sklepu 10 / 16 / 22. Pigułki `999px` tylko dla chipów i pasków postępu, koła `50%` dla awatarów. Nie wpisujemy `18px` ani `22px` na sztywno. Przełącznik `.seg` ma 24 px: w jednym wierszu jest pastylką, a gdy się złamie, zostaje zaokrąglonym prostokątem.
4. **Trzy przyciski:** główny (zielony z krawędzią), drugi (biały, ramka 2 px + krawędź), link (sam tekst). Limonkowy główny tylko na start dnia i nagrody.
   W kodzie: `.btn.primary`, `.btn`, `.btn.ghost` (+ `.small`, `.danger`). Jedna definicja: blok „Wygląd pro, etap 2” w `index.html` z prefiksem `:where(html:not([data-theme]))`, więc ma szczegółowość samego `.btn`. Nie dopisuj przyciskom własnych kolorów, cieni ani zaokrągleń w kontekście; kontekst ustawia tylko układ (szerokość, odstępy). Krawędź 3D (`0 5px 0` albo gruby dolny brzeg) mają tylko rzeczy do wciśnięcia: przyciski, odpowiedzi, chipy, kafle. Główny przycisk po najechaniu ciemnieje (nigdy nie jaśnieje: biały tekst musi mieć ≥ 4,5:1).
5. **Karty:** białe tło, ramka 2 px `--h-line`, jeden miękki cień (`0 14px 30px -22px`), nigdy karta w karcie. W karcie kolejne rzeczy leżą płasko, rozdzielone odstępem albo cienką linią (Profil: ranga i następna nagroda w karcie poziomu, odznaki jako kółko z podpisem bez ramki; Moje materiały: sekcje prosto na stronie). Kolorowy pasek z lewej (`border-left` > 1 px) jest zakazany. Zwinięta karta (`<details>`) nie ma pustego miejsca pod nagłówkiem.
6. **Ikony, nie emoji.** Jedna rodzina ikon liniowych o tej samej grubości (zestaw z `ikony-ux.js`). Emoji tylko w treści napisanej przez ludzi i w nagrodach.
   W kodzie: `ikony-ux.js` (blok „Wygląd pro, etap 3”) zamienia emoji na początku etykiet, przycisków, chipów i ikonek list na ikony (mapa `MAP`), a ozdobne emoji na końcu przycisku lub nagłówka usuwa. Nagrody (🪙 ⭐ 🎉 🏆 🏅 🔥) i treść zostają. Nowe ekrany: od razu `ZD_UX4.ikona(...)`, nie emoji; brakującą ikonę dopisz do `MAP`.
7. **Bez ozdobników i krzyczących etykiet:** bez kratki i wzorów w tle, falek pod tytułami, naklejek i tekstu z gradientem. Etykiety (`.eyebrow`, `.sk-kick`, `.lp-kick`, `.st-nd`, `.st-krok`, `.typechip`) piszemy zwykłym pismem w Baloo, bez WERSALIKÓW i rozstrzelenia (także nagłówki tabel i skróty dni w kalendarzu); wersaliki zostają tylko w literach Hasła dnia. Etykieta nad nagłówkiem jest tylko wtedy, gdy niesie informację (rodzaj karty, krok, dzień), nigdy dla ozdoby.
8. **Mało tekstu poza lekcjami.** Jedna karta = jedno zdanie. Pod tytułem ekranu nie ma akapitu wstępu. Objaśnienie całego ekranu idzie pod „?” po prawej stronie tytułu (`titleHelp(tytuł, etykieta, treść)` w kodzie; ten sam przycisk i okno „Jak działa …” na każdym ekranie), a objaśnienie jednej karty pod mały „?” obok jej nagłówka (`qh(tekst, etykieta)`). Na wierzchu zostaje tylko to, bez czego nie wolno podjąć decyzji: ostrzeżenie (Usuń konto), oferta (Polecaj) i zdanie o prywatności pliku (Wgraj swój materiał). Każdy przedmiot ma swój pastel (`subjPc(id)`, `--pc`) i te same inicjały (`stInit(id)`) na każdym ekranie.

## Nowy motyw (29.12.2026)

Pozostałe ekrany (Postępy, Ranking, Sklep, Oceny, Ustawienia, Moje materiały, Gry, „5 minut”, Stażysta Staś, Lektury) mają style w `nowy-motyw.css`, ładowanym jako ostatni. Zasady: linia `#E8DEC8`, białe karty 24 px bez cienia, bez karty w karcie, przy przedmiocie zawsze rysunek `dtAv(sid)`, przy funkcji kolorowy znak z `KT`, strzałki z `icon("dalej")`. Nowy ekran: dopisz go do `KT` i do listy `data-view` w tym pliku.

## Jak sprawdzać

- Nowy CSS: tylko `var(--fs-*)`, `var(--r-*)` i kolory z PALETA.md. Szybki test: `grep -o "font-size: *[0-9.]*\(px\|rem\)" index.html` powinien znaleźć tylko rozmiary emoji i ikon.
- Zrzuty na telefonie (390 × 844) i komputerze (1280 × 800), jasny i ciemny zielony. Test `docs/gry/test/motyw-spojnosc.mjs` sprawdza na głównych ekranach, że nie wróciły chłodne ramki i tła, wersaliki w etykietach ani puste przyciski z ikoną.
- Kontrast tekstu ≥ 4,5:1 (duży ≥ 3:1).
- Ruch: wyjście bez odbicia (`--h-out`, `--h-spring` też jest wyhamowaniem), nic nie mruga bez końca (najwyżej 3 razy).
- Zaznaczenie, fokus (3 px w kolorze akcentu), kursor i pasek przewijania w kolorach marki; godziny i liczniki `tabular-nums`.
- Na koniec detektor: `~/.claude/skills/impeccable/scripts/impeccable detect index.html wyglad-ux.css ux-wejscie.css`. Uwagi o motywach ze sklepu i regułach bazowych nadpisanych dla zielonych motywów są znane.

## Etapy porządkowania (raport 19.11.2026)

0. Porządek w źródłach (ten plik). 1. Tokeny: czcionka, skala, zaokrąglenia. 2. Trzy przyciski i płaskie karty. 3. Zdjęcie ozdobników. 4. Ekrany apki. 5. plan.zdawalni.pl. 6. Motywy i szlif.
