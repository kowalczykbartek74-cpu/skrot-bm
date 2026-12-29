// Powtórki (29.12.2026): wybór przedmiotu → 10 fiszek → „Dodaj 5 fiszek” (razem najwyżej 15), Powtórka błędów, gry i „5 minut” w Koncie → Dodatki.
// Baza to atrapa. Uruchom: python3 -m http.server <port> w repo, BASE=http://127.0.0.1:<port>/ node docs/gry/test/fiszki-prosto.mjs
import { chromium, page, BASE, shot } from "./lib.mjs";
const b = await chromium.launch(), UID = "00000000-0000-4000-8000-000000000001"; let zle = 0;
const ok = (n, w, i) => { console.log(`${w ? "✓" : "✗"} ${n}${w ? "" : " " + JSON.stringify(i)?.slice(0, 500)}`); if (!w) zle++; };
const lek = (sid, o, n) => ({ subjectId: sid, kind: "lesson", order: o, title: `Lesson ${o}`, v: 2, quizCount: 1, flashcardCount: n, createdAt: o, krotko: { pl: `Temat ${o}`, en: `Topic ${o}` }, dzial: { nr: 1, pl: "Dział", en: "Unit" } });
const tresc = (id, n) => ({ v: 2, tldr: "x", concepts: [], quiz: [{ q: "Question " + id + "?", options: ["Yes", "No", "Maybe"], correct: 0, explanation: "Because." }], flashcards: Array.from({ length: n }, (_, i) => ({ q: `${id} front ${i + 1}?`, a: `Back ${i + 1}` })), lesson: { v2: true, goals: ["g"], prereq: [], sections: [{ title: "1. Part", body: "Text." }], practice: [], formulas: [] } });
const DOCS = JSON.stringify({ materials: { K1: lek("makroekonomia", 1, 6), K2: lek("makroekonomia", 2, 6), K3: lek("makroekonomia", 3, 6), P1: lek("prawo", 1, 4) }, materialContent: { K1: tresc("K1", 6), K2: tresc("K2", 6), K3: tresc("K3", 6), P1: tresc("P1", 4) } });
const open = async (o = {}) => {
  const p = await page(b, { konto: o.konto || "platne", lang: o.lang || "pl", w: o.w || 390, h: o.h || 844, ctx: o.ctx || {}, ls: { "mock-docs": DOCS, "mock-progress": JSON.stringify({ [UID]: o.prog || {} }), "bm-tour": "", "bm-start-flag": "1", "bm-ld-flag": "1", "bm-prosto": "", ...(o.ls || {}) } });
  p.setDefaultTimeout(8000); await p.goto(BASE + "index.html#" + (o.hash || "/review")); await p.waitForSelector(o.czekaj || ".rv-fisz"); await p.waitForTimeout(1200); return p;
};
const t = async (p, s = "#main") => (await p.locator(s).first().innerText()).replace(/\s+/g, " ");
const wybierz = async (p, n) => { await p.click(".rv-fisz .dt-przed"); await p.locator("#layer .dt-row", { hasText: n }).click(); await p.waitForTimeout(400); };
// Przechodzi całą talię; zwraca pytania, które się pokazały.
const talia = async (p) => {
  const q = []; await p.waitForSelector(".lp");
  for (let i = 0; i < 80 && !(await p.locator(".lp-done-screen").count()); i++) {
    const c = await p.evaluate(() => { const x = ZD_APP.lpCur(); return x && { k: x.key, q: x.q, t: x.type, a: ZD_APP.LP.st.ans[x.id] != null }; });
    if (c && !c.a && q.at(-1)?.k !== c.k) q.push(c);
    const oc = p.locator(".lp .opt.g-good:visible:enabled:not(.h2-picked)");
    if (await oc.count()) await oc.click(); else if (await p.locator(".lp-cta:visible:enabled").count()) await p.locator(".lp-cta").click();
    await p.waitForTimeout(550);
  }
  return q;
};
{
  const p = await open(), m = await t(p);
  ok("na karcie: duży napis, przedmiot i jeden główny przycisk", /Wybierz przedmiot/.test(m) && (await p.locator(".rv-fisz button").count()) === 2 && (await p.locator("#main .btn.primary").count()) === 1, m);
  ok("napis „Wybierz przedmiot” ma 28 px", (await p.locator(".rv-fisz h2").evaluate((e) => getComputedStyle(e).fontSize)) === "28px");
  ok("bez gier i „5 minut”", !/w grze|5 minut/.test(m), m);
  await wybierz(p, "Prawo"); ok("mały przedmiot: przycisk mówi prawdę (8 fiszek: lekcja i sylabus z atrapy)", /Zacznij 8 fiszek/.test(await t(p, ".rv-fisz")), await t(p, ".rv-fisz"));
  await wybierz(p, "Makroekonomia"); await shot(p, "fiszki-390");
  await p.click(".rv-fisz .btn.primary"); const q1 = await talia(p);
  ok("10 fiszek, tylko z wybranego przedmiotu, po kolei z lekcji", q1.length === 10 && q1.every((x) => /^K/.test(x.q)) && /^K1/.test(q1[0].q), q1.map((x) => x.q));
  await p.waitForTimeout(600); await shot(p, "fiszki-koniec-390");
  ok("na końcu „Dodaj 5 fiszek” i „Gotowe”", (await p.locator(".lp-actions .btn").allInnerTexts()).join() === "Dodaj 5 fiszek" && (await p.locator(".lp-cta").innerText()) === "Gotowe", await t(p, ".lp"));
  ok("„Dodaj 5 fiszek” widać bez przewijania", await p.evaluate(() => document.querySelector(".lp-actions .btn").getBoundingClientRect().bottom < document.querySelector(".lp-bottom").getBoundingClientRect().top));
  await p.locator(".lp-actions .btn").click(); await p.waitForTimeout(500); const q2 = await talia(p);
  ok("dodatkowe 5, bez powtórzeń", q2.length === 5 && !q2.some((x) => q1.some((y) => y.k === x.k)), q2.map((x) => x.q));
  ok("po 15 nie ma już dokładania", !(await p.locator(".lp-actions .btn").count()));
  await p.locator(".lp-cta").click(); await p.waitForTimeout(1500); await p.reload(); await p.waitForSelector(".rv-fisz"); await p.waitForTimeout(800);
  ok("wybór zostaje po odświeżeniu", /Makroekonomia/.test(await t(p, ".rv-fisz")));
  const srs = await p.evaluate(() => Object.keys(ZD_APP.S.progress.srs || {}).length); ok("15 ocen zapisanych w powtórkach", srs === 15, srs);
  await p.click(".rv-fisz .btn.primary"); const q3 = await talia(p); ok("drugie podejście: najpierw reszta nowych", q3.length === 10 && q3.slice(0, 3).every((x) => ![...q1, ...q2].some((y) => y.k === x.k)), q3.map((x) => x.q));
  ok("bez błędów", !p.errors.length, p.errors); await p.context().close();
}
{
  const d = await (async () => { const p = await open(), x = await p.evaluate(() => ZD_APP.dayN()); await p.context().close(); return x; })();
  const p = await open({ prog: { rew: { "z:K1:0": [[d - 2, 0]], "z:P1:0": [[d - 2, 0]] } } }), m = await t(p, ".rv-rew");
  ok("Powtórka błędów: opis i „Popraw 2 pytania”", /Powtórka błędów Popraw pytania, które nie wyszły w ostatniej nauce\. Popraw 2 pytania/.test(m), m); await shot(p, "bledy-390");
  await p.click(".rv-rew .btn"); await p.waitForSelector(".lp"); await p.waitForTimeout(400); ok("sesja ma tylko te 2 pytania", (await p.evaluate(() => ZD_APP.LP.deck.bites.flatMap((x) => x.cards).map((x) => x.key))).sort().join() === "z:K1:0,z:P1:0"); await p.context().close();
}
{
  const p = await open({ hash: "/more", czekaj: ".kt" }); await p.locator(".ps-w", { hasText: "Dodatki" }).click(); await p.waitForTimeout(300);
  ok("Konto → Dodatki: gry i trzy „5 minut”", (await p.locator("#layer .ps-w b").allTextContents()).join("|") === "Powtórz w grze|5 minut po zajęciach|5 minut w drodze|5 minut przed snem"); await shot(p, "dodatki-390");
  await p.locator("#layer .ps-w").first().click(); await p.waitForTimeout(900); ok("gry się otwierają i wracają do Konta", /← ?Konto/.test(await t(p)) && /Fruń/.test(await t(p))); await p.context().close();
  const f = await open({ konto: "proba-koniec", ls: { "bm-proba-koniec-pokazane": "1", "bm-fisz-sid": "prawo" } }); await f.click(".rv-fisz .btn.primary"); await f.waitForTimeout(1200); console.log("  po próbie:", await f.evaluate(() => location.hash), await f.locator(".lp").count()); await f.context().close();
}
for (const o of [{ lang: "en", w: 360, h: 740 }, { w: 1280, h: 800, ctx: { colorScheme: "dark" } }, { w: 390, h: 844, ctx: { colorScheme: "dark" } }]) {
  const p = await open(o), m = (await p.locator("#main").innerText()), n = `${o.w} ${o.lang || "pl"} ${o.ctx?.colorScheme || "light"}`;
  ok(`${n}: bez przewijania w bok, przyciski nad menu`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector(".rv-fisz .btn.primary").getBoundingClientRect().bottom < innerHeight - 60));
  if (o.lang) ok("EN: bez polskich tekstów", !/[ąćęłńóśźż]/i.test(m), m); await shot(p, "fiszki-" + n.replace(/ /g, "-")); await p.context().close();
}
await b.close(); process.exit(zle ? 1 : 0);
