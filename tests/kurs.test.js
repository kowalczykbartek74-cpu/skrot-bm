// Kursy „od zera” (kurs.js): adresy, karta, dostęp i to, że w publicznym repozytorium nie ma żadnej lekcji.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const R = path.join(__dirname, "..");
const czytaj = (p) => fs.readFileSync(path.join(R, p), "utf8");

function wczytaj({ rocznik = "wefiz-bm-1-st-2026", platne = true, progress = {}, route = { view: "home" }, stan = "in", db = null } = {}) {
  const historia = [];
  const okno = {
    SKROT_ROCZNIK: { id: rocznik },
    skrot: { state: stan },
    ZD_APP: {
      h: (t, a, ...k) => ({ t, a: a || {}, k: k.flat(9).filter(Boolean), innerHTML: "" }),
      PAID: () => platne, go: (r) => historia.push(r), render() {},
      S: { route, progress, ready: true, db },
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
test("kurs: karta pokazuje postęp, a bez dostępu darmową lekcję", () => {
  assert.match(tekst(wczytaj({ progress: { kurs: { an: ["k1", "k2"] } } }).K.karta("analiza-matematyczna")), /Zrobione 2 z \d+/);
  assert.match(tekst(wczytaj({ platne: false }).K.karta("analiza-matematyczna")), /Pierwsza lekcja za darmo/);
  assert.match(tekst(wczytaj({ platne: false, progress: { kurs: { an: ["r1"] } } }).K.karta("analiza-matematyczna")), /Zrobione 1 z \d+/);
});
test("kurs: przycisk na Dziś ma ten sam stan co karta i prowadzi do listy lekcji", () => {
  const { K, historia } = wczytaj({ progress: { kurs: { mk: Array.from({ length: 10 }, (_, i) => "mk" + (i + 1)) } } });
  assert.equal(K.dzis("marketing"), null);
  assert.equal(K.dzis("logistyka").koniec, false); assert.equal(K.dzis("makroekonomia").koniec, true); assert.match(K.dzis("makroekonomia").pod, /Zrobione 10 z 10/);
  K.dzis("logistyka").otworz(); assert.deepEqual({ ...historia.at(-1) }, { view: "kurs", id: "lg" });
  assert.equal(wczytaj({ rocznik: "wefiz-fir-1-st-2026" }).K.dzis("logistyka"), null);
});
test("kurs: bez dostępu strona prosi bazę tylko o darmową paczkę, a przy zamkniętej lekcji o nic", async () => {
  const pytania = async (o) => {
    const p = [], db = { doc: (n) => ({ get: async () => (p.push(n), { exists: false }) }) };
    wczytaj({ ...o, db }).K.trasa(); await new Promise((r) => setTimeout(r, 5)); return p;
  };
  const adres = (id) => ({ route: { view: "kurs", id } });
  for (const a of ["an", "r1", "r1-3"]) assert.deepEqual(await pytania({ platne: false, ...adres(a) }), ["materialContent/kurs~an~0"], a);
  for (const a of ["mk", "mk1-2"]) assert.deepEqual(await pytania({ platne: false, ...adres(a) }), ["materialContent/kurs~mk~0"], a);
  for (const a of ["k1", "r2", "mk10", "mk2-1"]) assert.deepEqual(await pytania({ platne: false, ...adres(a) }), [], a);
  assert.deepEqual(await pytania({ platne: false, stan: "out", ...adres("r1") }), []);
  assert.deepEqual(await pytania({ ...adres("k5") }), ["materialContent/kurs~an"]);
});
test("kurs: niezalogowana osoba widzi zaproszenie do darmowej lekcji, a przy zamkniętej ekran dostępu", () => {
  const o = { wroc: () => null, zamek: (t) => ({ a: { text: "ZAMEK " + t } }) };
  const widok = (x) => wczytaj({ platne: false, ...x }).K.widok(o).map(tekst).join(" ");
  assert.match(widok({ stan: "out", route: { view: "kurs", id: "an" } }), /Pierwsza lekcja jest za darmo/);
  assert.match(widok({ stan: "out", route: { view: "kurs", id: "k3" } }), /ZAMEK/);
  assert.match(widok({ stan: "in", route: { view: "kurs", id: "k3" } }), /ZAMEK/);
  assert.match(widok({ stan: "in", route: { view: "kurs", id: "r1" } }), /Ładuję/);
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
