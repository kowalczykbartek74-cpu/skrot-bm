// Terminy (29.12.2026): od razu widać, która data jest potwierdzona, a która przybliżona. Dane: terminy-dane.mjs.
// PW_FROM=/opt/node-tools/package.json BASE=http://127.0.0.1:8765/ node docs/gry/test/terminy-pewnosc.mjs
import { chromium, page, BASE } from "./lib.mjs";
import { deadlines, UID, ZEGAR } from "./terminy-dane.mjs";
const b = await chromium.launch(); let zle = 0;
const ok = (n, w, i) => { console.log(`${w ? "✓" : "✗"} ${n}${w ? "" : " " + JSON.stringify(i)?.slice(0, 500)}`); if (!w) zle++; };
const open = async (o = {}) => {
  const p = await page(b, { konto: "platne", lang: o.lang || "pl", w: o.w || 390, h: 844, ctx: o.dark ? { colorScheme: "dark" } : {}, ls: { "mock-docs": JSON.stringify({ deadlines }), "mock-progress": JSON.stringify({ [UID]: { joined: "2026-10-01" } }), "bm-group": o.g || "C112", "bm-tour": "", "bm-start-flag": "1", "bm-ld-flag": "1" } });
  await p.clock.setFixedTime(new Date(ZEGAR)); await p.goto(BASE + "index.html#/terms"); await p.waitForSelector(".tr-naj"); await p.waitForTimeout(800); return p;
};
const txt = async (l) => (await l.innerText()).replace(/\s+/g, " ");
const wiersz = (p, t) => p.locator(".tr-w", { hasText: t }).first();
await Promise.all([(async () => {
  const p = await open(), stan = (t) => wiersz(p, t).getAttribute("data-stan");
  ok("na górze najbliższy termin ze Stasiem", /Najbliższy termin: za 2 dni 31 gru Obowiązkowy test/.test(await txt(p.locator(".tr-naj"))), await txt(p.locator(".tr-naj")));
  ok("legenda mówi, co znaczą kartki", /Data potwierdzona ok\. Przybliżona, może się zmienić/.test(await txt(p.locator(".tr-leg"))));
  ok("potwierdzona: pełna kartka z ptaszkiem", (await stan("Kolokwium z wykładu")) === "pewna" && await wiersz(p, "Kolokwium z wykładu").locator(".tr-znak").count() === 1);
  ok("przybliżona: „ok.” na kartce i podpis", /^ok\. 15 sty Analiza matematyczna Kolokwium z ćwiczeń \(próg 50%\) Data przybliżona ok\. 17 dni$/.test(await txt(wiersz(p, "Analiza matematyczna"))), await txt(wiersz(p, "Analiza matematyczna")));
  ok("minione zadanie nie jest „potwierdzone”", (await stan("Projekt z IT Tools")) === "byla");
  await p.locator("#tr-m-2027-02 > summary").click(); await p.waitForTimeout(300);
  ok("egzamin w sesji: cały przedział zamiast zmyślonego dnia", /^ok\. 2–15 lut Podstawy zarządzania Egzamin \(próg 60%\) Data przybliżona/.test(await txt(p.locator("#tr-m-2027-02 .tr-w", { hasText: "Podstawy zarządzania" }))), await p.locator("#tr-m-2027-02 .tr-w").allInnerTexts());
  ok("dwie różne daty z dwóch źródeł: żadna z „Jak zaliczyć” nie udaje potwierdzonej", (await p.locator('#tr-m-2027-02 .tr-w[data-date="2027-02-08"]').getAttribute("data-stan")) === "ok");
  await p.locator('.tr-w[data-date="2027-02-08"] .dt-row').click(); await p.waitForTimeout(400); ok("i okno mówi, dlaczego", /Data przybliżona W różnych źródłach są różne daty/.test(await txt(p.locator("#layer")))); await p.keyboard.press("Escape"); await p.waitForTimeout(400);
  await p.locator("#tr-bez > summary").click(); await p.waitForTimeout(300);
  ok("„Bez daty” nie powtarza zaliczeń, które są już na liście", !/Analiza|Makro/.test(await txt(p.locator("#tr-bez"))), await txt(p.locator("#tr-bez")));
  await wiersz(p, "Analiza matematyczna").locator(".dt-row").click(); await p.waitForTimeout(400);
  ok("okno: data przybliżona i co z tym zrobić", /Data przybliżona Prowadzący jeszcze jej nie ogłosił/.test(await txt(p.locator("#layer")))); await p.keyboard.press("Escape"); await p.waitForTimeout(400);
  await wiersz(p, "Kolokwium z wykładu").locator(".dt-row").click(); await p.waitForTimeout(400); ok("okno: data potwierdzona", /Data potwierdzona/.test(await txt(p.locator("#layer"))));
  ok("bez błędów", !p.errors.length, p.errors);
})(), (async () => {
  const p = await open({ lang: "en" }), m = await txt(p.locator("#main"));
  ok("po angielsku", /Next deadline: in 2 days/.test(m) && /Confirmed date/.test(m) && /Approximate, may change/.test(m) && /Overdue/.test(m) && /January/.test(m) && !/Po terminie|przybliżon|Waitlist/i.test(m), m);
})(), ...[[360], [375], [1280], [390, 1]].map(async ([w, dark]) => {
  const p = await open({ w, dark });
  const r = await p.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
    const L = (c) => { const [a, b, d] = c.slice(0, 3).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * a + .7152 * b + .0722 * d; };
    const tlo = (e) => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 250) return c; } return [255, 255, 255, 255]; };
    const kontr = [...document.querySelectorAll(".tr-k *, .tr-st, .tr-ile, .tr-lk.ok")].filter((e) => e.textContent.trim()).map((e) => { const a = L(rgb(getComputedStyle(e).color)), b = L(tlo(e)); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); });
    return { bok: document.documentElement.scrollWidth - innerWidth, male: [...document.querySelectorAll("#main button, #main a, #main summary")].filter((e) => { const q = e.getBoundingClientRect(); return q.width && q.height < 44; }).length, kontrast: Math.min(...kontr) };
  });
  ok(`${w}px${dark ? " ciemny" : ""}: bez przewijania w bok, cele ≥ 44 px, kontrast ≥ 4,5`, r.bok <= 0 && !r.male && r.kontrast >= 4.5, r);
})]);
await b.close(); console.log(zle ? `BŁĘDY: ${zle}` : "wszystko dobrze"); process.exit(zle ? 1 : 0);
