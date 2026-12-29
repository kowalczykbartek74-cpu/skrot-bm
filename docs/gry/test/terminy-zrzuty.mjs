// Zrzuty zakładki Terminy (telefon, komputer, ciemny). OUT=/tmp/x PRE=po BASE=http://127.0.0.1:8765/ node docs/gry/test/terminy-zrzuty.mjs
import { chromium, page, BASE, OUT } from "./lib.mjs";
import { deadlines, UID, ZEGAR } from "./terminy-dane.mjs";
const b = await chromium.launch(), PRE = process.env.PRE || "po";
const mat = Object.fromEntries(["makroekonomia", "analiza-matematyczna", "logistyka", "podstawy-finansow"].map((s, i) => ["K" + i, { subjectId: s, kind: "lesson", order: 1, title: "Lesson 1", v: 2, createdAt: 1 }]));
await Promise.all(Object.entries({ telefon: {}, maly: { w: 360, h: 740 }, komputer: { w: 1280, h: 900 }, ciemny: { ctx: { colorScheme: "dark" } }, ciemnyk: { w: 1280, h: 900, ctx: { colorScheme: "dark" } }, starosta: { konto: "starosta" }, en: { lang: "en" }, miesiac: { hash: "/calendar" }, okno: { okno: 1 }, oknopewne: { okno: 2 } }).map(async ([n, o]) => {
  const p = await page(b, { konto: o.konto || "platne", lang: o.lang || "pl", w: o.w || 375, h: o.h || 812, ctx: { deviceScaleFactor: 2, serviceWorkers: "block", ...o.ctx }, ls: { "mock-docs": JSON.stringify({ materials: mat, deadlines }), "mock-progress": JSON.stringify({ [UID]: { joined: "2026-10-01", myEvents: [{ id: "e1", title: "Nauka z grupą", date: "2027-01-12", time: "17:00" }] } }), "bm-group": "C112", "bm-tour": "", "bm-start-flag": "1", "bm-ld-flag": "1", "bm-prosto": "1" } });
  await p.clock.setFixedTime(new Date(ZEGAR)); await p.goto(BASE + "index.html#" + (o.hash || "/terms")); await p.waitForTimeout(3000);
  if (o.okno) { await p.locator(".tr-w .dt-row", { hasText: o.okno === 1 ? "Kolokwium z ćwiczeń (próg" : "Kolokwium z wykładu" }).first().click(); await p.waitForTimeout(700); }
  if (n === "miesiac") { await p.locator('.cal-head button[aria-label="Następny miesiąc"]').click().catch(() => {}); await p.waitForTimeout(300); await p.locator('.cal .day[aria-label*="26 sty"]').click().catch(() => {}); await p.waitForTimeout(400); }
  console.log(n, "w bok:", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), "małe cele:", await p.evaluate(() => [...document.querySelectorAll("#main button, #main a, #main summary")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 44 || r.width < 40); }).map((e) => e.className + ":" + e.textContent.slice(0, 20)).slice(0, 5)), p.errors);
  await p.screenshot({ path: `${OUT}/${PRE}-${n}.png` }); await p.screenshot({ path: `${OUT}/${PRE}-${n}-cala.png`, fullPage: true }); await p.context().close();
}));
await b.close();
