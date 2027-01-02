// Etap 3 sprzedaży (22.12.2026): Dziś bez poziomów i monet, lista przedmiotów, Zaliczenie razem z Ćwicz, „Postępy i nagrody”.
// Baza to atrapa. Uruchom: python3 -m http.server <port> w repo, BASE=http://127.0.0.1:<port>/ node docs/gry/test/etap3-sprzedaz.mjs
import { chromium, page, BASE } from "./lib.mjs";
const b = await chromium.launch(), UID = "00000000-0000-4000-8000-000000000001"; let zle = 0;
const ok = (n, w, i) => { console.log(`${w ? "✓" : "✗"} ${n}${w ? "" : " " + JSON.stringify(i)?.slice(0, 500)}`); if (!w) zle++; };
const lek = (sid, o, dz, x = {}) => ({ subjectId: sid, kind: "lesson", order: o, title: `Lesson ${o}`, v: 2, quizCount: 3, flashcardCount: 4, createdAt: o, unit: dz, unitTitle: "Dział " + dz, krotko: { pl: `Temat ${o}`, en: `Topic ${o}` }, dzial: { nr: dz, pl: `Dział ${dz}`, en: `Unit ${dz}` }, ...x });
const quiz = [1, 2, 3].map((i) => ({ q: `Question ${i}?`, options: ["Yes", "No, never", "Only sometimes"], correct: 0, explanation: "Because." }));
const tresc = (o) => ({ v: 2, tldr: "x", concepts: [{ term: "Term " + o, pl: "Pojęcie " + o, definition: "Meaning." }], quiz, flashcards: [], lesson: { v2: true, goals: ["g"], prereq: [], sections: [{ title: "1. Part", body: "Text.", example: { title: "Ex", steps: ["a"], result: "r" }, check: quiz[0] }], practice: [], formulas: ["a = b"] } });
const mat = { K1: lek("makroekonomia", 1, 1), K2: lek("makroekonomia", 2, 1), K3: lek("makroekonomia", 3, 2), P1: lek("prawo", 1, 1) };
const DOCS = { materials: mat, materialContent: Object.fromEntries(Object.keys(mat).map((k, i) => [k, tresc(i + 1)])) };
const open = async (o = {}) => {
  const p = await page(b, { konto: o.konto || "platne", lang: o.lang || "pl", w: o.w || 390, h: 844, ls: { "mock-docs": JSON.stringify(DOCS), "mock-progress": JSON.stringify({ [UID]: o.prog || {} }), "bm-group": "C111", "bm-sub": "A", "bm-tour": "", "bm-start-flag": "1", "bm-ld-flag": "1", "bm-prosto": "", ...(o.ls || {}) } });
  p.setDefaultTimeout(8000); await p.goto(BASE + "index.html#" + (o.hash || "/")); await p.waitForTimeout(o.wait || 2500); return p;
};
const main = async (p) => (await p.locator("#main").innerText()).replace(/\u00a0/g, " ");
const idz = async (p, h) => { await p.evaluate((x) => { location.hash = "#" + x; }, h); await p.waitForTimeout(1400); };
// Najniższy kontrast tekstu i za małe cele dotyku na ekranie (tła z color-mix przeglądarka podaje jako color(srgb …)).
const pomiar = (p) => p.evaluate(() => {
  const P = (c) => { const n = (c.match(/[\d.]+/g) || []).map(Number); return c.startsWith("color(") ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1] : n; };
  const L = (c) => { const a = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  const tek = [], male = [];
  for (const e of document.querySelectorAll("#main *")) {
    if (!e.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) || e.closest("[disabled], .vh")) continue;
    const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (e.matches("button, summary, a[href], input") && !e.closest(".zal-src, .people") && (r.height < 43.5)) male.push([Math.round(r.height), e.innerText?.slice(0, 30)]);
    const t = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(" "); if (!t) continue;
    let q = e, bg = null; while (q) { const c = P(getComputedStyle(q).backgroundColor); if (c.length === 3 || c[3] > 0.5) { bg = c; break; } q = q.parentElement; }
    const a = L(P(getComputedStyle(e).color)), z = L(bg || [255, 255, 255]); tek.push([+((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)).toFixed(2), t.slice(0, 30)]);
  }
  return { kontrast: tek.sort((x, y) => x[0] - y[0])[0], male, poziomo: document.documentElement.scrollWidth - innerWidth };
});

// 1. Dziś: następny krok i zaliczenia, bez gry
{
  const p = await open({ prog: { streak: { n: 3, last: 0 }, xp: { total: 900 } } }), t = await main(p);
  ok("Dziś: bez poziomu, XP, monet, serii i bossa", !/XP|poz\.|Poziom|moneta|monet|dni z rzędu|Boss|Inflator|Zadania dnia|Więcej na dziś/i.test(t) && !(await p.locator("#main :is(.nw-streak, .nw-linia, .bs-card, .xp-chip, .st-more)").count()), t);
  ok("Dziś: bez linii o tygodniu parzystym i bez stopki", !/parzyst/.test(t) && !(await p.locator(".sitefoot").count()), t);
  ok("Dziś: jeden zielony przycisk", await p.locator("#main .btn.primary").count() === 1);
  ok("Dziś nie pyta bazy o bossa", !(await p.evaluate(() => window.__bossyN || 0)));
  ok("Dziś bez baneru odznaki", !(await p.locator(".ux5-baner, .lp-banner").count()));
  await p.locator(".dt-linki .link", { hasText: "Zasady zaliczenia" }).click(); await p.waitForTimeout(1200);
  ok("„Zasady zaliczenia” na Dziś prowadzi do zakładki Zaliczenie", (await p.locator('.ps-tabs [aria-selected="true"]').textContent()) === "Zaliczenie");
  ok("Dziś bez błędów", !p.errors.length, p.errors); await p.context().close();
}
// 2. Zaliczenie: każda data raz, próbny test od razu, dawne Ćwicz
{
  const p = await open({ hash: "/subject/makroekonomia" });
  await p.locator("#ps-t-zal").click(); await p.waitForTimeout(900);
  const t = await main(p), dt = (await p.locator(".zl-karta h2, .zl-ocena b").allTextContents()).join("|");
  ok("daty obu części i ocena, każda raz", dt === "Wykład, 22 stycznia|Ćwiczenia, 22 stycznia|Ocena", dt);
  ok("jedyny zielony przycisk to próbny test z najbliższej części", /^Próbny test z (wykładu|ćwiczeń), \d+ minut/.test((await p.locator("#main .btn.primary").allTextContents()).join("|")), await p.locator("#main .btn.primary").allTextContents());
  const w = await p.locator(".ps-zal .ps-lista b").allTextContents();
  ok("pod spodem: drugi test, krótki quiz, fiszki, plan", ["Próbny test z", "Krótki quiz z całego przedmiotu", "Dodaj fiszki przedmiotu do Powtórek", "Plan dzień po dniu"].every((x) => w.some((y) => y.startsWith(x))), w);
  await p.locator(".ps-zal > .ps-dz summary", { hasText: "Szczegóły" }).click(); await p.waitForTimeout(300);
  ok("Szczegóły: zasady, uwagi, źródła, linki do średniej i sylabusa", /ponad połowę punktów/.test(await main(p)) && /Na co uważać/.test(await main(p)) && /Policz swoją ocenę|Zmień oceny/.test(await main(p)));
  await p.locator(".ps-lista .ps-w", { hasText: "Krótki quiz" }).click(); await p.waitForTimeout(1500);
  ok("krótki quiz otwiera się od razu", await p.locator(".lp").count() === 1, await main(p)); await p.keyboard.press("Escape"); await p.waitForTimeout(500);
  if (await p.locator(".lp").count()) { await p.locator(".lp-x").first().click(); await p.waitForTimeout(500); }
  await idz(p, "/subject/makroekonomia"); await p.locator("#ps-t-zal").click(); await p.waitForTimeout(700);
  await p.locator(".ps-zal .zl-test > .ps-btn").click(); await p.waitForTimeout(2500);
  ok("próbny test startuje jednym dotknięciem", await p.locator(".lp").count() === 1 && await p.evaluate(() => !!window.ZD_APP.LP?.open && window.ZD_APP.LP.src?.kind === "exam"), await p.evaluate(() => [location.hash, document.querySelector(".toast")?.innerText]));
  ok("Zaliczenie bez błędów", !p.errors.length, p.errors); await p.context().close();
  const q = await open({ hash: "/subject/makroekonomia" });
  await q.evaluate(() => window.ZD_APP.go({ view: "subject", id: "makroekonomia", tab: "cwicz" })); await q.waitForTimeout(900);
  ok("stary adres Ćwicz otwiera Zaliczenie", (await q.locator('.ps-tabs [aria-selected="true"]').textContent()) === "Zaliczenie"); await q.context().close();
  const g = await open({ hash: "/subject/makroekonomia", ls: { "bm-group": "", "bm-sub": "" } });
  ok("bez grupy: link „Wybierz grupę” w pasie", /Wybierz grupę/.test(await g.locator(".ps-pas").textContent()));
  await g.locator("#ps-t-zal").click(); await g.waitForTimeout(700); const gt = await main(g);
  ok("bez grupy: daty ćwiczeń wszystkich grup zamiast cudzej", (await g.locator(".zl-karta h2").allTextContents())[1] === "Ćwiczenia" && /C112 i C113: 15 stycznia/.test(gt), gt); await g.context().close();
}
// 3. Lista przedmiotów: kolejność zaliczeń, postęp dopiero od pierwszej lekcji; wyszukiwarka
{
  const p = await open({ hash: "/materials", prog: { done: { K1: Date.now() } } }), t = await main(p), r = await p.locator("#subj-lista .prz-k").allInnerTexts();
  ok("lista: Makroekonomia pierwsza, z datą i „1 z 3 lekcji”", /^Makroekonomia\s+Zaliczenie 22 stycznia\s+1 z 3 lekcji/.test(r[0].trim()), r.slice(0, 3));
  ok("lista bez „Opanowanie 0%”", !/Opanowanie|0%/.test(t), t);
  await p.fill("#q", "Temat"); await p.waitForTimeout(900);
  ok("wyniki szukania zasłaniają listę", !(await p.locator("#subj-lista").isVisible()) && await p.locator("#sr .item").count() > 0);
  await p.fill("#q", ""); await p.waitForTimeout(300);
  await p.locator("#subj-lista .prz-k").first().click(); await p.waitForTimeout(1200);
  ok("wiersz otwiera przedmiot z wyborem", await p.locator(".dt-wyb").count() === 2); await p.locator(".dt-wyb").nth(1).click(); await p.waitForTimeout(900);
  ok("ćwiczenia z przyciskiem następnej lekcji", (await p.locator(".ps-btn").textContent()) === "Zacznij lekcję 2");
  await p.locator(".ps-lek .ok .ps-l").click(); await p.waitForTimeout(1200);
  ok("zrobiona lekcja: prowadzi do następnej, a nie „Zacznij”", (await p.locator(".ps-btn").textContent()) === "Następna lekcja");
  await p.locator(".ps-wstecz").click(); await p.waitForTimeout(900);
  ok("strzałka wraca do ćwiczeń, potem do wyboru i na listę", await p.locator(".ps-juz").count() === 1); await p.locator(".ps-wstecz").click(); await p.waitForTimeout(600); ok("… wybór", await p.locator(".dt-wyb").count() === 2); await p.locator(".ps-wstecz").click(); await p.waitForTimeout(900);
  ok("… lista", await p.locator("#subj-lista").count() === 1); ok("lista bez błędów", !p.errors.length, p.errors); await p.context().close();
}
// 4. Postępy i nagrody: wszystko, co było na Dziś, i skrzynia za dział
{
  const p = await open({ hash: "/profil", wait: 3500, prog: { done: { K1: 1, K2: 1 }, mastery: { K1: { ok: true, score: 3, total: 3 }, K2: { ok: true, score: 3, total: 3 } }, lp: { K1: { stars: 3 }, K2: { stars: 3 } } } }), t = await main(p);
  ok("Postępy: poziom, zadania dnia, boss i odznaki", /Postępy i nagrody/.test(t) && /poz\. \d|Poziom/.test(t) && /Zadania dnia/.test(t) && await p.locator("#main .bs-card, #main .bs-strike").count() > 0 && /Odznaki/.test(t), t.slice(0, 700));
  ok("Postępy: skrzynia za ukończony dział do odebrania", /Do odebrania/.test(t) && await p.locator("#main .ux5-chest").count() === 1, t.slice(0, 900));
  ok("Postępy bez błędów", !p.errors.length, p.errors); await p.context().close();
  const q = await open({ hash: "/more" }); ok("Konto: stopka jest", await q.locator(".sitefoot").count() === 1); await q.locator(".ps-w", { hasText: "Postępy i nagrody" }).click(); await q.waitForTimeout(900);
  ok("… Postępy", /Postępy i nagrody/.test(await main(q))); await idz(q, "/ustawienia/pomoc"); ok("Pomoc bez Przewodnika i przeglądu ekranów", !/Przewodnik|Szybki przegląd/.test(await main(q))); await q.context().close();
}
// 5. Kontrast ≥ 4,5, cele ≥ 44 px, bez przewijania w bok: jasny i ciemny, PL i EN, 360 i 1280
await Promise.all([["pl", 360, "light"], ["en", 360, "dark"], ["en", 1280, "light"]].map(async ([lang, w, motyw]) => {
  const p = await open({ lang, w, ls: { "skrot-green": motyw }, prog: { done: { K1: 1 } } });
  for (const [n, h, tab] of [["Dziś", "/"], ["lista", "/materials"], ["Nauka", "/subject/makroekonomia"], ["Ćwiczenia", "/subject/makroekonomia/cwiczenia"], ["Ściąga", "/subject/makroekonomia", "sciaga"], ["Zaliczenie", "/subject/makroekonomia", "zal"], ["ekran lekcji", "/material/K2"]]) {
    await idz(p, h); if (tab) { await p.locator("#ps-t-" + tab).click(); await p.waitForTimeout(900); }
    const m = await pomiar(p); ok(`${n} ${lang} ${w} ${motyw}: kontrast ${m.kontrast?.[0]}, dotyk, szerokość`, m.kontrast?.[0] >= 4.5 && !m.male.length && m.poziomo <= 0, m);
  }
  ok(`${lang} ${w} ${motyw}: bez błędów`, !p.errors.length, p.errors); await p.context().close();
}));
await b.close(); process.exit(zle ? 1 : 0);
