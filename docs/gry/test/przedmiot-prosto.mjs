// Przedmiot prościej (4.12.2026, przedmiot-prosto.js): nowy ekran przedmiotu BM (działy, „Teraz”, Ściąga), lekcja od teorii,
// karty teorii z wykresem i suwakiem, pojęcie w oknie, rozgrzewka po teorii, wyłącznik ?prosto=0, konto bez dostępu, EN.
// Dane sztuczne (bez płatnych treści). Uruchom: python3 -m http.server <port> w repo, BASE=http://127.0.0.1:<port>/ node docs/gry/test/przedmiot-prosto.mjs
import { chromium, page, BASE } from "./lib.mjs";
const UID = "00000000-0000-4000-8000-000000000001", A = "analiza-matematyczna";
const tally = { ok: 0, no: 0 };
const ok = (name, cond, extra) => { if (cond) tally.ok++; else tally.no++; console.log(`${cond ? "✓" : "✗"} ${name}${!cond && extra !== undefined ? " " + JSON.stringify(extra).slice(0, 300) : ""}`); };
const T = (en, pl) => ({ en, pl });
const sec = (h) => ({ h, intuition: "Intuition " + h, body: "Body of " + h + ". Second sentence.", simple: "Prościej o " + h, check: { q: "Check " + h + "?", options: ["Yes", "No", "Maybe"], correct: 0, why: "Because." } });
const tresc = (n) => ({ v: 2, quiz: [], concepts: [{ term: "Slope", pl: "nachylenie", definition: "How steep a line is." }],
  lesson: { v2: 2, sections: [sec("A" + n), sec("B" + n)], prereq: n > 1 ? [{ q: "Warm-up " + n + "?", options: ["1", "2", "3"], correct: 0, why: "x", link: "L1" }] : [], formulas: ["\\(m=\\frac{\\Delta y}{\\Delta x}\\)"],
    exit: [{ q: "Exit?", options: ["a", "b", "c"], correct: 0, why: "y" }] } });
const lekcja = (o, nr, pl) => ({ subjectId: A, kind: "lesson", order: o, title: "Lesson " + o, v: 2, quizCount: 0, createdAt: o, krotko: T("Short " + o, pl), dzial: { nr, pl: "Dział " + nr + " test", en: "Unit " + nr + " test" } });
const G = { fn: "x^2", x: [0, 5], y: [0, 26], xt: [1, 2, 3, 4], yt: [10, 20], x0: 2, d: 4, opis: T("Parabola.", "Parabola.") };
const mc = { q: T("Pick one.", "Wybierz."), options: ["\\(4\\)", "\\(2\\)", "\\(8\\)"], correct: 0, not: [null, T("Small.", "Mało."), T("Big.", "Dużo.")], why: T("Slope 4.", "Nachylenie 4.") };
const ex = (g) => ({ k: "ex", t: T("Example", "Przykład"), kroki: [T("Step one.", "Krok jeden."), T("Step two.", "Krok dwa.")], wynik: T("Result.", "Wynik."), ...(g ? { g: { ...G, tryb: "kroki" }, hs: [1, 0] } : {}) });
const karty = { format: "zdawalni-karty-teorii", v: 1, mid: "L2", zagadnienia: [
  { id: "z1", zastepuje: [0], tytul: T("Main idea", "Główna myśl"), karty: [
    { k: "co", ico: "bulb", t: T("What is it?", "Co to jest?"), p: T("It is a [[slope|Slope]].", "To [[nachylenie|Slope]]."), g: { ...G, tryb: "styczna", rysuj: true } },
    { k: "poco", ico: "coin", t: T("Why?", "Po co?"), lista: [{ ico: "coin", ...T("Cost.", "Koszt.") }, { ico: "trend", ...T("Speed.", "Prędkość.") }], p: T("Change.", "Zmiana.") },
    { k: "jak", ico: "trend", t: T("How?", "Jak?"), p: T("Move Q.", "Przesuwaj Q."), g: { ...G, tryb: "anim", h0: 2, tri: true } },
    { k: "def", ico: "book", t: T("Definition", "Definicja"), wzor: "\\(f'(x)\\)", legenda: [{ kl: "rise", ...T("Rise.", "Wzrost.") }], dlaczego: T("Rise over run.", "Wzrost przez krok."), g: { ...G, tryb: "stoj", h: 1, tri: true } },
    ex(true), ex(false),
    { k: "zap", ico: "star", t: T("Remember", "Zapamiętaj"), lista: [T("One.", "Jeden."), T("Two.", "Dwa.")], blad: T("Mistake.", "Błąd.") }], sprawdz: mc },
  { id: "z2", zastepuje: [1], tytul: T("Second idea", "Druga myśl"), karty: [
    { k: "co", t: T("What?", "Co?"), p: T("Short.", "Krótko.") },
    { k: "jak", t: T("Look", "Patrz"), p: T("Move the point.", "Przesuwaj punkt."), g: { ...G, tryb: "punkt", zakres: [0.5, 4.5], styczna: true, v: [0, 0.5] } },
    ex(false)], sprawdz: mc }] };
// Schematy (5.12.2026): lekcja L3 bez wzorów – proces, porównanie, definicja słowna, drzewo, macierz.
const S = {
  proces: { tryb: "proces", przypadek: T("A driver", "Kierowca"), kroki: [{ kl: "run", t: T("Hypothesis", "Hipoteza"), w: T("a driver", "kierowca") }, { kl: "rise", t: T("Disposition", "Dyspozycja"), w: T("max 50", "max 50") }, { kl: "lim", t: T("Sanction", "Sankcja"), w: T("a fine", "mandat") }], opis: T("Norm.", "Norma.") },
  por: { tryb: "porownanie", kolumny: [T("Mandatory", "Bezwzględna"), T("Dispositive", "Względna")], wiersze: [{ t: T("Change?", "Zmiana?"), w: [T("no", "nie"), T("yes", "tak")] }, { t: T("Example", "Przykład"), w: [T("notary", "notariusz"), T("place of payment", "miejsce zapłaty")] }], przypadek: T("Delivery clause", "Klauzula o dostawie"), cel: 1, opis: T("Compare.", "Porównanie.") },
  drzewo: { tryb: "drzewo", przypadek: T("Carriage claim", "Roszczenie z przewozu"), pytania: [{ q: T("Different rank?", "Różna ranga?"), wyjscie: "tak", wynik: T("lex superior", "lex superior") }, { q: T("Special rule?", "Przepis szczególny?"), wyjscie: "tak", wynik: T("lex specialis", "lex specialis") }], koniec: T("lex posterior", "lex posterior"), odpowiedzi: ["nie", "tak"], opis: T("Tree.", "Drzewo.") },
  mac: { tryb: "macierz", przypadek: T("Residents", "Mieszkańcy"), osie: { x: T("Interest", "Zainteresowanie"), y: T("Power", "Wpływ") }, cwiartki: [T("Monitor", "Obserwuj"), T("Keep informed", "Informuj"), T("Keep satisfied", "Dbaj"), T("Manage closely", "Zarządzaj blisko")].map((t) => ({ t })), droga: [[0.7, 0.15], [0.9, 0.9]], opis: T("Grid.", "Siatka.") },
};
const exS = (g) => ({ k: "ex", t: T("Example", "Przykład"), kroki: [T("Step one.", "Krok jeden."), T("Step two.", "Krok dwa.")], wynik: T("Result.", "Wynik."), g, hs: [0.5, 1] });
const kartyS = { format: "zdawalni-karty-teorii", v: 1, mid: "L3", zagadnienia: [
  { id: "z1", zastepuje: [0], tytul: T("Norm", "Norma"), karty: [
    { k: "co", ico: "bulb", t: T("What is a norm?", "Co to jest norma?"), p: T("A rule.", "Reguła."), g: { ...S.proces, rysuj: true } },
    { k: "poco", ico: "coin", t: T("Why?", "Po co?"), lista: [T("Contracts.", "Umowy."), T("Risk.", "Ryzyko.")], p: T("Rules.", "Reguły.") },
    { k: "jak", ico: "play", t: T("How?", "Jak?"), p: T("Compare.", "Porównaj."), g: S.por },
    { k: "def", ico: "book", t: T("Definition", "Definicja"), regula: [{ kl: "run", ...T("If this,", "Jeżeli to,") }, { kl: "rise", ...T("then that.", "to tamto.") }], legenda: [{ kl: "run", ...T("Hypothesis.", "Hipoteza.") }], dlaczego: T("Because.", "Bo tak.") },
    exS(S.drzewo), exS(S.mac),
    { k: "zap", ico: "star", t: T("Remember", "Zapamiętaj"), lista: [T("One.", "Jeden."), T("Two.", "Dwa.")], blad: T("Mistake.", "Błąd.") }], sprawdz: mc },
  { id: "z2", zastepuje: [1], tytul: T("Tree", "Drzewo"), karty: [
    { k: "co", t: T("What?", "Co?"), p: T("Short.", "Krótko.") }, { k: "jak", t: T("Look", "Patrz"), p: T("Walk down.", "Idź w dół."), g: S.drzewo }, exS(S.mac)], sprawdz: mc }] };
const docs = {
  materials: { L1: lekcja(1, 1, "Funkcje test"), L2: { ...lekcja(2, 2, "Pochodna test"), karty: 1 }, L3: { ...lekcja(3, 2, "Ekstrema test"), karty: 1 }, L4: lekcja(4, 3, "Całki test") },
  materialContent: { L1: tresc(1), L2: tresc(2), L3: tresc(3), L4: tresc(4) },
  materialSimple: { "L2~karty": karty, "L3~karty": kartyS },
};
const prog = { [UID]: { done: { L1: true }, lp: { L1: { stars: 2 } } } };
const LS = { "mock-docs": JSON.stringify(docs), "mock-progress": JSON.stringify(prog), "bm-tk-lang": "en", "bm-prosto": "1" };
const b = await chromium.launch();
const open = async (o = {}) => {
  const p = await page(b, { konto: o.konto || "platne", w: o.w || 390, h: 844, lang: o.lang || "pl", ls: { ...LS, ...(o.ls || {}) }, ctx: o.ctx || {} });
  await p.goto(BASE + "index.html" + (o.q || "") + "#" + (o.hash || "/subject/" + A + "/cwiczenia")); await p.waitForTimeout(o.wait || 2500);
  // Sprawdzenia lekcji z pełną teorią (przedmiot bez kursu „od zera”); lekcję z ćwiczeniami sprawdza lekcja-cwiczenia.mjs.
  if (o.teoria) { await p.evaluate(() => { window.ZD_KURS.dzis = () => null; window.ZD_APP.render(); }); await p.waitForTimeout(500); }
  return p;
};
const szer = (p) => p.evaluate(() => document.documentElement.scrollWidth);

// 1. Ekran przedmiotu (etap 3 sprzedaży): pas z datą i jednym przyciskiem, trzy zakładki, lekcje po działach
const zakl = (p, n) => p.locator(".ps-tabs [role=tab]", { hasText: n });
{
  const p = await open({ teoria: true });
  ok("nowy ekran przedmiotu: pas, trzy zakładki, działy", await p.locator(".ps-pas").count() === 1 && (await p.locator(".ps-tabs [role=tab]").allTextContents()).join("|") === "Nauka|Ściąga|Zaliczenie" && await p.locator(".ps-kurs").count() === 1);
  ok("pas: nazwa, data w jednym zdaniu i jeden zielony przycisk z numerem lekcji", (await p.locator(".ps-h1").textContent()) === "Analiza matematyczna" && /Egzamin|Zaliczenie|Kolokwium|Data zaliczenia/.test(await p.locator(".ps-pod p").textContent()) && (await p.locator("#main .btn.primary").allTextContents()).join("|") === "Zacznij lekcję 2", await p.locator(".ps-pas").textContent());
  ok("trzy działy z nazwami z danych", (await p.locator(".ps-kurs > .ps-dz:not(.ps-mat) > summary > b").allTextContents()).join("|") === "Dział 1 test|Dział 2 test|Dział 3 test");
  const otw = await p.locator(".ps-kurs > .ps-dz").evaluateAll((d) => d.map((x) => x.open));
  ok("otwarty tylko bieżący dział (2)", otw[1] === true && otw[0] === false && otw[2] === false, otw);
  ok("zwinięty dział: ile lekcji albo „zrobione”", (await p.locator(".ps-kurs > .ps-dz > summary .ps-ile").allTextContents()).join("|").startsWith("zrobione|") && /1 lekcja/.test(await p.locator(".ps-kurs > .ps-dz").nth(2).locator(".ps-ile").textContent()));
  ok("bieżąca lekcja oznaczona, zrobiona z ptaszkiem", await p.locator(".ps-lek .teraz [aria-current=step]").count() === 1 && await p.locator(".ps-lek .ok").count() === 1);
  ok("bez poziomego przewijania (390 px)", await szer(p) <= 390, await szer(p));
  await zakl(p, "Nauka").focus(); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(900);
  ok("strzałka w prawo przechodzi do Ściągi i zostawia fokus na zakładce", await p.evaluate(() => document.activeElement.id === "ps-t-sciaga" && document.activeElement.getAttribute("aria-selected") === "true"));
  // Ściąga: szukanie po polsku znajduje pojęcie
  await p.waitForTimeout(800); await p.locator(".pp-sc input").fill("nachylenie"); await p.waitForTimeout(700);
  ok("Ściąga: „nachylenie” znajduje Slope", /Slope/.test(await p.locator(".pp-sc-wynik").textContent()));
  ok("Ściąga: bez powtórzonych pojęć", await p.locator(".pp-sc-wynik .pp-poj").count() === 1, await p.locator(".pp-sc-wynik .pp-poj").count());
  // Ściąga: druk (8.12) – wszystkie działy rozwinięte, na papierze tylko ściąga, po wydruku wszystko wraca
  await p.locator(".pp-sc input").fill(""); await p.waitForTimeout(500);
  const przed = await p.locator(".pp-sc-u").evaluateAll((d) => d.map((x) => x.open));
  await p.evaluate(() => { window.__druk = null; window.print = () => { window.__druk = { kl: document.documentElement.classList.contains("pp-druk"), otw: [...document.querySelectorAll(".pp-druk-box details.pp-sc-u")].map((d) => d.open), poj: [...document.querySelectorAll(".pp-druk-box details.pp-poj")].map((d) => d.open) }; }; });
  await p.locator(".pp-sc-druk").click();
  const dr = await p.evaluate(() => window.__druk);
  ok("Ściąga: Drukuj rozwija wszystkie działy i definicje pojęć", dr?.kl && dr.otw.length === przed.length && dr.otw.every(Boolean) && dr.poj.length > 0 && dr.poj.every(Boolean), dr);
  await p.emulateMedia({ media: "print" });
  ok("Ściąga: na wydruku tylko ściąga", await p.evaluate(() => [...document.body.children].filter((x) => getComputedStyle(x).display !== "none").map((x) => x.className).join("|")) === "pp-druk-box");
  if (process.env.PDF) await p.pdf({ path: process.env.PDF, format: "A4", margin: { top: "10mm", bottom: "10mm", left: "10mm", right: "10mm" } });
  await p.emulateMedia({ media: "screen" });
  await p.evaluate(() => dispatchEvent(new Event("afterprint")));
  ok("Ściąga: po wydruku działy jak przedtem i ściąga na miejscu", JSON.stringify(await p.locator(".pp-sc .pp-sc-u").evaluateAll((d) => d.map((x) => x.open))) === JSON.stringify(przed) && !(await p.locator(".pp-druk-box").count()));
  ok("ekran przedmiotu bez błędów w konsoli", !p.errors.length, p.errors);
  await p.context().close();
}
// Ściąga A4 (29.12, sciaga-a4.js): nazwa, „Drukuj” i „Pobierz”, kartki, na papierze same kartki; konto bez dostępu bez kartek
{
  const sc = { format: "zdawalni-sciaga", v: 1, kartek: 2, pdf: 2, html: [1, 2].map((n) => `<article class="a4 s${n}"><header><h1>Test</h1><span>${n}. Strona</span></header><div class="siatka"><section class="k"><h2>Karta ${n} <small>Card</small></h2><p class="def" onclick="window.__zle=1">Definicja.</p><script>window.__zle=1<\/script></section></div></article>`).join("") };
  const b64 = Buffer.from("%PDF-1.4 test ściągi").toString("base64");
  const zA4 = JSON.stringify({ ...docs, materialSimple: { ...docs.materialSimple, ["sciaga~" + A]: sc, [`sciaga~${A}~pdf1`]: { b64: b64.slice(0, 10) }, [`sciaga~${A}~pdf2`]: { b64: b64.slice(10) } } });
  const p = await open({ ls: { "mock-docs": zA4 }, ctx: { acceptDownloads: true } });
  await zakl(p, "Ściąga").click(); await p.waitForSelector(".sa4"); await p.waitForTimeout(500);
  ok("Ściąga A4: nazwa przedmiotu i liczba kartek", /^Ściąga: Analiza matematyczna$/.test(await p.locator(".sa4-h").textContent()) && /2 kartkach A4/.test(await p.locator(".sa4-pod").textContent()));
  ok("Ściąga A4: dwa przyciski, jeden zielony", (await p.locator(".sa4-btn button").allTextContents()).join("|") === "Drukuj|Pobierz" && (await p.locator("#main .btn.primary").allTextContents()).join("|") === "Drukuj");
  ok("Ściąga A4: kartki w jednej kolumnie na telefonie, bez skryptów z treści", await p.evaluate(() => { const r = document.querySelector(".sa4-kartki").shadowRoot; return r.querySelectorAll(".a4").length === 2 && !!r.querySelector(".waski") && !r.querySelector("script, [onclick]") && !window.__zle; }) && await szer(p) <= 390);
  const [dl] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Pobierz" }).click()]);
  ok("Ściąga A4: Pobierz składa PDF z części", dl.suggestedFilename() === `sciaga-${A}.pdf` && Buffer.concat(await (await dl.createReadStream()).toArray()).toString() === "%PDF-1.4 test ściągi");
  await p.evaluate(() => { window.print = () => { window.__druk = 1; }; }); await p.getByRole("button", { name: "Drukuj" }).click(); await p.waitForFunction(() => window.__druk);
  await p.emulateMedia({ media: "print" });
  ok("Ściąga A4: na papierze kartka A4, nie układ z telefonu", await p.evaluate(() => { const r = document.querySelector(".pp-druk-box .sa4-kartki").shadowRoot; return !r.querySelector(".waski") && Math.round(r.querySelector(".a4").getBoundingClientRect().width) === 794; }));
  await p.evaluate(() => window.ZD_APP.render());
  ok("Ściąga A4: przerysowanie strony nie wyjmuje kartek z druku", await p.locator(".pp-druk-box .sa4-kartki").count() === 1);
  await p.emulateMedia({ media: "screen" }); await p.evaluate(() => dispatchEvent(new Event("afterprint")));
  ok("Ściąga A4: po wydruku wraca na stronę", await p.locator(".sa4 > .sa4-kartki").count() === 1 && !(await p.locator(".pp-druk-box").count()));
  await p.locator(".sa4-lista > summary").click(); await p.waitForSelector(".sa4-lista .pp-sc input");
  await p.locator(".sa4-lista .pp-sc input").fill("nachylenie"); await p.waitForTimeout(400);
  ok("Ściąga A4: szukanie pojęć pod kartkami", /Slope/.test(await p.locator(".pp-sc-wynik").textContent()));
  ok("Ściąga A4: bez błędów w konsoli", !p.errors.length, p.errors);
  await p.context().close();
  const stara = await open({ hash: "/cheat/" + A, ls: { "mock-docs": zA4 } });
  await stara.waitForSelector(".sa4", { timeout: 6000 }).catch(() => {});
  ok("Ściąga A4: także pod dawnym adresem ściągawki", await stara.locator(".sa4-btn button").count() === 2 && !(await stara.locator(".cheat-page").count()) && await szer(stara) <= 390);
  await stara.context().close();
  const en = await open({ lang: "en", ls: { "mock-docs": zA4 } });
  await zakl(en, "Cheat sheet").click(); await en.waitForSelector(".sa4"); await en.waitForTimeout(400);
  ok("Ściąga A4: EN", (await en.locator(".sa4-btn button").allTextContents()).join("|") === "Print|Download" && /The whole subject on 2 A4 pages/.test(await en.locator(".sa4-pod").textContent()), await en.locator(".sa4").textContent());
  await en.context().close();
  const bez = await open({ konto: "darmowe", ls: { "mock-docs": zA4 } });
  await zakl(bez, "Ściąga").click(); await bez.waitForTimeout(500);
  ok("Ściąga A4: bez dostępu nie ma kartek", !(await bez.locator(".sa4").count()) && /pełnym dostępie/.test(await bez.locator("#ps-panel").textContent()));
  await bez.context().close();
}
// 2. Lekcja: etapy, teoria najpierw, „Przyda się…”, karty teorii, suwak, pojęcie w oknie, rozgrzewka po teorii
{
  const p = await open({ teoria: true, hash: "/material/L2" });
  await p.waitForSelector(".ps-lek li", { timeout: 10000 }).catch(() => {});
  const cz = await p.locator(".ps-kroki b").allTextContents();
  ok("ekran lekcji: kroki Zrozum, Poćwicz, Sprawdź się", cz.join("|") === "Zrozum|Poćwicz|Sprawdź się", cz);
  ok("ekran lekcji: ściąga, fiszki i quiz zwinięte w „Dodatkach”", !(await p.locator(".ps-dod").evaluate((d) => d.open)) && (await p.locator(".ps-lista b").allTextContents()).join("|").startsWith("Ściąga z tej lekcji|Fiszki|Quiz|"));
  ok("„Przyda się z wcześniejszych lekcji” z lekcją 1", /Short 1|Funkcje test/.test(await p.locator(".ps-pre").textContent()));
  ok("jeden przycisk „Zacznij lekcję”", (await p.locator("#main .btn.primary").allTextContents()).join("|") === "Zacznij lekcję");
  await p.locator(".ps-btn").click(); await p.waitForTimeout(1200);
  ok("pierwsza karta to „What is it?” z wykresem", (await p.locator(".lp-card h2").textContent()) === "What is it?" && await p.locator(".lp-card .pp-wyk").count() === 1);
  await p.locator(".pp-term").first().click(); await p.waitForTimeout(600);
  ok("pojęcie otwiera definicję w oknie", /How steep a line is/.test(await p.locator("#layer").textContent()));
  await p.keyboard.press("Escape"); await p.waitForTimeout(400);
  ok("jeden link języka: „Po polsku”", (await p.locator(".pp-jez").textContent()) === "Po polsku" && await p.locator(".pp-lang").count() === 0);
  ok("karta po angielsku ma angielskie przyciski", (await p.locator(".lp-cta").textContent()) === "Next" && /I don.t get it/.test(await p.locator(".lp-help").textContent()));
  await p.locator(".pp-jez").click(); await p.waitForTimeout(400);
  ok("link „Po polsku” zmienia kartę", (await p.locator(".lp-card h2").textContent()) === "Co to jest?");
  await p.locator(".pp-jez", { hasText: "English" }).click(); await p.waitForTimeout(300);
  for (let i = 0; i < 2; i++) { await p.locator(".lp-cta").click(); await p.waitForTimeout(800); }
  await p.waitForTimeout(3400);
  ok("„How?”: animacja kończy na stycznej (nachylenie 4)", /tangent: slope 4/.test(await p.locator(".pp-odczyt").textContent()), await p.locator(".pp-odczyt").textContent());
  await p.locator(".pp-suwak").fill("50"); await p.waitForTimeout(200);
  ok("suwak: h = 1 → nachylenie siecznej 5", /h = 1\.00 → secant slope 5\.00/.test(await p.locator(".pp-odczyt").textContent()), await p.locator(".pp-odczyt").textContent());
  ok("„Nie rozumiem” na karcie teorii (prostsze wyjaśnienie)", !(await p.locator(".lp-help").isHidden()));
  ok("lekcja bez błędów w konsoli", !p.errors.length, p.errors);
  // rozgrzewka po teorii: w talii przed treningiem, nie na początku
  const kol = await p.evaluate(() => { const Z = window.ZD_APP, m = Z.S.materials.find((x) => x.id === "L2"); const d = window.ZD_PROSTO.talia(m, Z.S.content.L2); return d.bites.map((x) => x.kind + ":" + x.cards.filter((c) => /^w-/.test(c.id)).length); });
  ok("rozgrzewka nie przed teorią, tylko w treningu", kol[0].startsWith("sec:0") && kol.some((x) => /^practice:[1-9]/.test(x)), kol);
  await p.context().close();
}
// 2a. Lekcja jednym ciągiem (29.12.2026): wybór z listy otwiera karty, nad kartami krok, po zamknięciu ekran lekcji, zrobiona lekcja prowadzi dalej
{
  const p = await open({ teoria: true }), wiersz = (n) => p.locator(".ps-kurs .ps-lek .ps-l", { hasText: n });
  await wiersz("Pochodna test").click(); await p.waitForSelector(".lp", { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(500);
  ok("wybór lekcji z listy od razu otwiera karty", await p.locator(".lp .lp-card").count() === 1);
  ok("nad kartami: krok i co zrobić", /^Krok 1 z 3: Zrozum/.test(await p.locator(".ps-krok").textContent()), await p.locator(".ps-krok").textContent());
  ok("karty: bez poziomego przewijania (390 px)", await szer(p) <= 390, await szer(p));
  await p.goBack(); await p.waitForTimeout(900);
  ok("„wstecz” zamyka karty i zostawia ekran lekcji", await p.locator(".lp").count() === 0 && await p.locator(".ps-kroki").count() === 1);
  await p.locator(".ps-kroki .ps-l").nth(2).click(); await p.waitForTimeout(700);
  ok("krok 3 z ekranu lekcji", /^Krok 3 z 3: Sprawdź się/.test(await p.locator(".ps-krok").textContent()), await p.locator(".ps-krok").textContent());
  await p.locator(".lp-x").click(); await p.waitForTimeout(700);
  await p.goBack(); await p.waitForSelector(".ps-kurs"); await p.waitForTimeout(500);
  ok("„wstecz” z ekranu lekcji wraca do przedmiotu, karty nie otwierają się same", await p.locator(".lp").count() === 0);
  await p.locator(".ps-dz > summary").first().click(); await wiersz("Funkcje test").click(); await p.waitForTimeout(1200);
  ok("zrobiona lekcja: zostaje jej ekran, powtórka rozwinięta", await p.locator(".lp").count() === 0 && await p.locator(".ps-dod").evaluate((d) => d.open));
  ok("zrobiona lekcja: przycisk „Następna lekcja”", (await p.locator(".ps-btn").textContent()) === "Następna lekcja");
  await p.locator(".ps-btn").click(); await p.waitForSelector(".lp", { timeout: 8000 }).catch(() => {});
  ok("„Następna lekcja” otwiera karty następnej", await p.locator(".lp").count() === 1 && (await p.locator(".ps-h1").textContent()) === "Pochodna test");
  ok("lekcja jednym ciągiem bez błędów w konsoli", !p.errors.length, p.errors);
  await p.context().close();
}
// 2a-bis. Miejsce w lekcji na koncie (29.12.2026): drugie urządzenie = nowa przeglądarka z tym samym postępem z „bazy”
{
  const baza = (p) => p.evaluate((u) => JSON.parse(localStorage.getItem("mock-progress") || "{}")[u], UID);
  const drugie = async (lp) => { const p = await open({ teoria: true, hash: "/material/L2", ls: { "mock-progress": JSON.stringify({ [UID]: { ...prog[UID], lp } }) } }); await p.waitForSelector(".ps-kroki", { timeout: 10000 }).catch(() => {}); return p; };
  const gdzie = (p) => p.evaluate(() => { const { st, deck } = window.ZD_APP.LP; return [deck.bites[st.bite].id, st.idx, Object.keys(st.done).join()]; });
  const p = await open({ teoria: true, hash: "/material/L2" }); await p.waitForSelector(".ps-btn");
  await p.locator(".ps-btn").click(); await p.waitForTimeout(700); await p.locator(".lp-x").click(); await p.waitForTimeout(3200);
  ok("samo otwarcie lekcji nie zapisuje miejsca na koncie", !(await baza(p)).lp.L2, (await baza(p)).lp);
  await p.locator(".ps-btn").click(); await p.waitForTimeout(700);
  await p.evaluate(() => { const { st, deck } = window.ZD_APP.LP; st.done[deck.bites[0].id] = Date.now(); st.bite = 1; st.idx = 2; }); // pierwsza część zrobiona, druga karta drugiej
  await p.locator(".lp-x").click(); await p.waitForTimeout(3200);
  const lp = (await baza(p)).lp;
  ok("zamknięcie lekcji zapisuje miejsce na koncie", lp.L2?.p?.b === "tk2" && lp.L2.p.i === 2 && lp.L2.p.d.join() === "tk1", lp);
  ok("miejsce na koncie: bez błędów w konsoli", !p.errors.length, p.errors);
  await p.context().close();
  const q = await drugie(lp);
  ok("drugie urządzenie: „Wróć do lekcji”", (await q.locator(".ps-btn").textContent()) === "Wróć do lekcji", await q.locator(".ps-btn").textContent());
  await q.locator(".ps-btn").click(); await q.waitForTimeout(900);
  ok("drugie urządzenie: ta sama część i karta", (await gdzie(q)).join("|") === "tk2|2|tk1", await gdzie(q));
  ok("drugie urządzenie: bez błędów w konsoli", !q.errors.length, q.errors);
  // Strona znika z ekranu (telefon do kieszeni): zapis od razu, bez zamykania lekcji
  await q.locator(".lp-cta").click(); await q.waitForTimeout(700);
  await q.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }); await q.waitForTimeout(300);
  ok("schowanie strony zapisuje miejsce od razu", (await baza(q)).lp.L2.p.i === 3, (await baza(q)).lp.L2.p);
  await q.context().close();
  // Lekcja zaczęta przed zmianą: na koncie tylko liczba zrobionych części
  const s = await drugie({ ...prog[UID].lp, L2: { b: [2, 4] } });
  ok("stary zapis „2 z 4 części”: krok Zrozum zrobiony, dalej Poćwicz", await s.locator(".ps-kroki li.ok").count() === 1 && /Poćwicz/.test(await s.locator(".ps-kroki .teraz").textContent()), await s.locator(".ps-kroki").textContent());
  await s.locator(".ps-btn").click(); await s.waitForTimeout(900);
  ok("stary zapis: lekcja otwiera krok 2", /^Krok 2 z 3/.test(await s.locator(".ps-krok").textContent()), await s.locator(".ps-krok").textContent());
  await s.context().close();
}
// 2b. Schematy: walidator bez uwag, „Co to jest?” w stanie końcowym, „Jak to działa?” prowadzi przypadek, suwak cofa
{
  const p = await open({ teoria: true, hash: "/material/L3", ls: { "bm-tk-lang": "pl" } });
  ok("schematy: karty L3 bez uwag walidatora", (await p.evaluate((d) => window.ZD_PROSTO.waliduj(d, null), kartyS)).length === 0, await p.evaluate((d) => window.ZD_PROSTO.waliduj(d, null), kartyS));
  await p.waitForSelector(".ps-btn", { timeout: 10000 }).catch(() => {});
  await p.locator(".ps-btn").click(); await p.waitForTimeout(1200);
  ok("proces na „Co to jest?”: wszystkie kroki zapalone, kolory kroków", await p.locator(".lp-card .pp-krok.on").count() === 3 && await p.locator(".lp-card .pp-k-rise").count() === 1);
  for (let i = 0; i < 2; i++) { await p.locator(".lp-cta").click(); await p.waitForTimeout(800); }
  await p.waitForTimeout(3400);
  ok("porównanie: przypadek trafia do kolumny „Względna”", /→ Względna/.test(await p.locator(".pp-celk").textContent()) && await p.locator(".pp-traf").count() === 3);
  await p.locator(".pp-suwak").fill("0"); await p.waitForTimeout(200);
  ok("porównanie: suwak na 0 chowa wiersze i przypadek", await p.locator(".pp-por-r.on").count() === 0 && (await p.locator(".pp-celk").textContent()) === "");
  await p.locator(".lp-cta").click(); await p.waitForTimeout(800);
  ok("definicja słowna: dwie części w kolorach", await p.locator(".pp-regula .pp-r-run").count() === 1 && await p.locator(".pp-regula .pp-r-rise").count() === 1);
  ok("schematy bez poziomego przewijania (390 px)", await szer(p) <= 390, await szer(p));
  const r = await p.evaluate((S) => {
    const out = {}, Z = window.ZD_PROSTO;
    const d = Z.schemat(S.drzewo); document.body.append(d.el); out.drzewo = [d.set(1).map((x) => x.textContent ?? x).join(""), d.el.querySelectorAll(".pp-pyt.on").length, d.el.querySelector(".pp-traf .pp-q")?.textContent];
    d.set(0.34); out.drzewo1 = d.el.querySelector(".pp-odp").textContent;
    const m = Z.schemat(S.mac); document.body.append(m.el); out.mac0 = m.set(0).map((x) => x.textContent ?? x).join(""); out.mac1 = m.set(1).map((x) => x.textContent ?? x).join("");
    return out;
  }, S);
  ok("drzewo: przypadek dochodzi do lex specialis przez 2 pytania", /lex specialis/.test(r.drzewo[0]) && r.drzewo[1] === 2 && r.drzewo[2] === "Przepis szczególny?", r);
  ok("drzewo: po pierwszym kroku odpowiedź „nie”", r.drzewo1 === "nie", r);
  ok("macierz: start w „Informuj”, koniec w „Zarządzaj blisko”", /Informuj/.test(r.mac0) && /Zarządzaj blisko/.test(r.mac1), r);
  ok("schematy bez błędów w konsoli", !p.errors.length, p.errors);
  await p.context().close();
}
// 3. Wyłącznik, konto bez dostępu, angielski interfejs, komputer
{
  const p = await open({ q: "?prosto=0" });
  ok("?prosto=0: stary ekran przedmiotu", await p.locator(".ps-kurs").count() === 0 && await p.locator(".subj-tabs").count() === 1);
  await p.context().close();
  const bezNaz = JSON.parse(JSON.stringify(docs)); for (const m of Object.values(bezNaz.materials)) delete m.dzial;
  const s1 = await open({ ls: { "bm-prosto": "" } });
  ok("bez wyłącznika: lekcje z działami z paczki → nowy wygląd", await s1.locator(".ps-kurs").count() === 1);
  await s1.context().close();
  const s3 = await open({ ls: { "bm-prosto": "", "mock-docs": JSON.stringify(bezNaz) } });
  ok("lekcje z kartami, ale bez działów → też nowy wygląd", await s3.locator(".ps-kurs").count() === 1);
  await s3.context().close();
  for (const m of Object.values(bezNaz.materials)) delete m.karty;
  const s2 = await open({ ls: { "bm-prosto": "", "mock-docs": JSON.stringify(bezNaz) } });
  ok("przed wgraniem paczki (lekcje bez działów i kart) → stary wygląd", await s2.locator(".ps-kurs").count() === 0 && await s2.locator(".subj-tabs").count() === 1);
  await s2.context().close();
  const d = await open({ konto: "darmowe" });
  ok("konto bez dostępu: jeden przycisk próby albo odblokowania, nie „wszystko zrobione”", /^(Zacznij 3 dni za darmo|Odblokuj wszystkie lekcje)$/.test((await d.locator("#main .btn.primary").allTextContents()).join("|")), await d.locator("#main .btn.primary").allTextContents());
  await d.context().close();
  const e = await open({ lang: "en" });
  ok("EN: zakładki po angielsku", (await e.locator(".ps-tabs [role=tab]").allTextContents()).join("|") === "Study|Cheat sheet|Assessment", await e.locator(".ps-tabs").textContent());
  ok("EN: „Start lesson 2”", (await e.locator(".ps-btn").textContent()) === "Start lesson 2", await e.locator(".ps-btn").textContent());
  await e.context().close();
  const w = await open({ w: 1280 });
  ok("komputer 1280 px: bez poziomego przewijania", await szer(w) <= 1280);
  await w.context().close();
}
// 4. Przed wdrożeniem schematów (7.12.2026): telefony 360 i 375 px, karty i interfejs EN, cele dotyku, nazwy przycisków,
// kontrast tekstu w jasnym i ciemnym motywie, ograniczony ruch. Karty pierwszego zagadnienia L3 po kolei.
{
  const zbadaj = (S0) => {
    const karty = [...document.querySelectorAll(".lp-card")].filter((e) => e.getClientRects().length);
    const suwSch = karty.filter((k) => k.querySelector(".pp-sch")).map((k) => k.querySelector(".pp-suwak")?.value).filter(Boolean);
    // stan początkowy wszystkich schematów (pierwsza klatka animacji albo suwak cofnięty na początek)
    if (S0 && karty[0]) for (const g of Object.values(S0)) { const s = window.ZD_PROSTO.schemat(g); s.set(0); karty[0].append(s.el); }
    const kol = (s) => { const n = (s.match(/[\d.]+/g) || []).map(Number); if (/^color\(srgb/.test(s)) for (let i = 0; i < 3; i++) n[i] *= 255; return n.length >= 3 && /^(rgb|color\(srgb)/.test(s) ? [n[0], n[1], n[2], n[3] ?? 1] : null; };
    const lum = (c) => c.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0);
    const nad = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3]));
    const tlo = (el) => { const w = []; for (let e = el; e; e = e.parentElement) w.push(kol(getComputedStyle(e).backgroundColor) || [0, 0, 0, 0]); return w.reverse().reduce((c, x) => nad(x, c), [255, 255, 255]); };
    const prz = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
    const ia = karty.flatMap((k) => [...k.querySelectorAll("button, a[href], input, select, summary, [role=button]")]).filter((e) => e.getClientRects().length);
    const nazwa = (e) => (e.getAttribute("aria-label") || e.getAttribute("title") || e.textContent || [...(e.labels || [])].map((l) => l.textContent).join(" ")).trim();
    const kontrast = [];
    for (const el of karty.flatMap((k) => [k, ...k.querySelectorAll("*")])) {
      if (el.closest("svg, mjx-container") || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !el.getClientRects().length) continue;
      const s = getComputedStyle(el), c = kol(s.color); if (!c || s.visibility === "hidden") continue;
      const bg = tlo(el), op = prz(el); if (op < 0.1) continue; // schowane (np. wiersze porównania przed startem)
      const tx = nad([...c.slice(0, 3), c[3] * op], bg);
      const [j, d] = [lum(tx), lum(bg)].sort((a, b) => b - a), r = (j + 0.05) / (d + 0.05), px = parseFloat(s.fontSize);
      if (r < (px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5)) kontrast.push(el.textContent.trim().slice(0, 30) + " " + r.toFixed(2));
    }
    return {
      male: ia.filter((e) => getComputedStyle(e).display !== "inline").map((e) => { const r = e.getBoundingClientRect(); return `${e.className || e.tagName} ${Math.round(r.width)}×${Math.round(r.height)}`; }).filter((x) => x.split(" ").pop().split("×").some((v) => v < 44)),
      bezNazwy: ia.filter((e) => !nazwa(e)).map((e) => e.outerHTML.slice(0, 120)),
      kontrast,
      suwSch,
      tekst: karty.map((k) => k.innerText + " " + [...k.querySelectorAll("[aria-label]")].map((e) => e.getAttribute("aria-label")).join(" ")).join(" "),
    };
  };
  const przejdz = async (o = {}) => {
    const p = await open({ teoria: true, hash: "/material/L3", ...o, ls: { "bm-tk-lang": "pl", ...(o.ls || {}) } });
    await p.waitForSelector(".ps-btn", { timeout: 10000 }).catch(() => {});
    await p.locator(".ps-btn").click(); await p.waitForTimeout(1200);
    const w = [];
    for (let i = 0; i < 7; i++) {
      await p.waitForTimeout(3000); // koniec animacji na kartach „Jak to działa?”
      w.push({ szer: await szer(p), ...(await p.evaluate(zbadaj)) });
      if (i < 6) { await p.locator(".lp-cta").click(); await p.waitForTimeout(600); }
    }
    w.push({ szer: await szer(p), ...(await p.evaluate(zbadaj, S)) });
    const errors = p.errors; await p.context().close();
    return { szer: Math.max(...w.map((x) => x.szer)), male: [...new Set(w.flatMap((x) => x.male))], bezNazwy: w.flatMap((x) => x.bezNazwy), kontrast: [...new Set(w.flatMap((x) => x.kontrast))], tekst: w.map((x) => x.tekst).join(" "), suwSch: w.flatMap((x) => x.suwSch), errors };
  };
  for (const w of [360, 375]) {
    const r = await przejdz({ w });
    ok(`schematy ${w} px: bez poziomego przewijania na 7 kartach`, r.szer <= w, r.szer);
    ok(`schematy ${w} px: cele dotyku co najmniej 44 px`, !r.male.length, r.male);
    ok(`schematy ${w} px: każdy przycisk i suwak ma nazwę`, !r.bezNazwy.length, r.bezNazwy);
    ok(`schematy ${w} px: kontrast tekstu co najmniej 4,5:1 (także w stanie początkowym)`, !r.kontrast.length, r.kontrast);
    ok(`schematy ${w} px: bez błędów w konsoli`, !r.errors.length, r.errors);
  }
  const en = await przejdz({ lang: "en", ls: { "bm-tk-lang": "en" } }), pl = /\S*[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]\S*|\b(tak|nie|Krok|Odtwórz|Przypadek)\b/g;
  ok("EN: karty ze schematami bez polskich napisów", !en.tekst.match(pl), en.tekst.match(pl));
  const ciemny = await przejdz({ ls: { "skrot-green": "dark" } });
  ok("ciemny motyw: kontrast tekstu na schematach co najmniej 4,5:1 (także w stanie początkowym)", !ciemny.kontrast.length, ciemny.kontrast);
  const spok = await przejdz({ ctx: { reducedMotion: "reduce" } });
  ok("ograniczony ruch: schematy od razu w całości (suwak na końcu)", spok.suwSch.length > 0 && spok.suwSch.every((v) => v === "100"), spok.suwSch);
}
await b.close();
console.log(`== przedmiot-prosto | ${tally.ok}/${tally.ok + tally.no} ✓${tally.ok} ✗${tally.no}`);
process.exit(tally.no ? 1 : 0);
