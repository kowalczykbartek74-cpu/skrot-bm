// Motyw, spójność (1.12.2026): jedna ciepła paleta w jasnym zielonym, etykiety zwykłym pismem, stały pastel przedmiotu,
// przycisk z samą ikoną nigdy pusty. Zegar jak w h2-lib: 6.11.2026 17:00.
// Uruchom: python3 -m http.server <port> w repo, BASE=http://127.0.0.1:<port>/ node docs/gry/test/motyw-spojnosc.mjs
import { chromium, page, BASE } from "./lib.mjs";
import { docs as D0, UID, A, M, Z, tester } from "./h2-lib.mjs";
const { ok, end } = tester();
const docs = { ...D0, deadlines: { kl: { title: "Kolokwium z logistyki", subjectId: M, type: "kolokwium", part: "CW", date: "2026-11-14", createdAt: 1 } } };
const LS = { "mock-docs": JSON.stringify(docs), "mock-progress": JSON.stringify({ [UID]: { pref: { subj: [A, M, Z], hard: A, tryb: "auto" } } }), "bm-start-flag": "1", "bm-ld-flag": "1" };
const b = await chromium.launch();
const open = async (o = {}) => { const p = await page(b, { konto: "platne", w: o.w || 390, h: 844, ls: LS, ctx: o.dark ? { colorScheme: "dark" } : {} });
  await p.clock.setFixedTime(new Date("2026-11-06T17:00:00+01:00")); await p.goto(BASE + "index.html#" + (o.hash || "/")); await p.waitForTimeout(3000); return p; };
const go = async (p, h) => { await p.evaluate((h) => { location.hash = "#" + h; }, h); await p.waitForTimeout(900); };
const lum = (c) => { const m = c.match(/\d+(\.\d+)?/g).map(Number).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
const cr = (a, c) => (Math.max(lum(a), lum(c)) + 0.05) / (Math.min(lum(a), lum(c)) + 0.05);
// Kolory i kształty widocznych elementów ekranu: chłodne ramki i tła sprzed motywu, wersaliki w etykietach, puste przyciski.
const spis = () => { const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const hex = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return d[3] < 250 ? null : "#" + [d[0], d[1], d[2]].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase(); };
  const ZIMNE = new Set(["#BFCEC5", "#7F9286", "#CBD8D0", "#E1E8DD", "#BFCBBA", "#EDF1EA", "#DDE7D8", "#F4F5F0", "#F7F8F4", "#E2E9E5", "#EAF5EE", "#F5F8F6", "#EEF3F0"]);
  const zimne = [], wers = [], puste = [];
  for (const e of document.body.querySelectorAll("*")) { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || e.closest("svg, #skrot-wm")) continue; const c = getComputedStyle(e); if (c.visibility === "hidden") continue;
    const nazwa = e.tagName.toLowerCase() + "." + [...e.classList].slice(0, 3).join(".");
    for (const v of [c.backgroundColor, +parseFloat(c.borderTopWidth) ? c.borderTopColor : "", +parseFloat(c.borderBottomWidth) ? c.borderBottomColor : ""]) { const h = v && hex(v); if (h && ZIMNE.has(h)) zimne.push(nazwa + " " + h); }
    if (e.matches(".eyebrow, .sk-kick, .lp-kick, .st-nd, .st-krok, .typechip") && c.textTransform === "uppercase") wers.push(nazwa);
    if (e.matches("button, a.btn") && !e.textContent.trim() && !e.querySelector("svg, img, i, span") && !e.matches(".switch, .scrim, [class*='sw'], [class*='dot'], [class*='sq'], [class*='day']") && r.width >= 24 && c.backgroundImage === "none") puste.push(nazwa + " „" + (e.getAttribute("aria-label") || "") + "”"); }
  return { zimne: [...new Set(zimne)], wers: [...new Set(wers)], puste: [...new Set(puste)] }; };

// ---- jasny zielony ----
let p = await open();
const tok = await p.evaluate(() => { const c = getComputedStyle(document.documentElement); return Object.fromEntries(["--line", "--h-line", "--h-field", "--green-50", "--green-100", "--h-acc-soft", "--green-200", "--h-orange"].map((k) => [k, c.getPropertyValue(k).trim().toUpperCase()])); });
ok("jasny: --line = --h-line, --green-100 = --h-acc-soft, pole ma ciepłą ramkę", tok["--line"] === tok["--h-line"] && tok["--h-line"] === "#D9C7A0" && tok["--green-100"] === tok["--h-acc-soft"] && tok["--h-field"] === "#9A8250" && tok["--green-50"] === "#FFFBF2", tok);
ok("jasny: pomarańczowy tekst na miękkim tle ≥ 4,5:1", cr("rgb(163, 77, 0)", "rgb(255, 232, 204)") >= 4.5 && tok["--h-orange"] === "#A34D00", tok["--h-orange"]);
for (const [n, h] of [["Dziś", "/"], ["Przedmioty", "/materials"], ["przedmiot", "/subject/" + A], ["Kalendarz", "/calendar"], ["Więcej", "/more"], ["Gry", "/gry"], ["Powtórki", "/review"], ["Przygotuj się", "/exam/" + A], ["Zasady", "/grading"], ["wybór", "/wybor"]]) {
  await go(p, h); const s = await p.evaluate(spis);
  ok(`${n}: bez chłodnych ramek i teł sprzed motywu`, s.zimne.length === 0, s.zimne.slice(0, 6));
  ok(`${n}: etykiety zwykłym pismem (bez wersalików)`, s.wers.length === 0, s.wers.slice(0, 6));
  ok(`${n}: żaden przycisk nie jest pusty`, s.puste.length === 0, s.puste.slice(0, 6));
}
// stały pastel i te same inicjały przedmiotu na każdym ekranie
const pc = {};
await go(p, "/materials"); pc.kafel = await p.locator("#subj-grid > .nb", { hasText: "Analiza matematyczna" }).first().evaluate((e) => [getComputedStyle(e).getPropertyValue("--pc").trim(), e.querySelector(".nb-ini")?.textContent]);
await go(p, "/wybor"); pc.wybor = await p.locator(".st-opt", { hasText: "Analiza matematyczna" }).first().evaluate((e) => [getComputedStyle(e).getPropertyValue("--pc").trim(), e.querySelector(".st-av")?.textContent]);
await go(p, "/"); pc.dzis = await p.locator(".st-mem.hard").first().evaluate((e) => [getComputedStyle(e).getPropertyValue("--pc").trim(), e.querySelector(".st-av")?.textContent, getComputedStyle(e.querySelector(".st-av")).backgroundColor, getComputedStyle(e.querySelector(".st-av")).color]);
await go(p, "/subject/" + A); pc.okladka = await p.locator("section.cover").first().evaluate((e) => [getComputedStyle(e).getPropertyValue("--pc").trim(), getComputedStyle(e.querySelector(".pat")).backgroundColor, getComputedStyle(e.querySelector(".pat")).backgroundImage]);
ok("przedmiot ma ten sam pastel na kaflu, w wyborze, na Dziś i na okładce", !!pc.kafel[0] && pc.kafel[0] === pc.wybor[0] && pc.wybor[0] === pc.dzis[0] && pc.dzis[0] === pc.okladka[0], pc);
ok("te same inicjały na kaflu, w wyborze i na Dziś", pc.kafel[1] === pc.wybor[1] && pc.wybor[1] === pc.dzis[1], pc);
ok("kółko przedmiotu na Dziś: ciemne litery na pastelu ≥ 7:1, okładka bez wzoru", cr(pc.dzis[3], pc.dzis[2]) >= 7 && pc.okladka[2] === "none", pc);
// główny przycisk po najechaniu ciemnieje
await go(p, "/");
const hov = await p.evaluate(() => { const bt = document.querySelector(".st-path .st-go"); const przed = getComputedStyle(bt).backgroundColor; return { przed, kolor: getComputedStyle(bt).color }; });
await p.locator(".st-path .st-go").hover(); await p.waitForTimeout(350);
hov.po = await p.locator(".st-path .st-go").evaluate((e) => getComputedStyle(e).backgroundColor);
ok("główny przycisk po najechaniu jest ciemniejszy, biały tekst ≥ 4,5:1", lum(hov.po) < lum(hov.przed) && cr("rgb(255,255,255)", hov.po) >= 4.5, hov);
// przycisk dźwięku w grze ma ikonę
await go(p, "/gry"); await p.locator("#gra-drabina .btn").click(); await p.locator(".gry").waitFor({ timeout: 15000 }); await p.waitForTimeout(600);
const snd = await p.locator('.gry-top .gry-ic[aria-label*="więk"], .gry-top .gry-ic[aria-label="Wycisz"]').first().evaluate((e) => ({ svg: !!e.querySelector("svg"), w: Math.round(e.getBoundingClientRect().width) }));
ok("gra: przycisk dźwięku ma ikonę (nie jest pustym kwadratem)", snd.svg && snd.w >= 40, snd);
const gra = await p.evaluate(spis);
ok("gra: bez chłodnych ramek i teł", gra.zimne.length === 0, gra.zimne.slice(0, 6));
await p.context().close();

// ---- ciemny zielony ----
p = await open({ dark: true, hash: "/materials" });
const dk = await p.evaluate(() => { const e = document.querySelector("#subj-grid > .nb > .nb-top"), c = getComputedStyle(e); return { bg: c.backgroundColor, col: c.color, line: getComputedStyle(document.documentElement).getPropertyValue("--line").trim().toUpperCase() }; });
ok("ciemny: kółko przedmiotu jest pastelowe z ciemnymi literami, linie zostają ciemne", cr(dk.col, dk.bg) >= 7 && lum(dk.bg) > 0.4 && dk.line === "#33493C", dk);
await p.evaluate(() => { const d = document.createElement("div"); d.className = "lp-banner"; d.id = "t-baner"; d.textContent = "Ścieżka gotowa!"; d.style.animation = "none"; document.body.append(d); });
const ban = await p.locator("#t-baner").evaluate((e) => { const c = getComputedStyle(e); return { bg: c.backgroundColor, col: c.color }; });
ok("ciemny: baner u góry ma czytelny tekst (≥ 4,5:1)", cr(ban.col, ban.bg) >= 4.5, ban);
await p.context().close();
await b.close();
end();
