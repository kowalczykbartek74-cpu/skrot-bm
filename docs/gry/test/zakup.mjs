// Zakup i koniec próby na jednym ekranie (etap 4 sprzedaży, 23.12.2026): plany, zgody, kod polecający, przejście do Stripe (podstawione),
// zapis zgody, „Twoje 3 dni minęły”, zmiana planu 35 → 199 zł, linia o dostępie na Dziś, EN, ciemny, 360 i 1280 px.
// Baza to atrapa. Uruchom: python3 -m http.server <port> w repo, BASE=http://127.0.0.1:<port>/ node docs/gry/test/zakup.mjs
import { chromium, page, BASE } from "./lib.mjs";
const b = await chromium.launch(), UID = "00000000-0000-4000-8000-000000000001"; let zle = 0;
const ok = (n, w, i) => { console.log(`${w ? "✓" : "✗"} ${n}${w ? "" : " " + JSON.stringify(i)?.slice(0, 500)}`); if (!w) zle++; };
const lek = (sid, o) => ({ subjectId: sid, kind: "lesson", order: o, title: `Lesson ${o}`, v: 2, quizCount: 0, createdAt: o, krotko: { pl: `Temat ${o}`, en: `Topic ${o}` }, dzial: { nr: 1, pl: "Dział", en: "Unit" } });
const DOCS = JSON.stringify({ materials: { K1: lek("makroekonomia", 1), K2: lek("makroekonomia", 2), K3: lek("makroekonomia", 3), P1: lek("prawo", 1) }, materialContent: {} });
const open = async (o = {}) => {
  const p = await page(b, { konto: o.konto || "proba", lang: o.lang || "pl", w: o.w || 390, h: o.h || 844, ls: { "mock-docs": DOCS, "mock-progress": JSON.stringify({ [UID]: o.prog || {} }), "bm-group": "C111", "bm-sub": "A", "bm-tour": "", "bm-start-flag": "1", "bm-ld-flag": "1", "bm-prosto": "", ...(o.ls || {}) } });
  p.stripe = null; await p.context().route(/^https:\/\/buy\.stripe\.com\//, (r) => { p.stripe = r.request().url(); r.fulfill({ contentType: "text/html", body: "<p>stripe</p>" }); });
  // __rpc znika przy przejściu do Stripe, więc zapis zgody i kroki trzymamy też tutaj.
  p.zgody = []; p.kroki = []; await p.exposeFunction("__zapisz", (co, x) => { p[co].push(x); });
  await p.addInitScript(() => { const t = setInterval(() => { const sk = window.skrot; if (!sk?.sb || sk.__podglad) return; sk.__podglad = 1; clearInterval(t); const f = sk.sb.rpc.bind(sk.sb); sk.sb.rpc = (fn, a) => { if (fn === "nauka_zgoda") window.__zapisz("zgody", a); if (/paywall/.test(fn)) window.__zapisz("kroki", a.p_krok); if (fn === "nauka_polec_sprawdz") return Promise.resolve({ data: a.p_kod === "OLA2026" ? { ok: true, kod: "OLA2026" } : { ok: false, code: "brak" }, error: null }); return f(fn, a); }; }, 20); });
  p.setDefaultTimeout(8000); await p.goto(BASE + "index.html" + (o.q || "") + "#" + (o.hash || "/dostep")); await p.waitForTimeout(o.wait || 2600); return p;
};
const t = async (p, s = "#main") => (await p.locator(s).innerText()).replace(/\u00a0/g, " ").replace(/\s+/g, " ");
const pay = ".zk-form button[type=submit]", hash = (p) => p.evaluate(() => location.hash);

// 1. Ekran w próbie: wszystko na jednym ekranie, zgody pilnowane, wybór planu, odświeżenie nie czyści formularza, Stripe
{
  const p = await open(), m = await t(p);
  ok("nagłówek, co jest w środku, 2. semestr w przygotowaniu", /Pełny dostęp do Business Management/.test(m) && /2 przedmioty 1\. semestru, 4 lekcje/.test(m) && /Przedmioty 2\. semestru: w przygotowaniu/.test(m), m);
  ok("dwa plany z BLIKIEM, 199 zł zaznaczony, data końca i odnawianie", /199 zł raz BLIK albo karta, bez odnawiania, do 11 lipca 2027/.test(m) && /35 zł miesięcznie BLIK albo karta, odnawia się co miesiąc, anulujesz w każdej chwili/.test(m) && await p.locator("#zk-rok").isChecked(), m);
  ok("jeden zielony przycisk „Zapłać 199 zł” i konto, które dostanie dostęp", (await p.locator("#main .btn.primary").allTextContents()).join() === "Zapłać 199 zł" && /Dostęp dostanie konto student@x\.pl/.test(m));
  ok("bez tabeli, pytań i starych obietnic", !/Pytania przed zakupem|Za darmo i w pełnym|oba semestry|cały rok|do końca 2\. semestru/i.test(m));
  ok("na telefonie bez dolnych zakładek, jest „Zamknij”", !(await p.locator("#nav").isVisible()) && await p.locator(".zk-x").isVisible());
  await p.click(pay); await p.waitForTimeout(200);
  ok("bez zgód: komunikat i fokus na pierwszej, bez płatności", (await p.locator(".zk-err").textContent()) === "Zaznacz obie zgody, żeby zapłacić." && await p.evaluate(() => document.activeElement.id === "zk-reg" && document.activeElement.getAttribute("aria-invalid") === "true") && !p.zgody.length);
  await p.check("#zk-reg"); await p.click(pay); await p.waitForTimeout(200);
  ok("jedna zgoda: fokus na drugiej", (await p.locator(".zk-err").textContent()) === "Zaznacz jeszcze tę zgodę." && await p.evaluate(() => document.activeElement.id === "zk-teraz"));
  await p.check("#zk-teraz"); await p.check("#zk-miesiac");
  ok("wybór 35 zł zmienia przycisk i chowa kod polecający", (await p.locator(pay).textContent()) === "Zapłać 35 zł" && !(await p.locator(".zk-kod").isVisible()));
  await p.evaluate(() => window.ZD_APP.render()); await p.waitForTimeout(300);
  ok("odświeżenie danych nie czyści wyboru ani zgód", await p.locator("#zk-miesiac").isChecked() && await p.locator("#zk-reg").isChecked() && await p.locator("#zk-teraz").isChecked() && (await p.locator(pay).textContent()) === "Zapłać 35 zł");
  await p.click(pay); await p.waitForTimeout(1800); const u = p.stripe && new URL(p.stripe);
  ok("35 zł: właściwy link Stripe, konto i e-mail", !!u && u.pathname === "/bJecN66qS63L4Uj7mLao801" && u.searchParams.get("client_reference_id") === UID && u.searchParams.get("prefilled_email") === "student@x.pl", p.stripe);
  ok("zgoda zapisana raz przed płatnością, z planem i pełnym tekstem", p.zgody.length === 1 && p.zgody[0].p_plan === "miesiac" && p.zgody[0].p_tresc === "Znam i akceptuję Regulamin oraz Politykę prywatności.\nChcę, żeby dostęp do Treści zaczął działać od razu po zapłacie, przed upływem 14 dni na odstąpienie od umowy. Wiem, że przez to tracę prawo odstąpienia od umowy." && p.zgody[0].p_wersja === "2026-12-22", p.zgody);
  ok("kroki do sum: otwarty, potem kup, każdy raz", p.kroki.join() === "otwarty,kup", p.kroki); await p.context().close();
}
// 2. 199 zł z kodem polecającym: zły kod wraca do pola, dobry idzie do Stripe; skróty z linku ?kod=
{
  const p = await open({ q: "?kod=ZLYKOD" });
  ok("kod z linku: pole otwarte i wpisane", await p.locator("#zk-kod").isVisible() && (await p.inputValue("#zk-kod")) === "ZLYKOD");
  await p.check("#zk-reg"); await p.check("#zk-teraz"); await p.click(pay); await p.waitForTimeout(900);
  ok("zły kod: komunikat przy polu, bez zgody i płatności, przycisk znów działa", /Nie ma takiego kodu/.test(await p.locator(".zk-err").textContent()) && await p.evaluate(() => document.activeElement.id === "zk-kod") && !p.stripe && !p.zgody.length && (await p.locator(pay).textContent()) === "Zapłać 199 zł" && await p.locator(pay).isEnabled(), await p.locator(".zk-err").textContent());
  await p.fill("#zk-kod", "ola 2026"); await p.click(pay); await p.waitForTimeout(1800);
  ok("dobry kod: link 199 zł z kodem przy koncie", !!p.stripe && new URL(p.stripe).pathname === "/5kQ00keXo1Nv3QfgXlao800" && new URL(p.stripe).searchParams.get("client_reference_id") === `${UID}__OLA2026` && p.zgody[0]?.p_plan === "rok", p.stripe); await p.context().close();
}
// 3. Koniec próby: ten sam ekran, raz, z drogą dalej
{
  const p = await open({ konto: "proba-koniec", hash: "/", wait: 3600 }), m = await t(p);
  ok("po próbie: „Twoje 3 dni minęły”, najbliższe zaliczenie, plany i zgody razem", (await hash(p)) === "#/dostep" && /Twoje 3 dni minęły Makroekonomia czeka od lekcji 1, .+ (za \d+ dni|jutro|dziś)\. Postępy zostają na koncie\./.test(m) && /199 zł raz/.test(m) && /Znam i akceptuję/.test(m), m);
  ok("po próbie: bez okna na wierzchu", !(await p.locator("#layer .scrim").count()));
  await p.click(".zk-dol"); await p.waitForTimeout(700); const d = await t(p);
  ok("„Zostaję przy darmowej części” → Dziś z linią „Masz darmową część · Kup dostęp”", /^#\/(home)?$/.test(await hash(p)) && /Masz darmową część Kup dostęp/.test(d), d);
  ok("Dziś: dalej jeden zielony przycisk", await p.locator("#main .btn.primary").count() === 1);
  await p.reload(); await p.waitForTimeout(3600); ok("drugie wejście: Dziś, bez ekranu końca próby", /^(#\/(home)?)?$/.test(await hash(p)), await hash(p));
  await p.click(".uxw-linia .link"); await p.waitForTimeout(700); ok("„Kup dostęp” na Dziś otwiera ten sam ekran", (await hash(p)) === "#/dostep" && /Twoje 3 dni minęły/.test(await t(p)));
  await p.click(".zk-x"); await p.waitForTimeout(500); ok("„Zamknij” wraca na Dziś", /^#\/(home)?$/.test(await hash(p))); ok("koniec próby bez błędów", !p.errors.length, p.errors); await p.context().close();
  const z = await open({ konto: "proba-koniec", prog: { done: { K1: 1, K2: 1 } } }); ok("ze zrobionymi lekcjami: „2 lekcje zrobione”", /2 lekcje zrobione\. Makroekonomia: /.test(await t(z)), await t(z)); await z.context().close();
  const q = await open({ konto: "proba-koniec", hash: "/terms", wait: 3600 }); ok("wejście prosto w Terminy: nikogo nie przenosimy", (await hash(q)) === "#/terms"); await q.context().close();
}
// 4. Konto z możliwą próbą: najpierw próba, zakup niżej; „Co jest za darmo?”
{
  const p = await open({ konto: "darmowe" });
  ok("zielony przycisk to próba, „Zapłać” jest drugorzędne", (await p.locator("#main .btn.primary").allTextContents()).join() === "Zacznij 3 dni za darmo" && await p.locator(pay).count() === 1);
  await p.click(".zk-dol"); await p.waitForTimeout(400); ok("„Co jest za darmo?”: pierwsza lekcja każdego przedmiotu", /Pierwsza lekcja z każdego przedmiotu/.test(await t(p, "#layer"))); await p.keyboard.press("Escape");
  await p.click(".zk-proba .btn"); await p.waitForTimeout(3500); ok("próba startuje jednym dotknięciem", (await p.evaluate(() => localStorage.getItem("mock-konto"))) === "proba" && p.kroki.includes("proba"), p.kroki); await p.context().close();
  const d = await open({ konto: "darmowe", hash: "/" }); ok("Dziś: „3 dni za darmo, bez karty · Włącz próbę”", /3 dni za darmo, bez karty Włącz próbę/.test(await t(d)), await t(d)); await d.context().close();
}
// 5. Konto z dostępem; plan miesięczny → 199 zł
{
  const p = await open({ konto: "platne" }); ok("z dostępem: „Masz pełny dostęp”, bez planów", /Masz pełny dostęp/.test(await t(p)) && !(await p.locator(".zk-plan").count()));
  await p.evaluate(() => { window.skrot.plan = "miesiac"; window.skrot.manage(); }); await p.waitForTimeout(400); await p.click('.uxw-porownanie button:has-text("Przejdź na 199 zł")'); await p.waitForTimeout(700); const m = await t(p);
  ok("z 35 zł na 199 zł: jeden plan i przypomnienie o anulowaniu", await p.locator(".zk-plan").count() === 1 && /Po zakupie anuluj plan 35 zł/.test(m) && (await p.locator(pay).textContent()) === "Zapłać 199 zł", m); await p.context().close();
}
// 6. EN: teksty, zgoda zapisana w obu brzmieniach; kontrast ≥ 4,5, dotyk ≥ 44 px, szerokość
{
  const p = await open({ lang: "en", w: 360, h: 740 }), m = await t(p);
  ok("EN: nagłówek, plany, przycisk", /Full access to Business Management/.test(m) && /199 zł once/.test(m) && /35 zł a month/.test(m) && (await p.locator(pay).textContent()) === "Pay 199 zł" && !/[ąćęłńóśźż]/i.test(m.replace(/zł/g, "")), m);
  await p.check("#zk-reg"); await p.check("#zk-teraz"); await p.click(pay); await p.waitForTimeout(1800);
  ok("EN: w zgodzie jest tekst regulaminowy i to, co było na ekranie", /^Znam i akceptuję Regulamin/.test(p.zgody[0]?.p_tresc || "") && /Na ekranie:\nI have read and accept/.test(p.zgody[0]?.p_tresc || "") && !!p.stripe, p.zgody); await p.context().close();
}
const pomiar = (p) => p.evaluate(() => {
  const P = (c) => { const n = (c.match(/[\d.]+/g) || []).map(Number); return c.startsWith("color(") ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1] : n; };
  const L = (c) => { const a = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  const tek = [], male = [];
  for (const e of document.querySelectorAll("#main *")) {
    if (!e.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) || e.closest("[disabled], .vh")) continue; const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (e.matches("button, summary, label.zk-plan, label.zk-zg") && r.height < 43.5) male.push([Math.round(r.height), e.innerText?.slice(0, 30)]);
    const s = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(" "); if (!s) continue;
    let q = e, bg = null; while (q) { const c = P(getComputedStyle(q).backgroundColor); if (c.length === 3 || c[3] > 0.5) { bg = c; break; } q = q.parentElement; }
    const a = L(P(getComputedStyle(e).color)), z = L(bg || [255, 255, 255]); tek.push([+((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)).toFixed(2), s.slice(0, 30)]);
  }
  return { kontrast: tek.sort((x, y) => x[0] - y[0])[0], male, poziomo: document.documentElement.scrollWidth - innerWidth };
});
await Promise.all([["proba", 360, "light", "en"], ["proba-koniec", 390, "dark", "pl"], ["darmowe", 1280, "light", "pl"]].map(async ([konto, w, motyw, lang]) => {
  const p = await open({ konto, w, lang, ls: { "skrot-green": motyw } }), m = await pomiar(p); ok(`${konto} ${w} ${motyw} ${lang}: kontrast ${m.kontrast?.[0]}, dotyk, szerokość, bez błędów`, m.kontrast?.[0] >= 4.5 && !m.male.length && m.poziomo <= 0 && !p.errors.length, [m, p.errors]); await p.context().close(); }));
await b.close(); process.exit(zle ? 1 : 0);
