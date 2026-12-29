// Połączenia, etap 6: jeden licznik tematów na Dziś, w Przedmiotach, na stronie przedmiotu i na mapie postępów.
// Logistyka: 3 lekcje + prezentacja do tematu lekcji (dodatek) + osobny materiał z zajęć + Mój materiał (dodatek).
// Uruchom: python3 -m http.server 8790, potem BASE=http://127.0.0.1:8790/ node docs/gry/test/polaczenia-6.mjs
import { chromium, page, BASE, shot } from "./lib.mjs";
const b = await chromium.launch();
const wyniki = []; const ok = (n, w, i) => wyniki.push([w ? "✓" : "✗", n, w ? "" : JSON.stringify(i)?.slice(0, 700)]);
const UID = "00000000-0000-4000-8000-000000000001";
const now = Date.parse("2026-10-20T10:00:00+02:00");
const L = (id, order, title) => [id, { subjectId: "logistyka", kind: "lesson", order, unit: 1, unitTitle: "Logistics", title, quizCount: 4, flashcardCount: 0, createdAt: now - order, v: 2 }];
const MAT = Object.fromEntries([L("l1", 1, "Supply chain management basics"), L("l2", 2, "Inventory control methods"), L("l3", 3, "Warehouse operations planning"),
  ["p1", { subjectId: "logistyka", title: "Inventory control methods: lecture slides", quizCount: 4, createdAt: now, v: 2 }],
  ["p2", { subjectId: "logistyka", title: "Reverse logistics in e-commerce", quizCount: 4, createdAt: now, v: 2 }]]);
const prog = { [UID]: { group: "C112", sub: "A", mastery: { l1: { ok: true, score: 3, total: 3, at: now } } } };
const LS = { "bm-group": "C112", "bm-sub": "A", "bm-fold:pts": "1", "mock-progress": JSON.stringify(prog), "mock-docs": JSON.stringify({ materials: MAT, myMaterials: { my2: { subjectId: "logistyka", title: "Moje notatki z logistyki", createdAt: now, created_by: UID } } }) };
const p = await page(b, { konto: "platne", ls: LS });
await p.clock.setFixedTime(new Date("2026-11-04T12:00:00+01:00"));
await p.goto(BASE + "index.html#/"); await p.waitForTimeout(2500);
const dz = await p.locator(".pts-row", { hasText: "Logistyka" }).innerText().catch(() => "");
// ux-6: „Twój postęp” na Dziś pokazuje przedmioty z datą zaliczenia; Logistyka bez daty ma podpowiedź jej wpisania.
const dzT = await p.locator("main").innerText();
ok("Dziś: Logistyka bez daty → „znasz datę kolokwium? Wpisz”", /Logistyka: znasz datę kolokwium\?/.test(dzT), dzT.slice(0, 600));
await p.goto(BASE + "index.html#/materials"); await p.waitForTimeout(800);
const card = await p.locator(".nb", { hasText: "Logistyka" }).getAttribute("aria-label");
ok("Przedmioty: jedna miara Opanowanie %", /opanowanie \d+%/i.test(card) && !/umiesz/.test(card), card);
await p.goto(BASE + "index.html#/subject/logistyka"); await p.waitForTimeout(800);
const subj = await p.locator("main").innerText();
ok("strona przedmiotu: jedna miara Opanowanie %, bez „= lekcje + materiały”", /Opanowanie\s*\d+%/.test(subj) && !/tematy? = \d+ lekcj/.test(subj), subj.slice(0, 900));
await p.goto(BASE + "index.html#/review"); await p.waitForTimeout(900);
await p.locator(".ps-w", { hasText: "Mapa tematów" }).click(); await p.waitForTimeout(500); // osobny ekran #/mapa od 29.12.2026
const row = p.locator(".mt-w", { hasText: "Logistyka" });
const rowTxt = await row.innerText();
ok("mapa: umiesz 1 z 4 tematów", /Umiesz 1 z 4 tematów/.test(rowTxt), rowTxt);
await row.click(); await p.waitForTimeout(500);
const dz2 = await p.locator(".mt-dz").evaluateAll((e) => e.map((x) => [x.querySelector("h2").textContent, x.querySelectorAll(".mt-t button").length]));
ok("droga przedmiotu: 4 tematy z nazwami, dodatkowe 2 osobno", dz2.at(-1)[0] === "Dodatkowe materiały" && dz2.at(-1)[1] === 2 && dz2.slice(0, -1).reduce((a, x) => a + x[1], 0) === 4, dz2);
ok("droga: umiany temat ma napis „Umiesz” i ptaszek", (await p.locator(".mt-t", { has: p.locator(".mt-k.good") }).allInnerTexts()).join().includes("Umiesz"));
await p.locator(".mt-t button", { has: p.locator(".mt-k.good") }).first().click(); await p.waitForTimeout(400);
ok("umiany temat otwiera okno z jednym głównym przyciskiem", (await p.locator("#layer .btn.primary").allTextContents()).join() === "Powtórz");
await p.keyboard.press("Escape"); await p.waitForTimeout(300);
await p.goBack(); await p.waitForTimeout(400); ok("„wstecz” wraca do listy przedmiotów", (await p.evaluate(() => location.hash)) === "#/mapa" && (await p.locator(".mt-w").count()) > 0);
ok("mapa: bez tekstu o różnicy liczników", !/Licznik „umiesz”/.test(await p.locator("main").innerText()), "");
await shot(p, "polaczenia6-mapa");
// Komputer: nagłówek mapy przewija się razem ze stroną i nie zasłania tematów; na stronie przedmiotu dalej jest przyklejony.
const AN = Object.fromEntries(Array.from({ length: 14 }, (_, i) => { const [id, m] = L("an" + (i + 1), i + 1, "Lesson " + (i + 1)); return [id, { ...m, subjectId: "analiza-matematyczna" }]; }));
const pc = await page(b, { konto: "platne", w: 1280, h: 700, ls: { ...LS, "bm-prosto": "1", "mock-docs": JSON.stringify({ materials: { ...MAT, ...AN } }) } });
await pc.clock.setFixedTime(new Date("2026-11-04T12:00:00+01:00"));
await pc.goto(BASE + "index.html#/"); await pc.waitForTimeout(2000);
for (const w of [960, 1280]) {
  await pc.setViewportSize({ width: w, height: 700 });
  await pc.goto(BASE + "index.html#/mapa/analiza-matematyczna"); await pc.waitForTimeout(700);
  const m = await pc.evaluate(async () => { const zjedz = async (top) => { window.scrollTo({ top, behavior: "instant" }); await new Promise((r) => setTimeout(r, 200)); }; await zjedz(0);
    // Element bierzemy na nowo po przewinięciu: ekran bywa rysowany drugi raz, a stary, odpięty nagłówek ma wymiary 0.
    const pas = () => document.querySelector(".mt-pas").getBoundingClientRect(), a = pas().top; await zjedz(600);
    const b = pas(); return { y: scrollY, wys: b.height, ruch: a - b.top, zaslania: [...document.querySelectorAll(".mt-t, .mt-dz h2")].filter((e) => { const t = e.getBoundingClientRect(); return t.height && t.top < b.bottom - 1 && t.bottom > b.top + 1; }).map((e) => e.innerText) }; });
  ok(`mapa ${w} px: nagłówek nie zasłania tematów przy przewijaniu`, m.y > 200 && m.wys > 0 && Math.abs(m.ruch - m.y) < 2 && !m.zaslania.length, m);
  await pc.goto(BASE + "index.html#/subject/analiza-matematyczna"); await pc.waitForTimeout(700);
  const s = await pc.locator(".ps-pas").first().evaluate((e) => getComputedStyle(e).position);
  ok(`strona przedmiotu ${w} px: nagłówek dalej przyklejony`, s === "sticky", s);
}
ok("komputer: bez błędów", !pc.errors.length, pc.errors);
ok("bez błędów", !p.errors.length, p.errors);
const en = await page(b, { konto: "platne", lang: "en", w: 375, h: 800, ls: LS });
await en.clock.setFixedTime(new Date("2026-11-04T12:00:00+01:00"));
await en.goto(BASE + "index.html#/review"); await en.waitForTimeout(2500);
await en.locator(".ps-w", { hasText: "Topic map" }).click(); await en.waitForTimeout(500);
ok("EN: you know 1 of 4 topics", /You know 1 of 4 topics/.test(await en.locator(".mt-w", { hasText: "Logistics" }).innerText().catch(() => "")) && (await en.evaluate(() => document.documentElement.scrollWidth)) <= 375, await en.locator(".mt-w").first().innerText().catch(() => ""));
await b.close();
for (const w of wyniki) console.log(w.join(" "));
const bad = wyniki.filter((w) => w[0] === "✗").length;
console.log(`\n${wyniki.length - bad}/${wyniki.length}`);
process.exit(bad ? 1 : 0);
