// Kursy „od zera” (kurs.js): adresy, karta, dostęp i to, że w publicznym repozytorium nie ma żadnej lekcji.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const R = path.join(__dirname, "..");
const czytaj = (p) => fs.readFileSync(path.join(R, p), "utf8");

function wczytaj({ rocznik = "wefiz-bm-1-st-2026", platne = true, progress = {}, route = { view: "home" } } = {}) {
  const historia = [];
  const okno = {
    SKROT_ROCZNIK: { id: rocznik },
    ZD_APP: {
      h: (t, a, ...k) => ({ t, a: a || {}, k: k.flat(9).filter(Boolean), innerHTML: "" }),
      PAID: () => platne, go: (r) => historia.push(r), render() {},
      S: { route, progress, ready: true, db: null },
      pp: { EN: false, icon: () => null, plural: (n, a, b, c) => (n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c) },
    },
  };
  vm.runInNewContext(czytaj("kurs.js"), { window: okno, document: {}, history: { replaceState: (r) => historia.push(r) }, addEventListener() {}, console, fetch() {} });
  return { K: okno.ZD_KURS, app: okno.ZD_APP, historia };
}
const tekst = (e) => (e == null ? "" : [e.a?.text || "", ...(e.k || []).map((x) => (typeof x === "string" ? x : tekst(x)))].join(" "));

test("kurs: adres lekcji wskazuje kurs", () => {
  const { K } = wczytaj();
  for (const [a, w] of [["an", "an"], ["k1", "an"], ["k1-12", "an"], ["e6", "an"], ["r2-3", "an"], ["mk", "mk"], ["mk10-4", "mk"], ["lg9", "lg"]]) assert.equal(K.kursZ(a), w, a);
  for (const a of ["", "1k", "k1-", "k1/2", "<b>", "K1"]) assert.equal(K.kursZ(a), null, a);
});
test("kurs: karta tylko przy przedmiocie z kursem i tylko na kierunku BM", () => {
  assert.ok(wczytaj().K.karta("analiza-matematyczna"));
  assert.equal(wczytaj().K.karta("logistyka-ktorej-nie-ma"), null);
  assert.equal(wczytaj({ rocznik: "wefiz-fir-1-st-2026" }).K.karta("analiza-matematyczna"), null);
  assert.equal(wczytaj({ rocznik: "wefiz-fir-1-st-2026" }).K.lista().length, 0);
});
test("kurs: karta pokazuje postęp, a bez dostępu zamek", () => {
  assert.match(tekst(wczytaj({ progress: { kurs: { an: ["k1", "k2"] } } }).K.karta("analiza-matematyczna")), /Zrobione 2 z \d+/);
  assert.match(tekst(wczytaj({ platne: false }).K.karta("analiza-matematyczna")), /w pełnym dostępie/);
});
test("kurs: nieznany adres prowadzi do Przedmiotów", () => {
  const { K, app } = wczytaj({ route: { view: "kurs", id: "xyz9" } });
  K.trasa();
  assert.equal(app.S.route.view, "materials");
});
test("kurs: treść w częściach składa się w całość, a różne wersje dają błąd", async () => {
  const dok = { "materialContent/kurs~an": { wersja: "1", czesci: 2, kod: "a", lekcje: ["k1"] }, "materialContent/kurs~an~2": { wersja: "1", kod: "b" }, "materialContent/kurs~mk": { kod: "c", lekcje: ["mk1"] } };
  const { K, app } = wczytaj();
  app.S.db = { doc: (n) => ({ get: async () => ({ exists: !!dok[n], data: () => dok[n] }) }) };
  assert.equal((await K.tresc("an")).kod, "ab");
  assert.equal((await K.tresc("mk")).kod, "c");
  assert.equal(await K.tresc("lg"), null);
  dok["materialContent/kurs~an~2"].wersja = "2";
  await assert.rejects(K.tresc("an"));
});
test("kurs: w repozytorium jest sam silnik, bez lekcji", () => {
  const pliki = fs.readdirSync(path.join(R, "kurs"));
  assert.deepEqual(pliki.sort(), ["kurs.css", "silnik.js"]);
  assert.doesNotMatch(czytaj("kurs/silnik.js"), /lekcja\(\{/);
  assert.match(czytaj("kurs.js"), /setAttribute\("sandbox", "allow-scripts allow-popups allow-popups-to-escape-sandbox"\)/);
});
