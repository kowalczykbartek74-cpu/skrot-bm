// Etap 5 sprzedaży (24.12.2026): cztery zakładki, Konto zamiast „Więcej”, Miesiąc w Terminach, gry i „5 minut” w Powtórkach, bez Przewodnika.
// Baza to atrapa. Uruchom: python3 -m http.server <port> w repo, BASE=http://127.0.0.1:<port>/ node docs/gry/test/etap5-sprzedaz.mjs
import { chromium, page, BASE } from "./lib.mjs";
const b = await chromium.launch(), UID = "00000000-0000-4000-8000-000000000001"; let zle = 0;
const ok = (n, w, i) => { console.log(`${w ? "✓" : "✗"} ${n}${w ? "" : " " + JSON.stringify(i)?.slice(0, 600)}`); if (!w) zle++; };
const lek = (sid, o) => ({ subjectId: sid, kind: "lesson", order: o, title: `Lesson ${o}`, v: 2, quizCount: 1, flashcardCount: 2, createdAt: o, krotko: { pl: `Temat ${o}`, en: `Topic ${o}` }, dzial: { nr: 1, pl: "Dział", en: "Unit" } });
const tresc = { v: 2, tldr: "x", concepts: [{ term: "Term", pl: "Pojęcie", definition: "Meaning." }], quiz: [{ q: "Question?", options: ["Yes", "No", "Maybe"], correct: 0, explanation: "Because." }], flashcards: [{ q: "Front?", a: "Back" }, { q: "Front 2?", a: "Back 2" }], lesson: { v2: true, goals: ["g"], prereq: [], sections: [{ title: "1. Part", body: "Text." }], practice: [], formulas: [] } };
const dz = (n) => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const DOCS = JSON.stringify({ materials: { K1: lek("makroekonomia", 1), K2: lek("makroekonomia", 2), P1: lek("prawo", 1) }, materialContent: { K1: tresc, K2: tresc, P1: tresc },
  deadlines: { a: { title: "Projekt: Logistyka", type: "projekt", subjectId: "logistyka", date: dz(5), createdAt: 1 }, b: { title: "Zebranie roku", type: "wydarzenie", date: dz(9), createdAt: 1 } } });
const open = async (o = {}) => {
  const p = await page(b, { konto: o.konto || "platne", lang: o.lang || "pl", w: o.w || 390, h: o.h || 844, ls: { "mock-docs": DOCS, "mock-progress": JSON.stringify({ [UID]: o.prog || {} }), "bm-group": "C111", "bm-sub": "A", "bm-tour": "", "bm-start-flag": "1", "bm-ld-flag": "1", "bm-prosto": "", ...(o.ls || {}) } });
  p.setDefaultTimeout(8000); await p.goto(BASE + "index.html#" + (o.hash || "/"), { timeout: 30000 }); await p.waitForTimeout(o.wait || 2500); return p;
};
const t = async (p, s = "#main") => (await p.locator(s).first().innerText()).replace(/\u00a0/g, " ").replace(/\s+/g, " ");
const idz = async (p, h, ms = 1200) => { await p.evaluate((x) => { location.hash = "#" + x; }, h); await p.waitForTimeout(ms); };
const akt = (p) => p.evaluate(() => document.querySelector('#nav [aria-current="page"]')?.textContent.trim().replace(/\d+$/, "") || (document.querySelector("#moreBtn").getAttribute("aria-current") ? "Konto" : null));

// 1. Cztery zakładki i Konto w rogu; która zakładka świeci się na którym ekranie
const cz1 = async () => {
  const p = await open();
  ok("menu: Dziś, Przedmioty, Powtórki, Terminy", (await p.locator("#nav .lbl").allTextContents()).join("|") === "Dziś|Przedmioty|Powtórki|Terminy");
  const r = await p.evaluate(() => { const x = document.querySelector("#moreBtn").getBoundingClientRect(); return { l: document.querySelector("#moreBtn").getAttribute("aria-label"), prawo: innerWidth - x.right, w: x.width, h: x.height, cele: [...document.querySelectorAll("#nav .navbtn")].map((e) => { const q = e.getBoundingClientRect(); return Math.round(Math.min(q.width, q.height)); }) }; });
  ok("Konto w prawym górnym rogu, cele ≥ 44 px", r.l === "Konto" && r.prawo < 20 && r.w >= 44 && r.h >= 44 && r.cele.every((x) => x >= 44), r);
  await p.click("#moreBtn"); await p.waitForTimeout(700);
  const w = await p.locator(".kt .ps-w b").allTextContents();
  ok("Konto: siedem wierszy", w.join("|") === "Konto i dostęp|Postępy i nagrody|Oceny i zasady zaliczeń|Moje materiały|Polecaj i zarabiaj|Ustawienia|Pomoc", w);
  for (const [i, ekran, h] of [[1, /^Postępy i nagrody/, "profil"], [2, /Zasady zaliczeń/, "grading"], [3, /Moje materiały/, "mine"], [4, /./, "polec"], [5, /^Ustawienia/, "ustawienia"], [6, /Pomoc i kontakt/, "ustawienia/pomoc"]]) {
    await idz(p, "/more", 700); await p.locator(".kt .ps-w").nth(i).click(); await p.waitForTimeout(900); const m = await t(p);
    ok(`Konto → ${w[i]}: ekran, zakładka Konto i powrót do Konta`, ekran.test(m.replace(/^← Konto |^← \S+ /, "")) && (await p.evaluate(() => location.hash)).startsWith("#/" + h) && (await akt(p)) === "Konto" && /← ?Konto/.test(m), m.slice(0, 160));
  }
  await idz(p, "/more", 700); await p.locator(".kt .ps-w").first().click(); await p.waitForTimeout(500); ok("Konto → Konto i dostęp: okno z planem i datą", /Dostęp do/.test(await t(p, "#layer"))); await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await p.fill("#more-q", "sklep"); await p.waitForTimeout(400); ok("szukanie znajduje schowany sklep, lista się chowa", /Sklep i monety/.test(await t(p, "#fn-sr")) && !(await p.locator(".kt").isVisible()));
  for (const [h, z] of [["/", "Dziś"], ["/subject/makroekonomia", "Przedmioty"], ["/gry", "Powtórki"], ["/stas", "Powtórki"], ["/po", "Powtórki"], ["/jazda", "Powtórki"], ["/calendar", "Terminy"], ["/shop", "Konto"], ["/grading", "Konto"]]) { await idz(p, h, 700); ok(`${h}: świeci ${z}`, (await akt(p)) === z, await akt(p)); }
  ok("menu bez błędów", !p.errors.length, p.errors); await p.context().close();
};
// 2. Terminy: lista jak na Dziś, odhaczanie, własny wpis, Miesiąc pod tym samym tytułem, stare adresy
const cz2 = async () => {
  const p = await open({ hash: "/terms", prog: { myEvents: [{ id: "e1", title: "Dyżur w bibliotece", date: dz(7) }] } }), m = await t(p), w = (await p.locator(".tr-lista").first().locator(".dt-row").allInnerTexts()).map((x) => x.replace(/\s+/g, " "));
  ok("lista: przedmiot, co i kiedy, ile dni; po kolei", /Logistyka Projekt, \d+ \S+ 5 dni/.test(w[0]) && /Dyżur w bibliotece Twój wpis, /.test(w[1]) && /Zebranie roku/.test(w[2]) && w.some((x) => /Makroekonomia Zaliczenie wykładu, 22 stycznia/.test(x)), w);
  ok("jeden tytuł i przełącznik Lista / Miesiąc", (await p.locator("#main h1").allTextContents()).join() === "Terminy" && (await p.locator(".tr-tabs [role=tab]").allTextContents()).join("|") === "Lista|Miesiąc");
  ok("zwinięte „Bez daty”, pod spodem wpis, kalendarz w telefonie, szkolenia i plan", /Bez daty \d+/.test(m) && ["Dodaj własny wpis", "Kalendarz w telefonie", "Szkolenia obowiązkowe", "Pełny plan zajęć"].every((x) => m.includes(x)), m);
  await p.locator("#tr-bez > summary").click(); await p.waitForTimeout(300); ok("„Bez daty” rozwija zaliczenia bez terminu", await p.locator("#tr-bez .dt-row").count() > 3);
  await p.locator(".tr-w .tr-odhacz").first().click(); await p.waitForTimeout(1300);
  ok("odhaczony projekt przechodzi do „Zrobione”, jest „Cofnij”", !/Logistyka Projekt/.test(await t(p, ".tr-lista")) && /Zrobione 1/.test(await t(p)) && /Cofnij/.test(await t(p, ".toast")));
  await p.click(".toast-act"); await p.waitForTimeout(500); ok("„Cofnij” przywraca", /Logistyka Projekt/.test(await t(p, ".tr-lista")));
  await p.locator(".tr-w .dt-row", { hasText: "Zaliczenie wykładu" }).first().click(); await p.waitForTimeout(500); ok("dotknięcie terminu otwiera szczegóły z „Przygotuj się”", /Przygotuj się/.test(await t(p, "#layer"))); await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await p.click("#tr-t-calendar"); await p.waitForTimeout(900);
  ok("Miesiąc: siatka z 7 kolumnami mieści się na telefonie", (await p.evaluate(() => location.hash)) === "#/calendar" && (await p.locator("#main h1").allTextContents()).join() === "Terminy" && await p.evaluate(() => { const c = [...document.querySelectorAll(".cal .day")].slice(0, 7).map((e) => e.getBoundingClientRect()); return c.length === 7 && c.every((x) => x.right <= innerWidth && x.width >= 40) && document.documentElement.scrollWidth <= innerWidth; }));
  await p.locator(".cal .day.today").click(); await p.waitForTimeout(300); ok("dotknięcie dnia pokazuje ten dzień", !/Dotknij dnia/.test(await t(p)));
  await p.click("#tr-t-terms"); await p.waitForTimeout(700); ok("powrót na Listę", (await p.evaluate(() => location.hash)) === "#/terms"); ok("Terminy bez błędów", !p.errors.length, p.errors); await p.context().close();
  const g = await open({ hash: "/terms", ls: { "bm-group": "", "bm-sub": "" } }); ok("bez grupy: pytanie „Która grupa?” nad listą", /Która grupa\?/.test(await t(g))); await g.context().close();
  const f = await open({ hash: "/terms", konto: "proba-koniec", ls: { "bm-proba-koniec-pokazane": "1" } }), fm = await t(f); ok("bez dostępu: kłódka, a własny wpis i plan zajęć dalej działają", /pełnym dostępem/.test(fm) && /Dodaj własny wpis/.test(fm) && /Pełny plan zajęć/.test(fm), fm); await f.context().close();
};
// 3. Powtórki: trzy stany, gry w jednym miejscu, „5 minut”
const cz3 = async () => {
  const d = Math.floor((Date.now() - new Date(2026, 0, 1).getTime()) / 864e5);
  const p = await open({ hash: "/review" }), m = await t(p);
  ok("bez fiszek: „Na razie pusto” i jeden przycisk „Zacznij lekcję”", /Na razie pusto Fiszki pojawią się tu po pierwszej lekcji\./.test(m) && (await p.locator("#main .btn.primary").allTextContents()).join() === "Zacznij lekcję", m);
  ok("gry, „5 minut” i mapa tematów: po jednej linijce", (await p.locator(".ps-lista .ps-w b").allTextContents()).join("|") === "Powtórz w grze|5 minut" && (await p.locator(".ps-zwiniete .ps-w", { hasText: "Mapa tematów" }).count()) === 1, m);
  await p.locator(".ps-w", { hasText: "5 minut" }).click(); await p.waitForTimeout(400); ok("„5 minut”: trzy tryby", (await p.locator("#layer .ps-w b").allTextContents()).join("|") === "Po zajęciach|W drodze|Przed snem");
  await p.locator("#layer .ps-w").nth(1).click(); await p.waitForTimeout(900); ok("… W drodze otwiera się i wraca do Powtórek", (await p.evaluate(() => location.hash)) === "#/jazda" && /← ?Powtórki/.test(await t(p)));
  await idz(p, "/review", 800); await p.locator(".ps-w", { hasText: "Mapa tematów" }).click(); await p.waitForTimeout(400); ok("mapa tematów otwiera się na osobnym ekranie", (await p.evaluate(() => location.hash)) === "#/mapa" && await p.locator(".mt-w").count() > 0); await idz(p, "/review", 800);
  await p.locator(".ps-w", { hasText: "Powtórz w grze" }).click(); await p.waitForTimeout(900); ok("gry: Fruń, Pary, Przejdź, Drabina i Staś w jednym miejscu", await (async (m) => ["Fruń", "Pary", "Przejdź", "Drabina", "Stażysta Staś"].every((x) => m.includes(x)))(await t(p)));
  ok("Powtórki bez błędów", !p.errors.length, p.errors); await p.context().close();
  // klucz fiszki liczy strona; bierzemy go z niej samej
  const srs = { [`K1:x1`]: [1, d], [`K1:x2`]: [2, d + 1] };
  const q = await open({ hash: "/review", prog: { srs, done: { K1: 1 } } }), qm = await t(q);
  ok("z fiszkami na dziś: liczba, czas i „Powtórz”", /\d+ fiszk\S+ na dziś Około \d+ min\./.test(qm) && (await q.locator("#main .btn.primary").allTextContents()).join() === "Powtórz" && /Najbliższe 7 dni/.test(qm), qm);
  ok("bez celu XP i serii na Powtórkach", !/XP|z rzędu/.test(qm), qm); await q.context().close();
  const k = await open({ hash: "/review", prog: { srs: { "K1:x2": [2, d + 1] }, done: { K1: 1 } } }), km = await t(k); ok("po powtórce: „Na dziś koniec. Jutro wróci 1 fiszka”", /Na dziś koniec Jutro wróci 1 fiszka\./.test(km), km); await k.context().close();
};
// 4. Przewodnik i przegląd ekranów usunięte; stare adresy; Ustawienia i Pomoc
const cz4 = async () => {
  const p = await open({ hash: "/guide" }), m = await t(p);
  ok("stary adres Przewodnika otwiera Pomoc", /Pomoc i kontakt/.test(m) && !/Przewodnik|przegląd ekranów/i.test(m), m);
  await p.locator(".more-row", { hasText: "Zdawalni na ekranie telefonu" }).click(); await p.waitForTimeout(400); ok("instrukcja dodania do ekranu: iPhone i Android", /iPhone/.test(await t(p, "#layer")) && /Android/.test(await t(p, "#layer"))); await p.keyboard.press("Escape");
  // Odznaka za test usuniętego Przewodnika: tylko u osoby, która ją już ma.
  const odz = async (prog) => { const m = await open({ prog, hash: "/profil" }); const x = await m.locator(".ux5-odznaki").evaluate((e) => ({ mistrz: /Mistrz Zdawalni/.test(e.textContent), gry: e.querySelector(".ux5-odz-gry .num")?.textContent })); await m.close(); return x; };
  const [bez, ma] = [await odz({}), await odz({ odznaki: { mistrz: 340 } })]; ok("odznaka „Mistrz Zdawalni” tylko u osoby, która ją ma", !bez.mistrz && ma.mistrz && ma.gry.startsWith("1/"), [bez, ma]);
  await idz(p, "/ustawienia", 900); const u = await t(p); ok("Ustawienia: grupa, język, motyw, profil nauki", ["Moja grupa", "Język strony", "Motyw", "Profil nauki"].every((x) => u.includes(x)), u.slice(0, 300));
  await idz(p, "/more", 700); await p.fill("#more-q", "przewodnik"); await p.waitForTimeout(300); ok("szukanie nie proponuje Przewodnika", !/Przewodnik/.test(await t(p, "#fn-sr")));
  for (const h of ["/wiecej", "/terminy", "/powtorki", "/sklep"]) { await idz(p, h, 600); ok(`stary adres #${h} działa`, !(await p.locator(".toast").count()) && (await t(p)).length > 40); }
  ok("Pomoc bez błędów", !p.errors.length, p.errors); await p.context().close();
};
await Promise.all([cz1().then(cz3), cz2().then(cz4)]);
// 5. Kontrast, dotyk, szerokość, EN: 360 i 1280, jasny i ciemny
const pomiar = (p) => p.evaluate(() => {
  const P = (c) => { const n = (c.match(/[\d.]+/g) || []).map(Number); return c.startsWith("color(") ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1] : n; };
  const L = (c) => { const a = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  const tek = [], male = [];
  for (const e of document.querySelectorAll("#main .ps-1, #main .ps-1 *, .bar *, #nav *")) {
    if (!e.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) || e.closest("[disabled], .vh, .cal, .pm")) continue; const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (e.matches("button, summary, a") && !e.closest(".foot-note, .cal-f, .cal-head, .bar-right") && r.height < 43.5) male.push([Math.round(r.height), e.innerText?.slice(0, 30)]);
    const s = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(" "); if (!s) continue;
    let q = e, bg = null; while (q) { const c = P(getComputedStyle(q).backgroundColor); if (c.length === 3 || c[3] > 0.5) { bg = c; break; } q = q.parentElement; }
    const a = L(P(getComputedStyle(e).color)), z = L(bg || [255, 255, 255]); tek.push([+((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)).toFixed(2), s.slice(0, 30)]);
  }
  const pl = /[ąćęłńóśźż]/i, polskie = []; const w = document.createTreeWalker(document.querySelector("#main"), NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (pl.test(n.data) && !n.parentElement.closest("[translate=no],[lang=pl],script,style") && n.parentElement.getClientRects().length) polskie.push(n.data.trim().replace(/Staś/g, "Stas").slice(0, 90));
  return { kontrast: tek.sort((x, y) => x[0] - y[0])[0], male, poziomo: document.documentElement.scrollWidth - innerWidth, polskie: polskie.filter((x) => pl.test(x) && !/^(\d+ )?zł|przełącz na polski/.test(x)) };
});
await Promise.all([["en", 360, "light"], ["pl", 360, "dark"], ["en", 1280, "dark"], ["pl", 1280, "light"]].map(async ([lang, w, motyw]) => {
  const p = await open({ lang, w, h: w > 900 ? 800 : 740, ls: { "skrot-green": motyw }, prog: { srs: { "K1:x1": [1, 1] }, done: { K1: 1 } } });
  for (const h of ["/more", "/review", "/terms", "/calendar"]) { await idz(p, h, 1300); const m = await pomiar(p); ok(`${h} ${lang} ${w} ${motyw}: kontrast ${m.kontrast?.[0]}, dotyk, szerokość${lang === "en" ? ", bez polskiego" : ""}`, m.kontrast?.[0] >= 4.5 && !m.male.length && m.poziomo <= 0 && (lang === "pl" || !m.polskie.length), m); }
  await p.context().close(); }));
await b.close(); process.exit(zle ? 1 : 0);
