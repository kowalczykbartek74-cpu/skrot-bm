// Ekran zakupu #/dostep (dostep.js). node --test tests/*.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const D = require("../dostep.js");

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
