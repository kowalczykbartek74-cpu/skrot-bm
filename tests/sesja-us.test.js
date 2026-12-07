// Licznik sesji na ekranie wejścia (index.html: SESJE_US + sesjaUS): ile dni do sesji US, „trwa” i koniec dat.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync(__dirname + "/../index.html", "utf8");
const dparse = html.match(/const dparse = .*;/)[0];
const kod = html.slice(html.indexOf("const SESJE_US"), html.indexOf("(function lgStas"));
const sesjaUS = vm.runInNewContext(`${dparse}\nconst todayKey = () => "2026-12-07";\n${kod}\nsesjaUS`);
const S = (t) => JSON.parse(JSON.stringify(sesjaUS(t)));

test("przed sesją zimową liczy dni do jej pierwszego dnia", () => {
  assert.deepEqual(S("2026-12-07"), { nazwa: "zimowa", n: 57 });
  assert.deepEqual(S("2027-02-01"), { nazwa: "zimowa", n: 1 });
});
test("w czasie sesji: trwa (pierwszy i ostatni dzień też)", () => {
  assert.deepEqual(S("2027-02-02"), { nazwa: "zimowa", trwa: true });
  assert.deepEqual(S("2027-02-15"), { nazwa: "zimowa", trwa: true });
});
test("po zimowej liczy do letniej (także przez zmianę czasu w marcu)", () => {
  assert.deepEqual(S("2027-02-16"), { nazwa: "letnia", n: 132 });
  assert.deepEqual(S("2027-03-27"), { nazwa: "letnia", n: 93 });
});
test("po sesji letniej 2027 licznik znika (do dopisania daty 2027/28)", () => {
  assert.deepEqual(S("2027-07-11"), { nazwa: "letnia", trwa: true });
  assert.equal(sesjaUS("2027-07-12"), null);
});
test("bez argumentu bierze dzisiejszą datę", () => {
  assert.deepEqual(JSON.parse(JSON.stringify(sesjaUS())), { nazwa: "zimowa", n: 57 });
});
