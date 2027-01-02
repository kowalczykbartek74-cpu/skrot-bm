// Lekcja „już wiesz” (29.12.2026): przedmiot z kursem „od zera” ma w lekcjach ćwiczenia i minimum teorii, a cała teoria jest obok.
// Dane sztuczne (bez płatnych treści). Uruchom jak przedmiot-prosto.mjs. ZRZUTY=<folder> zapisuje zdjęcia ekranów.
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
const cw = (n) => { const t = tresc(n); return { ...t, flashcards: [1, 2, 3, 4].map((i) => ({ q: `F${i}?`, a: `A${i}` })),
  concepts: ["Slope", "Rise", "Run", "Limit"].map((x) => ({ term: x, pl: x, definition: "Definition of " + x + " here." })),
  lesson: { ...t.lesson, exercises: [1, 2, 3, 4, 5, 6].map((i) => ({ task: `Task ${i}`, answer: `Answer ${i}`, level: i > 3 ? 3 : 2 })) } }; };
const M2 = { ...lekcja(9, 1, "Marketing test"), subjectId: "marketing", karty: 1 };
const docs = { materials: { L1: lekcja(1, 1, "Funkcje test"), L2: { ...lekcja(2, 2, "Pochodna test"), karty: 1 }, X1: M2 }, materialContent: { L1: tresc(1), L2: cw(2), X1: cw(9) }, materialSimple: { "L2~karty": karty, "X1~karty": { ...karty, mid: "X1" } } };
const LS = { "mock-docs": JSON.stringify(docs), "mock-progress": JSON.stringify({ [UID]: { done: { L1: true }, lp: { L1: { stars: 2 } } } }), "bm-tk-lang": "en", "bm-prosto": "1" };
const b = await chromium.launch(), Z = process.env.ZRZUTY;
const open = async (o = {}) => { const p = await page(b, { konto: "platne", w: o.w || 390, h: 844, lang: o.lang || "pl", ls: { ...LS, ...(o.ls || {}) }, ctx: o.ctx || {} }); p.setDefaultTimeout(8000);
  await p.goto(BASE + "index.html#" + (o.hash || "/material/L2")); await p.waitForTimeout(3000); return p; };
const zdj = async (p, n) => { if (Z) await p.screenshot({ path: `${Z}/${n}.png` }); };
const szer = (p) => p.evaluate(() => document.documentElement.scrollWidth);
const talia = (p, id) => p.evaluate((id) => { const A = window.ZD_APP, m = A.S.materials.find((x) => x.id === id); return window.ZD_PROSTO.talia(m, A.S.content[id]).bites.map((x) => ({ id: x.id, k: x.kind, o: !!x.optional, typy: x.cards.slice(1).map((c) => (c.type === "tk" ? "tk:" + c.d.k : c.type)) })); }, id);
const tekst = (p, s) => p.locator(s).first().innerText();
const A1 = async () => { // ekran lekcji, talia, teoria
  const p = await open(); await zdj(p, "lekcja");
  ok("kroki: Przypomnij, Poćwicz, Sprawdź się", (await p.locator(".ps-kroki b").allTextContents()).join("|") === "Przypomnij|Poćwicz|Sprawdź się");
  const t = await talia(p, "L2"), wym = t.filter((x) => !x.o);
  ok("teorii jest jedna karta „Zapamiętaj”", wym.flatMap((x) => x.typy).filter((x) => x.startsWith("tk")).join() === "tk:zap", t);
  ok("ćwiczeń jest co najmniej 10", wym.filter((x) => x.k === "practice").flatMap((x) => x.typy).length >= 10, t);
  ok("są pytania z kart i z sekcji, pierwszy zestaw trudniejszych zadań jest w lekcji", ["cw1", "cw2", "tr2"].every((i) => wym.some((x) => x.id === i)), t.map((x) => x.id));
  ok("żadna karta się nie powtarza i numery kart tytułowych się zgadzają", await p.evaluate(() => { const A = window.ZD_APP, m = A.S.materials.find((x) => x.id === "L2"), d = window.ZD_PROSTO.talia(m, A.S.content.L2), ids = d.bites.flatMap((x) => x.cards.map((c) => c.id)); return new Set(ids).size === ids.length && d.bites.every((x, i) => x.cards[0].bite === i); }));
  ok("390 px: bez poziomego przewijania", await szer(p) <= 390);
  ok("wejście do teorii z ekranu lekcji", /Nie znasz tematu\?\s+Najpierw teoria/.test(await tekst(p, ".ps-teoria")), await tekst(p, ".ps-teoria"));
  await p.locator(".ps-teoria").click(); await p.waitForTimeout(900); await zdj(p, "teoria");
  ok("teoria: pasek mówi „Teoria”", /^Teoria/.test(await tekst(p, ".ps-krok")), await tekst(p, ".ps-krok"));
  ok("teoria: same karty, bez pytań", await p.evaluate(() => window.ZD_APP.LP.deck.bites.flatMap((x) => x.cards).every((c) => c.type === "tk" || c.type === "title")));
  for (let i = 0; i < 40 && !(await p.locator(".lp-koniec").count()); i++) { await p.locator(".lp-cta").click(); await p.waitForTimeout(330); }
  await p.waitForTimeout(500); await zdj(p, "teoria-koniec");
  ok("koniec teorii prowadzi do ćwiczeń", /Teoria przeczytana/.test(await tekst(p, ".lp-koniec")) && await p.getByRole("button", { name: "Teraz poćwicz" }).count() === 1, await p.locator(".lp").innerText());
  ok("teoria nie zalicza lekcji ani jej kroków", await p.evaluate(() => !window.ZD_APP.S.progress.done.L2 && !window.ZD_APP.S.progress.lp.L2), await p.evaluate(() => window.ZD_APP.S.progress.lp));
  await p.getByRole("button", { name: "Teraz poćwicz" }).click(); await p.waitForTimeout(900); await zdj(p, "przypomnij");
  ok("„Teraz poćwicz” otwiera krok 1 ćwiczeń", /^Krok 1 z 3: Przypomnij/.test(await tekst(p, ".ps-krok")), await tekst(p, ".ps-krok"));
  await p.locator(".lp-cta").click(); await p.waitForTimeout(700); await zdj(p, "pytanie");
  ok("po jednej karcie teorii od razu pytanie", /^Krok 2 z 3: Poćwicz/.test(await tekst(p, ".ps-krok")) && await p.locator(".lp-card .opt").count() === 3, await tekst(p, ".ps-krok"));
  ok("pytanie ma przełącznik języka", !(await p.locator(".pp-jez").isHidden()));
  await p.locator(".pp-jez").click(); await p.waitForTimeout(400);
  ok("pytanie po polsku", /Wybierz/.test(await tekst(p, ".lp-card")), await tekst(p, ".lp-card"));
  await p.locator(".lp-x").click(); await p.waitForTimeout(600); await p.locator(".ps-teoria").click(); await p.waitForTimeout(700);
  ok("przeczytana teoria otwiera się od początku", await p.evaluate(() => window.ZD_APP.LP.st.bite === 0 && window.ZD_APP.LP.src.kind === "teoria"));
  ok("bez błędów w konsoli", !p.errors.length, p.errors); await p.context().close();
};
const A2 = async () => { // cała lekcja do końca
  const p = await open(); await p.locator(".ps-btn").click(); await p.waitForTimeout(700);
  await p.evaluate(() => { const { st, deck } = window.ZD_APP.LP; deck.bites.forEach((x, i) => { if (x.kind !== "final") st.done[x.id] = 1; else { st.bite = i; st.idx = 1; } }); window.ZD_APP.pp.lpRefresh(); }); await p.waitForTimeout(600);
  for (let i = 0; i < 25 && !(await p.locator(".lp-koniec").count()); i++) { const o = p.locator(".lp-card .opt:not([disabled])"); if (await o.count()) await o.filter({ hasText: /^[A-D]\s*b$/ }).first().click(); await p.waitForTimeout(150);
    const pew = p.locator(".lp-bottom button:visible", { hasText: /Pewny|Zgaduję/ }); if (await pew.count()) await pew.first().click(); else await p.locator(".lp-bottom .lp-cta:visible").first().click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(400); }
  await zdj(p, "niezdana");
  ok("niezdany koniec proponuje teorię", await p.getByRole("button", { name: "Przeczytaj teorię" }).count() === 1, await p.locator(".lp").innerText());
  ok("koniec bez błędów w konsoli", !p.errors.length, p.errors); await p.context().close();
};
const A3 = async () => { // ekran przedmiotu, Dziś, przedmiot bez kursu
  const p = await open({ hash: "/subject/" + A }); await zdj(p, "przedmiot");
  const wyb = p.locator(".dt-wyb"), zakl = async () => (await p.locator(".ps-tabs [role=tab]").allInnerTexts()).map((x) => x.trim()).join("|"), adres = () => p.evaluate(() => location.hash);
  ok("przedmiot: dwa duże przyciski, bez listy lekcji", await wyb.count() === 2 && /Lekcje od zera/.test(await wyb.nth(0).innerText()) && /Ćwiczenia z przedmiotu/.test(await wyb.nth(1).innerText()) && !(await p.locator(".ps-kurs").count()));
  ok("Ściąga i Zaliczenie widać przy wyborze", await zakl() === "Nauka|Ściąga|Zaliczenie", await zakl());
  ok("stan ćwiczeń na przycisku", /Zrobione 1 z 2/.test(await wyb.nth(1).innerText()), await wyb.nth(1).innerText());
  ok("390 px: wybór bez poziomego przewijania", await szer(p) <= 390);
  await wyb.nth(1).click(); await p.waitForTimeout(700); await zdj(p, "przedmiot-cwiczenia");
  ok("ćwiczenia: lista z działami pod własnym adresem, zakładki zostają", await p.locator(".cwt-l").count() === 3 && /\/cwiczenia$/.test(await adres()) && await zakl() === "Nauka|Ściąga|Zaliczenie", await adres());
  ok("droga: zrobiona, bieżąca z autem i meta", await p.locator(".cwt .ok").count() === 1 && await p.locator(".cwt .teraz [aria-current=step] .cwt-znak svg").count() === 1 && /Próbny test/.test(await p.locator(".cwt .meta").innerText()) && await szer(p) <= 390);
  await p.locator(".cwt .meta .cwt-l").click(); await p.waitForTimeout(500); ok("meta prowadzi do Zaliczenia", await p.locator("#ps-t-zal[aria-selected=true]").count() === 1); await p.goBack(); await p.waitForTimeout(600);
  await p.goBack(); await p.waitForTimeout(600); ok("„wstecz” wraca do wyboru", await wyb.count() === 2, await adres());
  await wyb.nth(1).click(); await p.waitForTimeout(500); await p.locator(".ps-wstecz").click(); await p.waitForTimeout(500); ok("strzałka wraca do wyboru", await wyb.count() === 2);
  await wyb.nth(1).click(); await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(3000); ok("odświeżenie zostaje na ćwiczeniach", await p.locator(".ps-juz").count() === 1);
  await p.locator("#ps-t-zal").click(); await p.waitForTimeout(500); ok("z ćwiczeń do Zaliczenia", await p.locator("#ps-t-zal[aria-selected=true]").count() === 1 && await p.locator(".ps-zal").count() === 1);
  await p.locator("#ps-t-kurs").click(); await p.waitForTimeout(500); ok("„Nauka” pokazuje wybór", await wyb.count() === 2);
  await wyb.nth(1).click(); await p.waitForTimeout(500); await p.locator(".cwt .ok .cwt-l").first().click(); await p.waitForTimeout(900); await p.locator(".ps-wstecz").click(); await p.waitForTimeout(600);
  ok("z lekcji strzałka wraca do listy ćwiczeń", await p.locator(".ps-juz").count() === 1, await adres());
  await p.locator(".ps-wstecz").click(); await p.waitForTimeout(500); await wyb.nth(0).click(); await p.waitForTimeout(700); ok("„Lekcje od zera” otwierają kurs", await adres() === "#/kurs/an", await adres());
  ok("przedmiot bez błędów w konsoli", !p.errors.length, p.errors);
  await p.context().close();
  const e = await open({ hash: "/subject/" + A, lang: "en" }), te = await e.locator(".ps").innerText();
  await e.locator(".dt-wyb").nth(1).click(); await e.waitForTimeout(600); const tc = (await e.locator(".cwt").innerText()).replace(/Short \d/g, ""); ok("EN: lista ćwiczeń bez polskich słów", /Mock test/.test(tc) && !/[ąćęłńóśźż]/i.test(tc), tc);
  ok("EN: wybór bez polskich słów", /Subject practice/.test(te) && !/[ąćęłńóśźż]/i.test(te), te); await e.context().close();
  const d = await open({ hash: "/subject/" + A, ls: { "skrot-green": "dark" } }); await zdj(d, "przedmiot-ciemny"); await d.context().close();
  const k = await open({ hash: "/subject/" + A, w: 1280 }); await zdj(k, "przedmiot-komputer"); ok("komputer: wybór bez poziomego przewijania", await szer(k) <= 1280); await k.context().close();
  const m = await open({ hash: "/subject/marketing" }); ok("przedmiot bez kursu: od razu lista lekcji", await m.locator(".ps-lek .ps-l").count() === 1 && !(await m.locator(".dt-wyb").count())); await m.context().close();
  const q = await open({ hash: "/material/X1" });
  ok("przedmiot bez kursu „od zera” zostaje przy pełnej teorii", (await q.locator(".ps-kroki b").allTextContents()).join("|") === "Zrozum|Poćwicz|Sprawdź się" && !(await q.locator(".ps-teoria").count()));
  await q.context().close();
};
const A4 = async () => { // EN, ciemny, komputer
  const e = await open({ lang: "en" }), pl = /[ąćęłńóśźż]/i, t = await e.locator(".ps").innerText();
  ok("EN: ekran lekcji bez polskich słów", /Theory first/.test(t) && !pl.test(t.replace(/Short \d|Pochodna test/g, "")), t); await e.context().close();
  const d = await open({ ls: { "skrot-green": "dark" } }); await zdj(d, "ciemny"); await d.context().close();
  const k = await open({ w: 1280 }); await zdj(k, "komputer"); ok("komputer: bez poziomego przewijania", await szer(k) <= 1280); await k.context().close();
};
await Promise.all([A1(), A2(), A3(), A4()].map((x, i) => x.catch((e) => ok(`część ${i + 1} doszła do końca`, false, String(e)))));
await b.close();
console.log(`== lekcja-cwiczenia | ${tally.ok}/${tally.ok + tally.no}`);
process.exit(tally.no ? 1 : 0);
