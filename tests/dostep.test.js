// Ekran zakupu #/dostep (dostep.js). node --test tests/*.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const D = require("../dostep.js");

test("nagłówek: najbliższe kolokwium z datą, sesja szacowana, bez danych ogólny", () => {
  const k = D.naglowek({ przedmiot: "Analiza matematyczna", rodzaj: "kolokwium", data: "2026-11-20", dni: 14 }, {});
  assert.equal(k.h1, "Przygotuj się na kolokwium 20 listopada");
  assert.equal(k.nad, "Analiza matematyczna · za 14 dni");
  assert.match(k.pod, /14 dni/);
  assert.equal(D.naglowek({ przedmiot: "Logistyka", rodzaj: "egzamin", data: "2027-01-02", dni: 1 }, {}).h1, "Przygotuj się na egzamin 2 stycznia");
  assert.match(D.naglowek({ przedmiot: "Logistyka", rodzaj: "egzamin", data: "2027-01-02", dni: 1 }, {}).pod, /Próbny test/);
  assert.equal(D.naglowek({ przedmiot: "Logistyka", rodzaj: "egzamin", data: "2027-01-02", dni: 3 }, {}, true).h1, "Get ready for your exam on January 2");
  assert.equal(D.naglowek({ przedmiot: "Logistyka", data: "2027-01-25", dni: 80, est: true }, {}).h1, "Przygotuj się na sesję");
  // Bez daty, po terminie albo bez preferencji: ogólny nagłówek z nazwą kierunku.
  for (const f of [null, { przedmiot: "X", data: null, dni: null }, { przedmiot: "X", data: "2026-11-01", dni: -2 }]) {
    const g = D.naglowek(f, { kierunek: "Business Management · 1. rok" });
    assert.equal(g.h1, "Wszystkie lekcje w jednym miejscu");
    assert.equal(g.nad, "Business Management · 1. rok");
  }
});

test("skąd: krótki napis bez polskich liter, zgodny ze wzorem w bazie", () => {
  assert.equal(D.skadZ("Kalendarz w telefonie"), "kalendarz-w-telefonie");
  assert.equal(D.skadZ("Zgłaszanie błędów"), "zglaszanie-bledow");
  assert.equal(D.skadZ("Sprawdzenie zdjęcia rozwiązania"), "sprawdzenie-zdjecia-rozwiazania");
  assert.equal(D.skadZ(""), "inne");
  assert.equal(D.skadZ("!!!"), "inne");
  const dlugi = D.skadZ("Plan nauki na każdy dzień do zaliczenia i próbny test z timerem");
  assert.ok(dlugi.length <= 40 && /^[a-z0-9-]{1,40}$/.test(dlugi) && !dlugi.endsWith("-"), dlugi);
});

test("zdarzenie: każdy krok i źródło raz dziennie, zły krok odrzucony, nowy dzień od zera", () => {
  const a = D.zdarzenie(null, "2026-12-11", "otwarty", "Kalendarz w telefonie");
  assert.deepEqual(a.args, { p_krok: "otwarty", p_skad: "kalendarz-w-telefonie" });
  assert.equal(D.zdarzenie(JSON.stringify(a.flagi), "2026-12-11", "otwarty", "Kalendarz w telefonie"), null);
  assert.ok(D.zdarzenie(a.flagi, "2026-12-11", "kup", "Kalendarz w telefonie"));
  assert.ok(D.zdarzenie(a.flagi, "2026-12-11", "otwarty", "terms"));
  assert.ok(D.zdarzenie(a.flagi, "2026-12-12", "otwarty", "Kalendarz w telefonie"));
  assert.equal(D.zdarzenie(null, "2026-12-11", "klik", "x"), null);
  assert.equal(D.zdarzenie("{zepsute", "2026-12-11", "zakup", "x").args.p_krok, "zakup");
  assert.equal(D.zdarzenie(null, "", "otwarty", "x"), null);
});

test("opinie: tylko prawdziwe, każda z tekstem i podpisem", () => {
  for (const o of D.OPINIE) assert.ok(o.tekst && o.kto, JSON.stringify(o));
});
