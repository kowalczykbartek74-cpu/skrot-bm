# Ekran zakupu #/dostep: paywall według drabiny 0→10 (11.12.2026)

Wzór: rolka „What would you rate your paywall out of 10?” (instagram.com/reel/Dgs1esqSXBx). Drabina z rolki:
0/10 mały przycisk → 2/10 osobisty nagłówek z datą → 4/10 tabela Za darmo / Pełny → 6/10 opinie innych →
8/10 pytania z „jak zrezygnować?” → 10/10 przycisk przyklejony na dole, widoczny po każdej sekcji.

Gałąź `paywall/drabina` (worktree `~/skrot-bm-paywall`). **WDROŻONE 11.12.2026** na zdawalni.pl (main 6c4acce, po rebase na „Terminy i Kalendarz prościej” 6b0aa16; i18n `v=20261211-pw`). Sprawdzone na żywo: #/dostep, oba plany i przycisk na 1. ekranie telefonu.

## Od 23.12.2026: zakup na jednym ekranie (etap 4 sprzedaży)

Niżej jest opis z 11.12.2026. Od etapu 4 ekran wygląda inaczej:
- co jest w środku, dwa plany (radio), obie zgody, kod polecający pod linkiem i „Zapłać 199 zł” są razem (`viewDostep`, `zkForm` w `index.html`, style `.zk` w `spokojna.css`); okno „Zanim zapłacisz” zniknęło, płatność i zapis zgód robi `skrot.zaplac`;
- po końcu próby ten sam ekran ma nagłówek „Twoje 3 dni minęły” i otwiera się raz sam z Dziś; okna końca próby i „Zostało N godz.” usunięte;
- tabela, pytania, licznik osób i miejsce na opinie usunięte z ekranu (najważniejsze odpowiedzi są przy planach i w Pomocy);
- krok `kup` w sumach dziennych znaczy teraz „kliknięte Zapłać z obiema zgodami”, a nie „wybrany plan”, więc liczb sprzed 23.12.2026 nie porównujemy wprost;
- testy: `docs/gry/test/zakup.mjs`, `docs/paywall/przeplyw.mjs`.

## Co się zmieniło

- **Jeden ekran zakupu `#/dostep`** (`viewDostep` w index.html, logika w `dostep.js`). Prowadzi tu każda kłódka:
  karta lekcji (`paywallCard`), kłódka w Terminach i Kalendarzu (`lockBox`), okno kłódki (`lockModal` / `needPaid`)
  i każde `skrot.buy()` bez planu (ok. 27 miejsc: „Kup dostęp” w pasku, w koncie, w Więcej, w pasku próby…).
  Stare okno „Wybierz plan” (`choosePlan` w skrot-supabase.js) usunięte.
- **Drabina na ekranie:**
  - 2/10: nagłówek z najbliższego zaliczenia (`startFokus`, preferencje z `#/wybor`): „Przygotuj się na kolokwium 20 listopada”,
    nad nim „Analiza matematyczna · za 14 dni”. Bez daty: „Cały rok nauki w jednym miejscu” z nazwą kierunku.
  - 4 korzyści i dwa plany (te same karty co w arkuszach próby, `planKarty`) na pierwszym ekranie telefonu.
  - 4/10: tabela Za darmo / Pełny (8 wierszy, tylko funkcje, które naprawdę są zablokowane w kodzie).
  - 6/10: **tylko prawdziwe dane**: „N osób z {kierunek} uczyło się tu w tym tygodniu” (od 15, ta sama liczba co na ekranie
    logowania, SQL v54) i opinie z listy `OPINIE` w `dostep.js`. Lista jest pusta, więc dziś sekcja pokazuje się tylko z licznikiem.
  - 8/10: 6 pytań: Jak zrezygnować? · Czy próba coś kosztuje? · Do kiedy działa dostęp? · Jak zapłacę? · Na ilu urządzeniach? ·
    Co z moimi postępami? Odpowiedzi wzięte z regulaminu i z istniejących tekstów (bez obietnicy zwrotu: w regulaminie zgoda
    przed płatnością wyłącza prawo odstąpienia).
  - 10/10: główny przycisk przyklejony nad dolnym paskiem (`.pw-dol`). Próba możliwa → „Wypróbuj 3 dni za darmo”,
    „Wybierz 199 zł” pod kartami. Bez próby → „Wybierz 199 zł / 35 zł / mies.” na dole.
- **Pomiar (SQL v64 `skrot-v64-paywall.sql`):** sumy dzienne `otwarty → proba → kup → zakup` na miejsce kłódki,
  bez danych osoby (jak wejścia z v35). Każdy krok i miejsce najwyżej raz dziennie na przeglądarkę. Zakup liczy się po powrocie
  z płatności z miejscem zapamiętanym przy kliknięciu planu. Panel: Narzędzia starosty → Lejek i retencja → „Ekran zakupu”.
- **Poprawka przy okazji:** etykieta „Najtaniej” w `planKarty` była wpisana na stałe przy 199 zł. Od ok. marca 2027
  (4 miesiące × 35 zł = 140 zł) byłaby nieprawdziwa. Teraz idzie za `planCompare().yearCheaper`, jak w starym „Wybierz plan”.

## Liczby przed / po (telefon 390×844, `docs/paywall/zrzuty.mjs`)

| | przed | po |
|---|---|---|
| Kłódka lekcji: wysokość karty | 763 px | 410 px |
| Kłódka lekcji: przyciski | 3–4 (próba, 199 zł, 35 zł, logowanie) | 1 („Odblokuj za darmo na 3 dni”) |
| „Kup dostęp”: wysokość okna / ekranu | 858 px na ekranie 844, plan 35 zł ucięty | cały ekran, oba plany i przycisk widoczne od razu |
| Cena 199 zł widoczna i niczym niezasłonięta na 1. ekranie | tak (w oknie) | tak |
| Główny przycisk na 1. ekranie | tak, ale znika po przewinięciu | zawsze (przyklejony) |
| Słowa przed pierwszym wyborem | 35 („W pełnym dostępie masz…”) | 52 (osobisty nagłówek + 4 korzyści) |
| Osobne opisy oferty w kodzie | 4 (karta, okno kłódki, kłódka w treści, „Wybierz plan”) | 1 (`viewDostep`) |
| Pomiar od kłódki do zakupu | brak | 4 kroki na miejsce kłódki (v64) |

Słów przed pierwszym wyborem jest więcej, bo dochodzi nagłówek z datą kolokwium. To świadoma zamiana (krok 2/10 z rolki),
a cena i przycisk dalej mieszczą się na pierwszym ekranie.

Zrzuty: `przed/` i `po/` (`dostep.png` = pierwszy ekran, `dostep-cala.png` = cała strona, `po-probie.png` = konto po próbie,
`dostep-en.png`, `dostep-komputer.png`, `lekcja-zablokowana.png`, `terminy.png`), liczby w `*/liczby.json`.

## Testy

- `node --test tests/dostep.test.js`: 4/4 (nagłówek, „skąd”, raz dziennie, opinie z podpisem).
- `node --test tests/*.test.js`: 415/417. Dwa padające (`tresci.test.js`: zakazane słowa w treściach lekcji
  i przedmiot-prosto.js) padają tak samo na czystym `origin/main`.
- `node supabase/test/pglite.mjs`: v64 2× + `test/v64.sql` P1–P4 (gość liczy, nie czyta; zły krok odrzucony; sumy bez osoby;
  panel tylko dla administratora). Reszta jak dotąd (oczekiwany błąd v12).
- `docs/paywall/przeplyw.mjs`: 12/12 (kłódka → #/dostep → plan → okno zgód; kroki raz dziennie; „Wróć”; próba liczy krok
  przed przeładowaniem; zakup po powrocie z płatności; konto z dostępem).
- `docs/gry/test/ux1-etap2.mjs` 83/83, `ux1-etap3.mjs` 54/54, `ux1-etap4.mjs` 69/69 (K1, K2, K5 i K4 przepisane z
  „Wybierz plan” na nowy ekran).

## Co zostało poza ekranem (celowo)

- `buyBanner`: wąski pasek z ceną na Dziś i w Przedmiotach. Jego „Kup dostęp” prowadzi już na #/dostep.
- Arkusze w `ux-wejscie.js` (ostatnie 24 h próby, „Twoje 3 dni minęły”): pokazują się same w danym momencie i używają tych
  samych kart planu.
- Okno konta (Więcej → Konto i dostęp): „Kup dostęp” prowadzi na #/dostep.

## Do zrobienia przez Bartka

1. Wkleić `supabase/skrot-v64-paywall.sql` w Supabase → SQL Editor (po v63). Bez niego ekran działa, tylko kroki się nie liczą.
2. Zebrać 2–3 prawdziwe opinie (za zgodą, z imieniem i kierunkiem) i wpisać do `OPINIE` w `dostep.js`. To dopiero domyka 6/10.
