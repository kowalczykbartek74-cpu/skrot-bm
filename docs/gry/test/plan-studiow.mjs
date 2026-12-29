// Plan studiów (29.12.2026): przycisk na dole Przedmiotów, rok po roku, prowadzący, karta przedmiotu z sylabusa, przedmioty do wyboru i porównanie.
//   python3 -m http.server 8765 --bind 127.0.0.1   (w katalogu repo)
//   PW_FROM=<package.json z playwright> node docs/gry/test/plan-studiow.mjs
import fs from "node:fs";
import { chromium, page, BASE } from "./lib.mjs";
const SYL = JSON.parse(fs.readFileSync(new URL("../../../sylabus.json", import.meta.url)));
let zle = 0, n = 0; const ok = (t, w, d) => { n++; if (!w) zle++; console.log(w ? "✓" : "✗", t, w ? "" : JSON.stringify(d)); };
const b = await chromium.launch();
const LS = { "bm-prosto": "1", "bm-start-flag": "1", "bm-ld-flag": "1" };
const open = async (hash, o = {}) => { const p = await page(b, { konto: "platne", w: 375, h: 812, ls: { ...LS, ...o.ls }, ...o }); await p.clock.setFixedTime(new Date("2026-12-29T10:00:00+01:00")); await p.goto(BASE + "index.html#" + hash); await p.waitForTimeout(2200); return p; };
{
  const p = await open("/materials"), wej = p.locator(".pl-wejscie");
  ok("na dole Przedmiotów jest przycisk planu na 3 lata", /Zobacz plan na 3 lata studiów/.test(await wej.innerText()) && await wej.evaluate((e) => !e.nextElementSibling));
  await wej.click(); await p.waitForTimeout(700);
  ok("przycisk otwiera plan studiów", await p.evaluate(() => location.hash) === "#/program" && (await p.locator("#main h1").innerText()) === "Plan studiów");
  const ids = new Set();
  for (const rok of [1, 2, 3]) {
    await p.locator(".prz-tabs button", { hasText: `Rok ${rok}` }).click(); await p.waitForTimeout(400);
    ok(`rok ${rok}: oba semestry`, (await p.locator(".pl-sg h2").allInnerTexts()).join() === `Semestr ${rok * 2 - 1},Semestr ${rok * 2}`);
    await p.evaluate(() => document.querySelectorAll(".pl details").forEach((d) => (d.open = true)));
    const w = await p.locator(".prog-row").evaluateAll((e) => e.map((x) => [x.querySelector("b").textContent, x.innerText, x.getBoundingClientRect().height]));
    const ma = SYL.courses.flatMap((c) => c.sem.filter((s) => Math.ceil(s / 2) === rok).map(() => c)); ma.forEach((c) => ids.add(c.id));
    ok(`rok ${rok}: wszystkie przedmioty z sylabusa (${ma.length})`, JSON.stringify(w.map((x) => x[0]).sort()) === JSON.stringify(ma.map((c) => c.pl || c.en).sort()), w.length);
    ok(`rok ${rok}: każdy przedmiot ma prowadzącego i ECTS`, w.every((x) => /ECTS/.test(x[1]) && /(dr|mgr|prof|inż)/.test(x[1])), w.filter((x) => !/(dr|mgr|prof|inż)/.test(x[1])));
    ok(`rok ${rok}: wiersze co najmniej 44 px, bez przewijania w bok`, w.every((x) => x[2] >= 44) && await p.evaluate(() => document.documentElement.scrollWidth) <= 375);
  }
  ok("plan obejmuje cały sylabus", ids.size === SYL.courses.length, ids.size);
  const wyb = p.locator(".pl-w .cmp-tog input"); await wyb.nth(0).check(); await p.waitForTimeout(400); await p.locator(".pl-w .cmp-tog input").nth(1).check(); await p.waitForTimeout(400);
  await p.locator(".cmp-bar .btn").click(); await p.waitForTimeout(600); ok("porównanie przedmiotów do wyboru działa", await p.evaluate(() => location.hash) === "#/compare", await p.evaluate(() => location.hash));
  ok("bez błędów", !p.errors.length, p.errors); await p.context().close();
}
{
  const p = await open("/program"); await p.locator(".prog-row", { hasText: "Marketing" }).first().click(); await p.waitForTimeout(600);
  const t = await p.locator("#main").innerText();
  ok("karta: prowadzący, zajęcia, tematy i reszta sylabusa", ["Kto prowadzi", "Edyta Rudawska", "Zajęcia i zaliczenie", "5 ECTS", "Tematy zajęć", "Czego masz się nauczyć", "Literatura", "Zasady oceniania"].every((x) => t.includes(x)), t.slice(0, 500));
  ok("ta sama osoba nie jest wypisana dwa razy", t.split("Edyta Rudawska").length === 2);
  await p.locator(".back").click(); await p.waitForTimeout(500); ok("powrót do planu", (await p.locator("#main h1").innerText()) === "Plan studiów");
  await p.locator(".prog-row", { hasText: "Makroekonomia" }).click(); await p.waitForTimeout(500);
  await p.locator(".ps-btn", { hasText: "Otwórz lekcje" }).click(); await p.waitForTimeout(700); ok("przedmiot, który mamy, prowadzi do lekcji", await p.evaluate(() => location.hash) === "#/subject/makroekonomia");
  ok("bez błędów na karcie", !p.errors.length, p.errors); await p.context().close();
}
for (const [w, lang, h] of [[360, "pl", "/program"], [360, "en", "/program"], [360, "en", "/syllabus/marketing"], [1280, "pl", "/program"], [1280, "en", "/materials"]]) {
  const p = await open(h, { w, lang }); const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, pl: [...document.querySelectorAll("#main :is(h1,h2,b,small,button,summary,p)")].filter((e) => !e.closest("[translate=no]") && !e.querySelector("[translate=no]") && e.offsetParent && /[ąćęłńóśźż]/i.test(e.textContent)).map((e) => e.textContent.slice(0, 60)) }));
  ok(`${h} ${w} ${lang}: szerokość${lang === "en" ? ", bez polskiego" : ""}`, r.sw <= w && (lang !== "en" || !r.pl.length), r); await p.context().close();
}
await b.close(); console.log(`${n - zle}/${n}`); process.exit(zle ? 1 : 0);
