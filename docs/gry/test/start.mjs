// Dziś (etap 2 sprzedaży, 22.12.2026): jeden przedmiot i jego następna lekcja, „Zacznij” od razu otwiera karty, lekcja do końca, „Gotowe” → Dziś.
// Konta: bez dostępu, próba, płatne, po próbie, starosta. Dane sztuczne (bez płatnych treści), zegar: 22.12.2026, 17:00.
// Uruchom: python3 -m http.server <port> w repo, BASE=http://127.0.0.1:<port>/ node docs/gry/test/start.mjs
import { chromium, page, BASE } from "./lib.mjs";
const b = await chromium.launch(), wyniki = [];
const ok = (n, w, i) => wyniki.push([w ? "✓" : "✗", n, w ? "" : JSON.stringify(i)?.slice(0, 500)]);
const UID = "00000000-0000-4000-8000-000000000001", M = "makroekonomia", L = "logistyka";
const T = (en, pl) => ({ en, pl }), q = (t) => ({ q: t, options: ["Good", "Bad", "Worse"], correct: 0, why: "Because." });
const tresc = (n) => ({ v: 2, quiz: [], flashcards: [{ q: `Q${n}a`, a: "A" }, { q: `Q${n}b`, a: "B" }], concepts: [{ term: "Slope", pl: "nachylenie", definition: "How steep a line is." }],
  lesson: { v2: 2, sections: [{ h: "One", intuition: "I", body: "B. C.", simple: "Prościej.", check: q("Check?") }], exit: [q("Exit 1?"), q("Exit 2?"), q("Exit 3?")] } });
const karty = (mid) => ({ format: "zdawalni-karty-teorii", v: 1, mid, zagadnienia: [{ id: "z1", zastepuje: [0], tytul: T("Main idea", "Główna myśl"), karty: [
  { k: "co", t: T("What is it?", "Co to jest?"), p: T("It is a [[slope|Slope]].", "To [[nachylenie|Slope]].") },
  { k: "zap", t: T("Remember", "Zapamiętaj"), lista: [T("One.", "Jeden.")], blad: T("Mistake.", "Błąd.") }], sprawdz: { q: T("Pick one.", "Wybierz."), options: ["4", "2", "8"], correct: 0, not: [null, T("Small.", "Mało."), T("Big.", "Dużo.")], why: T("Four.", "Cztery.") } }] });
const lek = (sid, o, pl) => ({ subjectId: sid, kind: "lesson", order: o, title: `Lesson ${o}`, v: 2, quizCount: 0, createdAt: o, krotko: T(`Topic ${o}`, pl), karty: 1, dzial: { nr: 1, pl: "Dział", en: "Unit" } });
const docs = {
  materials: { K1: lek(M, 1, "Rzadkość"), K2: lek(M, 2, "Popyt"), K3: lek(M, 3, "Podaż"), G1: lek(L, 1, "Zapasy") },
  materialContent: { K1: tresc(1), K2: tresc(2), K3: tresc(3), G1: tresc(4) },
  materialSimple: Object.fromEntries(["K1", "K2", "K3", "G1"].map((k) => [k + "~karty", karty(k)])),
  deadlines: { kl: { title: "Zaliczenie z logistyki", subjectId: L, type: "kolokwium", part: "W", date: "2027-01-12", createdAt: 1 } },
};
const open = async (o = {}) => {
  const p = await page(b, { konto: o.konto || "platne", lang: o.lang || "pl", w: o.w || 390, h: o.h || 844, ctx: o.ctx || {}, ls: { "mock-docs": JSON.stringify(docs), "mock-progress": JSON.stringify({ [UID]: o.prog || {} }), "bm-start-flag": "1", "bm-ld-flag": "1", "bm-prosto": "1", "bm-tour": "", "bm-group": "", "bm-sub": "", "bm-tk-lang": "en", ...(o.ls || {}) } });
  p.setDefaultTimeout(8000); await p.clock.setFixedTime(new Date("2026-12-22T17:00:00+01:00"));
  await p.goto(BASE + "index.html" + (o.hash || "#/")); await p.waitForSelector(".dt-karta", { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(500); return p;
};
const karta = (p) => p.locator(".dt-karta").innerText();

// 1. Co jest na Dziś i zmiana przedmiotu
{
  const p = await open(), t = await karta(p);
  ok("bez pytań na start, bez okien i wycieczki", !(await p.locator(".st-start, .tour, #layer .scrim").count()));
  ok("najbliższe zaliczenie wybiera przedmiot (logistyka, 12 stycznia)", /Logistyka/.test(t) && /Zapasy/.test(t) && /12 stycznia/.test(t) && /za\s21\sdni/.test(t), t);
  ok("w obu przyciskach Staś mówi w dymku, kiedy je wybrać", (await p.locator(".dt-wyb .dt-dymek").count()) === 2 && (await p.locator(".dt-wyb .dt-stas svg").count()) === 2);
  ok("dwa duże przyciski, na każdym zdanie, kiedy go wybrać", /nie znasz tematu, zacznij od tego\.\s+Lekcje od zera[\s\S]*już wiesz, o co chodzi, przejdź do tego\.\s+Lekcje z przedmiotów/.test(t) && (await p.locator(".dt-wyb").count()) === 2, t);
  ok("oba przyciski nad dolnym menu", await p.evaluate(() => [...document.querySelectorAll(".dt-wyb")].every((e) => e.getBoundingClientRect().bottom <= document.querySelector("#nav").getBoundingClientRect().top)));
  ok("jeden główny przycisk na ekranie", (await p.locator("main .btn.primary:visible").count()) === 1, await p.locator("main .btn.primary:visible").allInnerTexts());
  ok("na Dziś nie ma XP, monet ani rangi", !/XP|monet|ranga/i.test(await p.locator("main .greet").innerText()) && !(await p.locator("main .rk").count()));
  ok("przełącznik przedmiotu: „Zmień przedmiot”, bez dopisku o lekcjach", await p.locator("button.dt-przed").innerText().then((x) => /Zmień przedmiot\s*$/.test(x) && !/dopasują/.test(x)));
  await p.click('button.dt-przed'); await p.waitForSelector(".dt-lista");
  ok("okno „Czego się uczysz?”: tylko przedmioty z lekcjami, bieżący zaznaczony", (await p.locator("#layer .dt-row").count()) === 2 && /Logistyka/.test(await p.locator('#layer .dt-row[aria-current="true"]').innerText()));
  await p.locator("#layer .dt-row", { hasText: "Makroekonomia" }).click(); await p.waitForTimeout(400);
  ok("wybór przedmiotu działa od razu", /Makroekonomia/.test(await karta(p)) && /Następna: Rzadkość/.test(await karta(p)), await karta(p));
  await p.click(".dt-zero"); await p.waitForTimeout(400); ok("„Lekcje od zera” otwierają kurs wybranego przedmiotu", (await p.evaluate(() => location.hash)) === "#/kurs/mk"); await p.goBack(); await p.waitForSelector(".dt-karta");
  await p.waitForTimeout(1500); await p.reload(); await p.waitForSelector(".dt-karta"); await p.waitForTimeout(500);
  ok("wybór zostaje po odświeżeniu", /Makroekonomia/.test(await karta(p)), await karta(p));
  ok("Dziś bez błędów w konsoli", !p.errors.length, p.errors); await p.context().close();
}
// 2. Lekcja: „Zacznij” → karty → „Lekcja zrobiona” → „Gotowe” → Dziś z następną lekcją
const przejdz = async (p, dobrze) => {
  const typy = [], paski = [];
  for (let i = 0; i < 60 && !(await p.locator(".lp-koniec").count()); i++) {
    paski.push(+(await p.locator(".lp-bar").getAttribute("aria-valuenow")));
    const c = await p.evaluate(() => { const x = ZD_APP.lpCur(); return { t: x?.type, exit: !!x?.exit, ans: ZD_APP.LP.st.ans[x?.id] != null }; }); typy.push(c.t);
    if (["mc", "hook"].includes(c.t) && !c.ans) { const o = p.locator(".lp-stage .opt"), n = await o.count(); for (let k = 0; k < n; k++) { const d = /Good|^.?\s*4$/.test((await o.nth(k).innerText()).replace(/\s+/g, " ")); if (d === (dobrze || !c.exit)) { await o.nth(k).click(); break; } } }
    const bar = p.locator(".lp-barx:visible [data-conf='1']"); if (await bar.count()) await bar.click();
    else if (await p.locator(".lp-cta:visible:enabled").count()) await p.locator(".lp-cta").click();
    else await p.evaluate(() => { const A = ZD_APP, x = A.lpCur(), st = A.LP.st; st.ans[x.id] = { shown: true, done: true, ok: true, m: {} }; if (st.idx + 1 < A.lpCards().length) st.idx++; A.pp.lpRefresh(); });
    await p.waitForTimeout(260);
  }
  return { typy, paski };
};
{
  const p = await open({ prog: { pref: { dzis: M } } }); await p.click(".dt-start"); await p.waitForSelector(".lp"); await p.waitForTimeout(500);
  ok("„Zacznij” od razu otwiera pierwszą kartę", (await p.locator(".lp-card h2").innerText()) === "What is it?" && (await p.evaluate(() => location.hash)) === "#/");
  ok("lekcja nie zaczyna się od zgadywania hasła", (await p.locator(".lp-haslo").count()) === 0);
  ok("„Po polsku” zmienia kartę", await p.locator(".pp-jez").click().then(async () => { await p.waitForTimeout(300); return (await p.locator(".lp-card h2").innerText()) === "Co to jest?"; }));
  await p.click(".lp-help"); await p.waitForTimeout(400); ok("„Nie rozumiem” otwiera pomoc", (await p.locator(".lp-sheet.on, #layer .scrim").count()) >= 1); await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  if (!(await p.locator(".lp").count())) { await p.click(".dt-start"); await p.waitForSelector(".lp"); }
  const w = await przejdz(p, true), k = await p.locator(".lp-koniec").innerText();
  ok("jeden pasek na całą lekcję, tylko rośnie", w.paski.every((x, i) => !i || x >= w.paski[i - 1]), w.paski);
  ok("koniec: „Lekcja zrobiona” i zdanie o fiszkach", /Lekcja zrobiona/.test(k) && /2 fiszki/.test(k), k);
  ok("koniec: jeden przycisk „Gotowe”, bez XP i monet", (await p.locator(".lp-cta").innerText()) === "Gotowe" && !/XP|monet/i.test(k), k);
  await p.click(".lp-cta"); await p.waitForTimeout(900); const t = await karta(p);
  ok("po „Gotowe”: Dziś z następną lekcją", /Następna: Popyt/.test(t) && !/Rzadkość/.test(t), t);
  ok("po lekcji bez okna na środku ekranu", !(await p.locator("#layer .scrim").count()));
  ok("lekcja bez błędów w konsoli", !p.errors.length, p.errors); await p.context().close();
}
{
  const p = await open({ prog: { pref: { dzis: M } } }); await p.click(".dt-start"); await p.waitForSelector(".lp"); await przejdz(p, false); const k = await p.locator(".lp-koniec").innerText();
  ok("słaby wynik: liczba dobrych i „Spróbuj jeszcze raz”, bez „Lekcja zrobiona”", /Dobrze: 0 z 3/.test(k) && /Spróbuj jeszcze raz/.test(k) && !/Lekcja zrobiona/.test(k), k);
  await p.locator(".lp-kdalej .link", { hasText: "Spróbuj jeszcze raz" }).click(); await p.waitForTimeout(500);
  ok("„Spróbuj jeszcze raz” wraca do pytań", !(await p.locator(".lp-koniec").count()) && (await p.locator(".lp-stage .opt").count()) >= 2); await p.context().close();
}
// 3a. Kurs skończony albo wszystkie lekcje zrobione: główny jest ten przycisk, w którym jest jeszcze coś do zrobienia
{
  const mk = Array.from({ length: 10 }, (_, i) => "mk" + (i + 1)), p = await open({ prog: { pref: { dzis: M }, kurs: { mk } } });
  ok("po całym kursie główne są zwykłe lekcje", (await p.locator(".btn.primary.dt-start").count()) === 1 && !(await p.locator(".btn.primary.dt-zero").count()), await karta(p)); await p.context().close();
  const g = await open({ prog: { done: { K1: 1, K2: 1, K3: 1, G1: 1 } } }), t = await karta(g);
  ok("wszystkie lekcje zrobione: drugi przycisk to próbny test", /Próbny test[\s\S]*Wszystkie lekcje zrobione/.test(t) && !/Następna/.test(t), t); await g.context().close();
  const f = await open({ lang: "pl", ls: { "bm-rocznik": "wefiz-fir-1-st-2026" }, prog: { pref: { dzis: M } } }); await f.evaluate(() => { window.SKROT_ROCZNIK = { id: "wefiz-fir-1-st-2026" }; ZD_APP.render(); }); const x = await karta(f);
  ok("kierunek bez kursów: jeden zielony przycisk, bez zdań „co wybrać”", (await f.locator(".dt-wyb").count()) === 1 && (await f.locator(".btn.primary.dt-start").count()) === 1 && !/Jeżeli/.test(x), x); await f.context().close();
}
// 3. Rodzaje kont
{
  const d = await open({ konto: "darmowe" }), t = await d.locator("main").innerText();
  ok("bez dostępu: propozycja 3 dni, jedna", (t.match(/3 dni za darmo/g) || []).length === 1, t.slice(0, 500)); await d.context().close();
  const pr = await open({ konto: "proba" }), tp = await pr.locator("main").innerText();
  ok("próba: jedna linia z liczbą dni i jeden „Kup dostęp”", /Próba: jeszcze \d dni/.test(tp) && (await pr.locator("main .link:visible, main .btn:visible", { hasText: "Kup dostęp" }).count()) === 1, tp.slice(0, 500));
  await pr.click(".st-more-s").catch(() => {}); ok("próba: „Więcej na dziś” nie powtarza oferty", !/potem 199/.test(await pr.locator("main").innerText())); await pr.context().close();
  const st = await open({ konto: "starosta" }); ok("starosta: Dziś działa, bez oferty", (await st.locator(".dt-start").count()) === 1 && !/Kup dostęp/.test(await st.locator("main").innerText())); await st.context().close();
  const po = await open({ konto: "proba-koniec", ls: { "bm-proba-koniec-pokazane": "1" } }); ok("po próbie: „Kup dostęp” na Dziś", /Kup dostęp/.test(await po.locator("main").innerText())); await po.context().close();
}
// 4. EN, ciemny, 360 i 1280
{
  const e = await open({ lang: "en", w: 360, h: 740 }), t = (await e.locator("main").innerText()).replace(/zł/g, "");
  ok("EN 360: bez polskich tekstów i przewijania w bok", !/[ąćęłńóśźż]/i.test(t) && (await e.evaluate(() => document.documentElement.scrollWidth <= innerWidth)), t.match(/.*[ąćęłńóśźż].*/gi)); await e.context().close();
  const k = await open({ w: 1280, h: 800, ctx: { colorScheme: "dark" } });
  ok("1280 ciemny: oba przyciski na pierwszym ekranie, bez przewijania w bok", await k.locator(".dt-start").evaluate((x) => x.getBoundingClientRect().bottom < innerHeight && document.documentElement.scrollWidth <= innerWidth)); await k.context().close();
}
await b.close();
for (const w of wyniki) console.log(w.join(" "));
const zle = wyniki.filter((w) => w[0] === "✗").length; console.log(`${wyniki.length - zle}/${wyniki.length}`); process.exit(zle ? 1 : 0);
