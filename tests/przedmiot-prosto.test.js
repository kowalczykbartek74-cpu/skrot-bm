// „Przedmiot prościej” (przedmiot-prosto.js): bezpieczny czytnik wzorów do wykresów. node --test tests/*.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const vm = require("vm");
const ctx = { window: {}, document: undefined };
vm.runInNewContext(fs.readFileSync(__dirname + "/../przedmiot-prosto.js", "utf8"), ctx);
const { wzor } = ctx.window.ZD_PROSTO;
const blisko = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test("wielomiany, mnożenie bez znaku, potęgi i minus", () => {
  blisko(wzor("x^2")(3), 9);
  blisko(wzor("100 + 2x + 0.1x^2")(10), 130);
  blisko(wzor("100 + 2x + 0,1x^2")(11), 134.1);
  blisko(wzor("-x^2")(2), -4);
  blisko(wzor("2^-1")(0), 0.5);
  blisko(wzor("3(x+1)")(1), 6);
  blisko(wzor("x^3 − 3x")(2), 2);
});
test("stałe i funkcje", () => {
  blisko(wzor("e^x")(0), 1);
  blisko(wzor("ln(x)")(Math.E), 1);
  blisko(wzor("sqrt(x)/2")(16), 2);
  blisko(wzor("1/(x-1)")(3), 0.5);
  blisko(wzor("sin(pi x)")(0.5), 1);
  blisko(wzor("exp(-x)")(0), 1);
});
test("nieznane znaki i niedokończone wzory → błąd (nic się nie wykonuje)", () => {
  for (const zly of ["alert(1)", "x^", "(x+1", "x+)", "window", "2**3;x", "constructor"]) assert.throws(() => wzor(zly), /wzór/, zly);
});

// Walidator kart teorii (format „zdawalni-karty-teorii” v1) na sztucznej, krótkiej lekcji (bez płatnych treści).
const T = (en, pl = en + " (pl)") => ({ en, pl });
const G = { fn: "x^2", x: [0, 5], y: [0, 26], x0: 2, d: 4, opis: T("Parabola.") };
const mc = () => ({ q: T("Pick one."), options: ["\\(4\\)", "\\(2\\)", "\\(8\\)"], correct: 0, not: [null, T("Too small."), T("Too big.")], why: T("Because.") });
const ex = (g) => ({ k: "ex", t: T("Example"), kroki: [T("Step one."), T("Step two.")], wynik: T("Result."), ...(g ? { g: { ...G, tryb: "kroki" }, hs: [1, 0] } : {}) });
const wzorDoc = () => ({ format: "zdawalni-karty-teorii", v: 1, mid: "x1", zagadnienia: [
  { id: "z1", zastepuje: [0], tytul: T("Main idea"), karty: [
    { k: "co", t: T("What is it?"), p: T("It is a [[slope|Slope]]."), g: { ...G, tryb: "styczna" } },
    { k: "poco", t: T("Why?"), lista: [T("Cost."), T("Speed.")], p: T("Change at one point.") },
    { k: "jak", t: T("How?"), p: T("Move Q."), g: { ...G, tryb: "anim", h0: 2 } },
    { k: "def", t: T("Definition"), wzor: "\\(f'(x)\\)", legenda: [T("Rise.")], dlaczego: T("Rise over run."), g: { ...G, tryb: "stoj", h: 1 } },
    ex(true), ex(false),
    { k: "zap", t: T("Remember"), lista: [T("One."), T("Two.")], blad: T("A typical mistake.") }], sprawdz: mc() },
  { id: "z2", zastepuje: [1], tytul: T("Second idea"), karty: [
    { k: "co", t: T("What?"), p: T("Short.") },
    { k: "jak", t: T("Look"), p: T("Move the point."), g: { ...G, tryb: "punkt", zakres: [0.5, 4.5], styczna: true, v: [0, 0.5] } },
    ex(false)], sprawdz: mc() }] });
const lekcja = { lesson: { sections: [{ h: "A" }, { h: "B" }] }, concepts: [{ term: "Slope" }] };
const { waliduj } = ctx.window.ZD_PROSTO;

test("walidator: poprawne karty przechodzą", () => {
  assert.deepEqual([...waliduj(wzorDoc(), lekcja)], []);
});
test("walidator: rytm, części lekcji, pojęcia, nachylenie, płeć, odpowiedzi", () => {
  const d = wzorDoc();
  d.zagadnienia[1].karty.reverse();
  d.zagadnienia[1].zastepuje = [0];
  d.zagadnienia[0].karty[0].p.en = "A [[curve|Curve]] here.";
  d.zagadnienia[0].karty[2].g.d = 5;
  d.zagadnienia[0].karty[1].lista[0].pl = "Zrobiłeś to.";
  d.zagadnienia[0].sprawdz.correct = 1;
  const e = waliduj(d, lekcja).join("\n");
  for (const rx of [/rytmie co, jak, ex/, /część 0 jest już/, /część lekcji 1 nie ma/, /pojęcia „Curve”/, /d = 5/, /zależna od płci/, /pozycji 0/]) assert.match(e, rx);
});
