// Start 27.11.2026: wybór przedmiotów → najtrudniejszy → terminy, potem Dziś = preferencje, plan nauki i 2 lekcje z przedmiotu planu.
// Zegar: 27.11.2026, 17:00. Uruchom: python3 -m http.server <port> w repo, BASE=http://127.0.0.1:<port>/ node docs/gry/test/start.mjs
import { chromium, page, BASE, shot } from "./lib.mjs";
const b = await chromium.launch();
const wyniki = []; const ok = (n, w, i) => wyniki.push([w ? "✓" : "✗", n, w ? "" : JSON.stringify(i)?.slice(0, 600)]);
const UID = "00000000-0000-4000-8000-000000000001";
const A = "analiza-matematyczna", M = "logistyka", Z = "podstawy-zarzadzania";
const sec = (t, i) => ({ h: `${i + 1}. ${t} ${i + 1}`, body: `Akapit ${i + 1} o **pojęciu ${i + 1}** w temacie ${t}.`, check: { q: `Check ${t} ${i + 1}?`, options: ["Dobrze", "Źle"], correct: 0 } });
const lesson = (t) => ({ sections: [0, 1, 2, 3].map((i) => sec(t, i)), exit: [0, 1].map((i) => ({ q: `Bilet ${t} ${i + 1}?`, options: ["Tak", "Nie"], correct: 0 })), recap: { prompt: `Wyjaśnij ${t}.`, keys: ["a"], model: "Wzór." } });
const quiz = (t) => Array.from({ length: 10 }, (_, i) => ({ q: `Quiz ${t} ${i + 1}?`, options: ["Dobra", "Zła", "Zła 2", "Zła 3"], correct: 0 }));
const mat = (sid, order, title) => ({ subjectId: sid, kind: "lesson", order, unit: 1, unitTitle: "Dział", title, minutes: 30, quizCount: 10, flashcardCount: 0, conceptCount: 0, createdAt: Date.now(), v: 2 });
const content = (t) => ({ v: 2, lesson: lesson(t), quiz: quiz(t), flashcards: [], concepts: [], notes: [], tldr: "" });
const T = { A1: [A, "Lekcja 1: Granice ciągów"], A2: [A, "Lekcja 2: Pochodne funkcji"], A3: [A, "Lekcja 3: Całki oznaczone"], A4: [A, "Lekcja 4: Ekstrema"],
  M1: [M, "Lekcja 1: Łańcuch dostaw"], M2: [M, "Lekcja 2: Zapasy i magazyny"], M3: [M, "Lekcja 3: Transport"], Z1: [Z, "Lekcja 1: Funkcje zarządzania"], Z2: [Z, "Lekcja 2: Planowanie"], Z3: [Z, "Lekcja 3: Kontrola"] };
const docs = {
  materials: Object.fromEntries(Object.entries(T).map(([id, [sid, t]], i) => [id, mat(sid, i + 1, t)])),
  materialContent: Object.fromEntries(Object.keys(T).map((id) => [id, content(id)])),
  deadlines: { kl: { title: "Kolokwium z logistyki", subjectId: M, type: "kolokwium", part: "CW", date: "2026-12-05", createdAt: 1 } },
  meta: { po: { items: {} }, stas: { items: {} } },
};
const ls0 = { "mock-docs": JSON.stringify(docs), "mock-progress": JSON.stringify({ [UID]: {} }), "bm-start-flag": "1", "bm-ld-flag": "1" };
const open = async (o = {}) => {
  const q = await page(b, { konto: o.konto || "platne", w: o.w || 390, h: o.h || 844, ls: { ...ls0, ...(o.ls || {}) }, ctx: o.dark ? { colorScheme: "dark" } : {} });
  await q.clock.setFixedTime(new Date("2026-11-27T17:00:00+01:00"));
  await q.goto(BASE + "index.html#/"); await q.waitForTimeout(o.wait || 3000);
  return q;
};
const main = (q) => q.locator("main").innerText();
const click = async (q, sel, name) => { await q.locator(sel, name ? { hasText: name } : {}).first().click(); await q.waitForTimeout(300); };

// ---- wybór ----
const p = await open();
ok("bez preferencji: zamiast Dziś krok 1 z 3 ze Stasiem", (await p.locator(".st-start").count()) === 1 && /Krok 1 z 3/i.test(await main(p)) && (await p.locator(".st-start .st-stas .stas-face").count()) === 1 && (await p.locator(".st-node").count()) === 0, (await main(p)).slice(0, 300));
const n0 = await p.locator(".st-opt").count(), on0 = await p.locator('.st-opt[aria-pressed="true"]').count();
ok("na start zaznaczone wszystkie przedmioty rocznika", n0 >= 5 && on0 === n0, [n0, on0]);
await shot(p, "start-1");
const kontrast = await p.evaluate(() => { const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  return [...document.querySelectorAll(".st-av")].map((e) => { const cv = document.createElement("canvas").getContext("2d"); const px = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const [r, g, b] = cv.getImageData(0, 0, 1, 1).data; return lum(`rgb(${r},${g},${b})`); }; const cs = getComputedStyle(e), l1 = px(cs.backgroundColor), l2 = px(cs.color); return +((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2); }); }); // kontrast z prawdziwym kolorem liter (pastelowe kółka mają ciemne litery)
ok("inicjały przedmiotów: kontrast ≥ 4,5:1 na każdym kolorze", kontrast.length >= 5 && Math.min(...kontrast) >= 4.5, kontrast);
await click(p, ".st-all", "Odznacz wszystkie");
ok("bez zaznaczenia przycisk Dalej wyłączony", await p.locator(".st-go").isDisabled(), "");
for (const n of ["Analiza", "Logistyka", "Podstawy zarządzania"]) await click(p, ".st-opt", n);
ok("Dalej · 3 przedmioty", /Dalej · 3 przedmioty/.test(await p.locator(".st-go").innerText()), await p.locator(".st-go").innerText());
await click(p, ".st-go");
ok("krok 2: najtrudniejszy, tylko 3 wybrane, nic nie wybrane", /Krok 2 z 3/i.test(await main(p)) && (await p.locator(".st-radio").count()) === 3 && (await p.locator('.st-radio[aria-pressed="true"]').count()) === 0 && (await p.locator(".st-go").isDisabled()), "");
await click(p, ".st-radio", "Analiza");
await shot(p, "start-2");
await click(p, ".st-go");
const m3 = await main(p);
ok("krok 3: terminy wszystkich 3 przedmiotów", /Krok 3 z 3/i.test(m3) && (await p.locator(".st-term").count()) === 3, m3.slice(0, 500));
ok("termin starosty z logistyki (pt 5 gru, za 8 dni)", /Logistyka[\s\S]*za 8 dni/.test(m3), m3);
ok("bez daty: orientacyjnie początek sesji + Data szacowana", /początek sesji/.test(m3) && (await p.locator(".st-term .est-badge").count()) >= 1, m3);
ok("krok 3: zdanie o planie nad listą terminów", await p.evaluate(() => { const n = document.querySelector(".st-note"), l = document.querySelector(".st-terms"); return !!n && !!(n.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING); }), "");
ok("krok 3: przy dacie starosty „Inna data u Ciebie?”, przy szacunku „Znam datę”", /Inna data u Ciebie\?/.test(await p.locator(".st-term", { hasText: "Logistyka" }).innerText()) && /Znam datę/.test(await p.locator(".st-term", { hasText: "Podstawy" }).innerText()), "");
ok("plan do najbliższego zaliczenia (logistyka w 14 dni)", /Plan nauki ułożymy do: Logistyka \(zaliczenie za 8 dni\)/.test(m3), m3);
await p.locator(".st-term", { hasText: "Analiza" }).locator("button", { hasText: "Znam datę" }).click(); await p.waitForTimeout(200);
await p.locator(".st-term .st-date").fill("2027-01-20"); await p.waitForTimeout(300);
ok("krok 3: plakietka „Najtrudniejsze” przy Analizie", (await p.locator(".st-term", { hasText: "Analiza" }).locator(".st-hardchip").count()) === 1, "");
ok("własna data: „Twoja data”, data w wierszu", /Twoja data/.test(await p.locator(".st-term", { hasText: "Analiza" }).innerText()), await p.locator(".st-term", { hasText: "Analiza" }).innerText());
await shot(p, "start-3");
await click(p, ".st-go", "Pokaż moją ścieżkę");
ok("po wyborze: baner „Ścieżka gotowa!”", await p.waitForSelector(".lp-banner", { timeout: 1500 }).then(() => true, () => false), "");
await p.waitForTimeout(1500);
// ---- Dziś ----
const md = await main(p);
ok("Dziś: drużyna przedmiotów, ścieżka, Więcej na dziś, pasek XP", (await p.locator(".st-pref .st-mem").count()) === 3 && (await p.locator(".st-pref .st-mem.hard .st-hard-tag").count()) === 1 && (await p.locator(".st-plan .st-path").count()) === 1 && (await p.locator(".st-more").count()) === 1 && (await p.locator(".greet .rk").count()) === 1 && (await p.locator(".greet .st-streak").count()) === 1 && (await p.locator(".greet .st-xp").count()) === 1, md.slice(0, 400));
ok("preferencje: Analiza oznaczona płomieniem, słowo „boss” tylko przy zaliczeniu", /Analiza/.test(await p.locator(".st-mem.hard").getAttribute("title")) && !/boss/i.test(await p.locator(".st-pref").innerText()), "");
ok("plan: Logistyka, wciśnięte „Najbliższy termin” (bez dublującej plakietki)", /Logistyka/.test(await p.locator(".st-plan-h").innerText()) && /Plan do najbliższego zaliczenia\. Zmień na: Analiza matematyczna →/.test((await p.locator(".st-sw").innerText()).replace(/\s+/g, " ")) && (await p.locator(".st-plan .st-why").count()) === 0, await p.locator(".st-plan").innerText());
ok("Dalej w planie bez tematu, który jest już dziś 2. lekcją", !(await p.locator(".st-node.st-day").allInnerTexts()).join(" ").includes(await p.locator(".st-node.st-les b").nth(1).innerText()), await p.locator(".st-node.st-day").allInnerTexts());
ok("ścieżka: 2 lekcje, dni planu, boss na mecie; tylko 1 „Zaczynamy”", (await p.locator(".st-node.st-les").count()) === 2 && (await p.locator(".st-node.st-day").count()) >= 1 && (await p.locator(".st-node.st-boss").count()) === 1 && (await p.locator(".st-path .st-go").count()) === 1 && (await p.locator(".st-node.st-les").first().evaluate((e) => e.classList.contains("st-now"))), await p.locator(".st-plan").innerText());
ok("pierwsza lekcja = temat z dzisiejszego dnia planu (Lekcja 1)", (await p.locator(".st-node.st-les b").first().innerText()) === "Lekcja 1: Łańcuch dostaw", await p.locator(".st-node.st-les b").first().innerText());
ok("390: „Zaczynamy” pierwszej lekcji na pierwszym ekranie", await p.locator(".st-path .st-go").evaluate((e) => e.getBoundingClientRect().bottom < innerHeight - 70), await p.locator(".st-path .st-go").evaluate((e) => e.getBoundingClientRect().bottom));
// obie lekcje uczą innych tematów (temat główny + pokrewne bez powtórek)
const lekTem = await p.evaluate(() => { const st = Object.entries(localStorage).find(([k]) => k.startsWith("bm-ld:"))?.[1]; const d = st && JSON.parse(st).dzien; return (d?.lekcje || []).map((l) => (l.tematy || [l.temat])); });
ok("2 lekcje bez wspólnych tematów", lekTem.length === 2 && !lekTem[0].some((x) => lekTem[1].includes(x)), lekTem);
const subjOf = async () => p.evaluate(() => [...document.querySelectorAll(".st-node.st-les")].map((e) => e.dataset.sid));
ok("2 lekcje z logistyki", (await subjOf()).length === 2 && (await subjOf()).every((t) => t === "logistyka"), await subjOf());
ok("Staś mówi, ile dni do bossa", /Do bossa \(kolokwium\) zostało 8 dni/.test(await p.locator(".st-plan .st-bubble").innerText()), await p.locator(".st-plan .st-bubble").innerText());
ok("stare karty schowane: „Twój postęp” tylko w Więcej na dziś", (await p.locator("main > .pts-dzis, main > section.pts-dzis").count()) === 0 && !(await p.locator(".st-more").evaluate((e) => e.open)), "");
ok("ścieżka narysowana: linia SVG pod przystankami (pełna do „teraz”, dalej przerywana)", (await p.locator(".st-path > svg.st-trail path.off").count()) === 1, "");
ok("najtrudniejsze ma inną ikonę niż seria (góra, nie płomień)", (await p.locator(".st-mem.hard .st-hard-tag svg path").first().getAttribute("d")).startsWith("M1.5 18.5"), "");
await shot(p, "start-dzis-390");
await p.screenshot({ path: (process.env.OUT || "/tmp/gry-shots") + "/start-dzis-390-full.png", fullPage: true });
// przełącznik
await click(p, ".st-swb");
await p.waitForTimeout(600);
ok("po zmianie: link wraca do Logistyki (za 8 dni)", /Zmień na: Logistyka \(za 8 dni\)/.test((await p.locator(".st-sw").innerText()).replace(/\s+/g, " ")), await p.locator(".st-sw").innerText());
ok("przełącznik → plan do Analizy, 2 lekcje z Analizy", /Analiza/.test(await p.locator(".st-plan-h").innerText()) && (await subjOf()).length === 2 && (await subjOf()).every((t) => t === "analiza-matematyczna"), [await p.locator(".st-plan-h").innerText(), await subjOf()]);
ok("plan Analizy pod własną datę 20.01", /20 sty/.test(await p.locator(".st-plan").innerText()), await p.locator(".st-plan").innerText());
// zapis po odświeżeniu
await p.reload(); await p.waitForTimeout(2500);
ok("po odświeżeniu preferencje zostają (Analiza)", (await p.locator(".st-pref").count()) === 1 && /Analiza/.test(await p.locator(".st-plan-h").innerText()), (await main(p)).slice(0, 300));
// zmiana
await click(p, ".st-pref .btn", "Zmień");
ok("Zmień → wybór z zapisanymi przedmiotami", (await p.locator(".st-start").count()) === 1 && (await p.locator('.st-opt[aria-pressed="true"]').count()) === 3, "");
await click(p, ".st-cancel .link");
ok("Anuluj → z powrotem Dziś", (await p.locator(".st-plan").count()) === 1, "");
// Więcej na dziś
await click(p, ".st-more-s");
ok("Więcej na dziś rozwija stare karty (Twój postęp)", await p.locator(".st-more").evaluate((e) => e.open) && (await p.locator(".st-more .pts-dzis").count()) === 1, "");
ok("bez błędów na stronie", !p.errors.length, p.errors);

// ---- bez zakupu ----
const pref = { subj: [A, M, Z], hard: A, tryb: "auto", at: 1 };
const u = await open({ konto: "darmowe", ls: { "mock-progress": JSON.stringify({ [UID]: { pref } }) } });
const mu = await main(u);
ok("bez zakupu: lekcja 1 otwarta, lekcja 2 zamknięta z ofertą próby/zakupu", (await u.locator(".st-node.st-les").count()) === 2 && (await u.locator(".st-node.st-les.st-lock").count()) === 1 && (await u.locator(".st-node.st-les.st-lock .st-buy").filter({ hasText: /Wypróbuj|Kup dostęp|Zobacz plany|dni za darmo/ }).count()) === 1, mu.slice(300, 1400));
ok("bez zakupu: dni planu zamazane", (await u.locator(".st-node.st-day .st-blur").count()) >= 1, "");
ok("bez zakupu: oferta próby/zakupu zaraz pod pierwszą lekcją (najwyżej mały przewój)", await u.locator(".st-buy").evaluate((e) => e.getBoundingClientRect().bottom < innerHeight * 1.12), await u.locator(".st-buy").evaluate((e) => e.getBoundingClientRect().bottom));
await shot(u, "start-dzis-darmowe");
await u.screenshot({ path: (process.env.OUT || "/tmp/gry-shots") + "/start-dzis-darmowe-full.png", fullPage: true });
ok("bez zakupu: bez poziomego przewijania (390)", await u.evaluate(() => document.documentElement.scrollWidth <= innerWidth), await u.evaluate(() => [document.documentElement.scrollWidth, ...[...document.querySelectorAll("main *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 200).slice(0, 10).map((e) => e.tagName + "." + String(e.className).slice(0, 50) + " sw=" + e.scrollWidth + " cw=" + e.clientWidth + " ox=" + getComputedStyle(e).overflowX)]));
ok("bez zakupu: bez błędów", !u.errors.length, u.errors);
// bez zakupu po lekcji 1: bez „Jeszcze jedna lekcja” (płatna ścieżka), Staś mówi o pełnej wersji
await u.evaluate(() => { for (const k of Object.keys(localStorage)) if (/^bm-ld:/.test(k)) { const v = JSON.parse(localStorage.getItem(k)); if (v?.dzien) { v.done = { ...(v.done || {}), l0: true }; localStorage.setItem(k, JSON.stringify(v)); } } });
await u.reload(); await u.waitForTimeout(2500);
ok("bez zakupu po lekcji 1: bez „Jeszcze jedna lekcja”, Staś o pełnej wersji", !/Jeszcze jedna lekcja/.test(await u.locator("main").innerText()) && /Lekcja na dziś zrobiona/.test(await u.locator(".st-plan .st-bubble").innerText()), await u.locator(".st-plan").innerText());
const u375 = await open({ konto: "darmowe", w: 375, h: 667, ls: { "mock-progress": JSON.stringify({ [UID]: { pref } }) } });
ok("bez zakupu 375: bez poziomego przewijania", await u375.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "");
// przełącznik dotyczy jednego zaliczenia: zapisany wybór „najtrudniejszy” przy innym najbliższym terminie → znowu reguła 14 dni
const sw = await open({ ls: { "mock-progress": JSON.stringify({ [UID]: { pref: { ...pref, tryb: "hard", trybFor: "makroekonomia" } } }) } });
ok("stary wybór z przełącznika (inne zaliczenie) nie blokuje reguły 14 dni", /Logistyka/.test(await sw.locator(".st-plan-h").innerText()), await sw.locator(".st-plan-h").innerText());
const sw2 = await open({ ls: { "mock-progress": JSON.stringify({ [UID]: { pref: { ...pref, tryb: "hard", trybFor: M } } }) } });
ok("wybór „najtrudniejszy” dla tego zaliczenia zostaje", /Analiza/.test(await sw2.locator(".st-plan-h").innerText()), await sw2.locator(".st-plan-h").innerText());
// w trakcie sesji termin szacowany = nieznany (nie „zaliczenie dziś”)
const ses = await page(b, { konto: "platne", ls: { ...ls0, "mock-progress": JSON.stringify({ [UID]: { pref: { subj: [A, Z], hard: A, tryb: "auto", at: 1 } } }) } });
await ses.clock.setFixedTime(new Date("2027-02-05T17:00:00+01:00")); await ses.goto(BASE + "index.html#/"); await ses.waitForTimeout(3000);
const msx = await ses.locator(".st-plan").innerText();
ok("w trakcie sesji: „Trwa sesja, wpisz swoją datę”, bez „Zaliczenie jest dziś”", /Trwa sesja, wpisz swoją datę/.test(msx) && !/Zaliczenie jest dziś/.test(msx), msx);
// przedmiot planu bez lekcji: lekcje z innych przedmiotów z wyjaśnieniem
const ob = await open({ ls: { "mock-progress": JSON.stringify({ [UID]: { pref: { subj: [A, "makroekonomia"], hard: "makroekonomia", tryb: "auto", at: 1 } } }) } });
ok("plan bez lekcji: zdanie, że dobieramy z innych przedmiotów", /dobieramy z innych Twoich przedmiotów/.test(await ob.locator(".st-plan").innerText()), await ob.locator(".st-plan").innerText());
// krok 3: plakietka „Najtrudniejsze”
// data szacowana (początek sesji): bez rozpiski dzień po dniu, pole daty od razu, lekcje są
const es = await open({ ls: { "mock-progress": JSON.stringify({ [UID]: { pref: { subj: [A, Z], hard: Z, tryb: "auto", at: 1 } } }) } });
const mes = await es.locator(".st-plan").innerText();
ok("szacunek: bez dni planu, Staś o szacunku, pole daty, 2 lekcje", (await es.locator(".st-node.st-day").count()) === 0 && /na razie szacunek/.test(mes) && (await es.locator(".st-plan .st-date").count()) === 1 && (await es.locator(".st-node.st-les").count()) === 2, mes);
// krok 3: data czeka na „Gotowe”; „Anuluj” ją porzuca
await es.goto(BASE + "index.html#/wybor"); await es.waitForTimeout(800);
await click(es, ".st-go"); await click(es, ".st-go");
await es.locator(".st-term", { hasText: "Podstawy" }).locator("button", { hasText: "Znam datę" }).click(); await es.waitForTimeout(200);
await es.locator(".st-term .st-date").fill("2027-01-25"); await es.waitForTimeout(300);
ok("krok 3: wpisana data widać od razu („Twoja data”)", /Twoja data/.test(await es.locator(".st-term", { hasText: "Podstawy" }).innerText()), await es.locator(".st-term", { hasText: "Podstawy" }).innerText());
await click(es, ".st-cancel .link");
ok("Anuluj: data nie zapisana (plan dalej na szacunku)", /na razie szacunek/.test(await es.locator(".st-plan").innerText()), await es.locator(".st-plan").innerText());
// dzień testu w planie (zaliczenie jutro): krok „Pełny próbny test” jest „teraz”; po podejściu dziś jest zrobiony, a „teraz” przechodzi na lekcję
const prefL = { subj: [M, A], hard: M, tryb: "auto", at: 1 };
const td = async (prog) => { const q = await page(b, { konto: "platne", ls: { ...ls0, "mock-progress": JSON.stringify({ [UID]: prog }) } });
  await q.clock.setFixedTime(new Date("2026-12-04T12:00:00+01:00")); await q.goto(BASE + "index.html#/"); await q.waitForTimeout(3000); return q; };
const tA = await td({ pref: prefL });
ok("dzień testu: krok testu jest „teraz”, Staś mówi „test i …”", (await tA.locator(".st-node.st-step.st-now").count()) === 1 && /Dziś test i/.test(await tA.locator(".st-plan .st-bubble").innerText()), await tA.locator(".st-plan").innerText());
const tB = await td({ pref: prefL, exams: { "logistyka-CW": { att: [{ at: new Date("2026-12-04T10:00:00+01:00").getTime(), kind: "full", pct: 70 }] } } });
ok("po teście dziś: krok zrobiony, „teraz” na lekcji 1", (await tB.locator(".st-node.st-step.st-done").count()) === 1 && (await tB.locator(".st-node.st-les").first().evaluate((e) => e.classList.contains("st-now"))), await tB.locator(".st-plan").innerText());
const tF = await page(b, { konto: "darmowe", ls: { ...ls0, "mock-progress": JSON.stringify({ [UID]: { pref: prefL } }) } });
await tF.clock.setFixedTime(new Date("2026-12-04T12:00:00+01:00")); await tF.goto(BASE + "index.html#/"); await tF.waitForTimeout(3000);
ok("bez zakupu: krok testu zamknięty, „teraz” na lekcji 1", (await tF.locator(".st-node.st-step.st-lock").count()) === 1 && (await tF.locator(".st-node.st-les").first().evaluate((e) => e.classList.contains("st-now"))), await tF.locator(".st-plan").innerText());
ok("dni planu poza kolejnością tabulacji", (await tA.locator(".st-node.st-day .st-dot").evaluateAll((es) => es.every((e) => e.tabIndex === -1))), "");
// „Później”
const pz = await open();
await click(pz, ".st-nav .st-back", "Później");
ok("Później → dziś stare Dziś bez wyboru", (await pz.locator(".st-start").count()) === 0 && (await pz.locator(".st-plan").count()) === 0, (await main(pz)).slice(0, 200));
const pz2 = await open({ ls: { "bm-start-later-n": "2", "bm-start-later": "1" } });
ok("po 2× Później: stare Dziś z małym zaproszeniem, bez wymuszania", (await pz2.locator(".st-start").count()) === 0 && (await pz2.locator(".st-invite").count()) === 1, (await main(pz2)).slice(0, 200));
await click(pz2, ".st-invite .btn");
ok("zaproszenie → wybór", (await pz2.locator(".st-start").count()) === 1, "");
await click(pz2, ".st-nav .st-back", "Później");
ok("Później na #/wybor wraca do Dziś", (await pz2.locator(".st-start").count()) === 0 && (await pz2.locator(".st-invite").count()) === 1, pz2.url());

// ---- ciemny, komputer, EN ----
const dk = await open({ dark: true, ls: { "mock-progress": JSON.stringify({ [UID]: { pref } }) } });
ok("ciemny: „teraz” limonkowy z ciemnym tekstem", await dk.locator(".st-now .st-dot").evaluate((e) => getComputedStyle(e).backgroundColor === "rgb(205, 242, 94)"), "");
const rm = await page(b, { konto: "platne", ls: { ...ls0, "mock-progress": JSON.stringify({ [UID]: { pref } }) }, ctx: { reducedMotion: "reduce" } });
await rm.goto(BASE + "index.html#/"); await rm.waitForSelector(".st-now .st-dot", { timeout: 15000 }); await rm.waitForTimeout(500);
ok("ograniczony ruch: „teraz” bez pulsu", await rm.locator(".st-now .st-dot").evaluate((e) => getComputedStyle(e).animationName === "none"), "");
await shot(dk, "start-dzis-ciemny");
const dk2 = await open({ dark: true });
await shot(dk2, "start-1-ciemny");
const wide = await open({ w: 1280, h: 900, ls: { "mock-progress": JSON.stringify({ [UID]: { pref } }) } });
await shot(wide, "start-dzis-1280");
ok("1280: bez poziomego przewijania", await wide.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "");
const en = await page(b, { konto: "platne", lang: "en", ls: { ...ls0, "mock-progress": JSON.stringify({ [UID]: { pref } }) } });
await en.clock.setFixedTime(new Date("2026-11-27T17:00:00+01:00")); await en.goto(BASE + "index.html#/"); await en.waitForTimeout(3000);
await shot(en, "start-dzis-en");
const me = await en.locator("main").innerText();
const plLeft = ["Twoje preferencje", "Twój plan nauki", "Najtrudniejsze", "Uczysz się", "Więcej na dziś", "Zaczynamy", "Najbliższe zaliczenie", "Najtrudniejszy dla Ciebie", "Zmień"].filter((x) => me.includes(x));
ok("EN: bez polskich napisów nowego Dziś", !plLeft.length, plLeft);
const en0 = await page(b, { konto: "platne", lang: "en", ls: ls0 });
await en0.clock.setFixedTime(new Date("2026-11-27T17:00:00+01:00")); await en0.goto(BASE + "index.html#/"); await en0.waitForTimeout(3000);
const me0 = await en0.locator("main").innerText();
const plLeft0 = ["Czego chcesz", "Zaznacz", "Krok", "Odznacz"].filter((x) => me0.includes(x));
ok("EN: krok 1 bez polskich napisów", !plLeft0.length, plLeft0);
// ---- 375: mieści się bez przewijania w bok, krok 1 widać przycisk ----
const s375 = await open({ w: 375, h: 667, ls: { "mock-progress": JSON.stringify({ [UID]: { pref } }) } });
ok("375: bez poziomego przewijania", await s375.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "");
const h375 = await s375.evaluate(() => document.querySelector("main").scrollHeight);
ok("375: Dziś krótkie (≤ 2400 px)", h375 <= 2400, h375);
await s375.screenshot({ path: (process.env.OUT || "/tmp/gry-shots") + "/start-dzis-375-full.png", fullPage: true });

await b.close();
for (const w of wyniki) console.log(w.join(" "));
const bad = wyniki.filter((w) => w[0] === "✗").length;
console.log(`${wyniki.length - bad}/${wyniki.length}`);
process.exit(bad ? 1 : 0);
