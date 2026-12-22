// Etap 1 sprzedaży (22.12.2026): prawda o 2. semestrze, BLIK w obu planach i ukryte pytania quizu (rewanze.js: UKRYTE).
// Własny serwer w środku. CZESC=oferta|quiz (bez zmiennej: obie). PW_FROM=<katalog z playwright>/package.json node docs/gry/test/oferta.mjs
import http from "http"; import fs from "fs"; import path from "path";
const REPO = path.resolve(new URL("../../../", import.meta.url).pathname);
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".css": "text/css" };
const srv = http.createServer((q, r) => { const f = path.join(REPO, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(REPO)) return r.writeHead(403).end(); fs.readFile(f, (e, b) => (e ? r.writeHead(404).end() : r.writeHead(200, { "content-type": TYP[path.extname(f)] || "application/octet-stream" }).end(b))); });
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
process.env.BASE = `http://127.0.0.1:${srv.address().port}/`;
const { chromium, page, BASE, shot } = await import("./lib.mjs");
const { docs, UID } = await import("./h2-lib.mjs");
const CZESC = process.env.CZESC || "";
let zle = 0; const ok = (n, w, i) => { console.log(w ? "✓" : "✗", n, w ? "" : JSON.stringify(i)?.slice(0, 500)); if (!w) zle++; };
const LS = (d = docs) => ({ "mock-docs": JSON.stringify(d), "mock-progress": JSON.stringify({ [UID]: {} }), "bm-prosto": "1", "bm-start-flag": "1", "bm-ld-flag": "1" });
const txt = (p, s = "body") => p.evaluate((s) => document.querySelector(s)?.textContent || "", s);
const jest = (p, s, t) => p.waitForFunction(([s, t]) => [...document.querySelectorAll(s)].some((e) => e.textContent.replace(/\u00a0/g, " ").includes(t)), [s, t], { timeout: 30000 }).then(() => true, () => false);
const szer = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const STARE = /oba semestry|both semesters|Cały rok nauki|whole year of study|kartą, odnawia|by card, renews/i;
const b = await chromium.launch(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});

if (CZESC !== "quiz") for (const [lang, w, t] of [
  ["pl", 360, { li: "10 przedmiotów 1. semestru", faq: "2. semestr: w przygotowaniu", sem: "Przedmioty 2. semestru są w przygotowaniu.", blik: "BLIK albo karta, odnawia się", jak: "tak samo w obu planach", okno: "Teraz są w nim lekcje z 1. semestru", h1: "Przygotuj się na" }],
  ["en", 1280, { li: "10 semester 1 subjects", faq: "Semester 2: in preparation", sem: "Semester 2 subjects are in preparation.", blik: "BLIK or card, renews", jak: "the same in both plans", okno: "It has semester 1 lessons now", h1: "Get ready for" }]]) {
  let p = await page(b, { konto: "brak", lang, w });
  await p.goto(BASE + "index.html");
  ok(`${lang}: wejście mówi o 1. semestrze`, await jest(p, "#weOferta", t.li), await txt(p, "#weOferta"));
  await p.click("#weOferta");
  ok(`${lang}: „Co dostajesz” mówi o 2. semestrze`, await jest(p, "dialog.we-okno li", t.faq), await txt(p, "dialog.we-okno"));
  ok(`${lang}: wejście bez starych obietnic, mieści się na szerokość`, !STARE.test(await txt(p, "#login")) && await szer(p));
  await p.context().close();

  p = await page(b, { konto: "darmowe", lang, w, ls: LS() });
  await p.goto(BASE + "index.html#/dostep");
  ok(`${lang}: ekran zakupu: nagłówek`, await jest(p, ".pw h1", t.h1), await txt(p, ".pw h1"));
  ok(`${lang}: ekran zakupu: 2. semestr w przygotowaniu`, await jest(p, ".pw-top .pw-pod", t.sem), await txt(p, ".pw-top"));
  ok(`${lang}: plan miesięczny z BLIKIEM`, await jest(p, ".uxw-plan", t.blik), await txt(p, ".uxw-plany"));
  ok(`${lang}: „Jak zapłacę” o obu planach`, (await txt(p, ".pw")).includes(t.jak));
  ok(`${lang}: ekran zakupu bez starych obietnic, mieści się na szerokość`, !STARE.test(await txt(p, ".pw")) && await szer(p));
  await shot(p, `dostep-${lang}-${w}`);
  await p.click(".pw-kup-2", { timeout: 15000 });
  ok(`${lang}: ostatnie okno przed płatnością mówi, co jest teraz`, await jest(p, ".modal p", t.okno), await txt(p, ".modal"));
  await p.waitForTimeout(1200); await shot(p, `okno-${lang}-${w}`);
  ok(`${lang}: bez błędów w konsoli`, !p.errors.length, p.errors);
  await p.context().close();

  p = await page(b, { konto: "platne", lang, w, ls: { ...LS(), "skrot-welcome": "1" } }); // znacznik po powrocie ze Stripe
  await p.goto(BASE + "index.html#/");
  ok(`${lang}: okno po płatności`, await jest(p, ".modal p", t.sem) && !STARE.test(await txt(p, ".modal")), await txt(p, ".modal"));
  await p.context().close();
}

// Ukryte pytanie: lekcja owi-04 w atrapie ma 15 pytań, nr 13 (zły klucz) nie może się pokazać, a numery reszty zostają.
if (CZESC !== "oferta") {
  const MID = "owi-04-protection", SID = "ochrona-wlasnosci-intelektualnej", D = JSON.parse(JSON.stringify(docs));
  D.materials = { [MID]: { ...docs.materials.A1, subjectId: SID, title: "Lekcja 4: Ochrona", quizCount: 15 } };
  D.materialContent = { [MID]: { ...docs.materialContent.A1, quiz: Array.from({ length: 15 }, (_, i) => ({ q: i === 13 ? "UKRYTE pytanie?" : `Pytanie nr ${i}?`, options: ["Dobra", "Zła", "Zła 2", "Zła 3"], correct: 0 })) } };
  const p = await page(b, { konto: "platne", ls: LS(D) });
  await p.goto(BASE + `index.html#/material/${MID}`);
  await p.waitForFunction((id) => window.ZD_APP?.materialById?.(id) && window.ZD_APP.S.content[id], MID, { timeout: 40000 });
  // Cały quiz lekcji (widok listy): stan ekranu ma wszystkie pytania z numerami z bazy.
  const quiz = await p.evaluate(async (id) => { const { S, go, render } = window.ZD_APP; go({ view: "material", id, tab: "quiz" }); S.route.tab = "quiz"; S.route.qzList = true; render(); await new Promise((r) => setTimeout(r, 500)); return (S.route.qz?.qs || []).map((q) => [q.index, q.q]); }, MID);
  ok("quiz lekcji: 14 pytań, bez ukrytego, numery bez zmian", quiz.length === 14 && !quiz.some(([i, q]) => i === 13 || /UKRYTE/.test(q)) && quiz.every(([i, q]) => q === `Pytanie nr ${i}?`), quiz);
  await shot(p, "quiz-lekcja");
  ok("krok „Quiz” pokazuje 14, nie 15", await p.evaluate(() => [...document.querySelectorAll(".step .c")].map((x) => x.textContent).includes("14")), await p.evaluate(() => [...document.querySelectorAll(".step")].map((x) => x.textContent)));
  const przedmiot = await p.evaluate(async (id) => { const { S, go } = window.ZD_APP; go({ view: "subjectQuiz", id }); for (let i = 0; i < 60 && !S.route.qs; i++) await new Promise((r) => setTimeout(r, 200)); return (S.route.qs || []).map((q) => q.q); }, SID);
  ok("quiz z całego przedmiotu: 14 pytań, bez ukrytego", przedmiot.length === 14 && !przedmiot.some((q) => /UKRYTE/.test(q)), przedmiot);
  // Błąd zapisany kiedyś na ukrytym pytaniu nie wraca jako rewanż; sąsiednie pytanie wraca.
  const rew = await p.evaluate(async (mid) => { const { S, go, dayN } = window.ZD_APP, d = dayN(); S.progress = { ...S.progress, rew: { [`z:${mid}:13`]: [[d - 3, 0]], [`z:${mid}:12`]: [[d - 3, 0]] } }; go({ view: "review" }); await new Promise((r) => setTimeout(r, 1500)); return document.querySelector(".rv-rew")?.innerText || ""; }, MID);
  ok("Powtórki: czeka 1 rewanż, nie 2", /1 pytanie czeka/.test(rew), rew);
  await shot(p, "powtorki");
  ok("bez błędów w konsoli", !p.errors.length, p.errors);
  await p.context().close();
}
await b.close(); srv.close();
console.log(zle ? `Do poprawy: ${zle}` : "wszystko dobrze"); process.exit(zle ? 1 : 0);
