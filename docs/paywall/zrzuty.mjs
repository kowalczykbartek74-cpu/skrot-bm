// Paywall: zrzuty i liczby przed/po (docs/paywall/RAPORT.md).
// Uruchom: python3 -m http.server 8791 --bind 127.0.0.1 w repo, potem
//   BASE=http://127.0.0.1:8791/ OUT=docs/paywall/po PW_FROM=<katalog z playwright>/package.json node docs/paywall/zrzuty.mjs
import fs from "fs";
import { chromium, page, BASE, OUT } from "../gry/test/lib.mjs";
import { docs, UID } from "../gry/test/h2-lib.mjs";

// Jak u studentów na produkcji: nowe Dziś, nowy przedmiot, lekcja dnia. pref = najtrudniejszy przedmiot z #/wybor.
const PREF = { subj: ["analiza-matematyczna", "logistyka"], hard: "analiza-matematyczna", tryb: "auto", at: 1 };
const DOCS = { ...docs, deadlines: { k1: { title: "Kolokwium: Analiza matematyczna", type: "kolokwium", subjectId: "analiza-matematyczna", date: "2026-11-20", createdAt: 1 } } };
const LS = (pref) => ({ "mock-docs": JSON.stringify(DOCS), "mock-progress": JSON.stringify({ [UID]: pref ? { pref: PREF } : {} }), "bm-prosto": "1", "bm-start-flag": "1", "bm-ld-flag": "1" });

// Ile słów trzeba przeczytać przed pierwszym przyciskiem i czy główny przycisk mieści się na pierwszym ekranie.
const miara = (p, sel) => p.evaluate((sel) => {
  const box = document.querySelector(sel); if (!box) return { brak: sel };
  const btns = [...box.querySelectorAll("button:not(.back), a.btn")].filter((b) => b.getBoundingClientRect().height > 0);
  const first = btns[0], prim = btns.find((b) => b.classList.contains("primary")) || first;
  let slowa = 0; const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  for (let t; (t = w.nextNode());) { if (first && (first.contains(t) || first.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING)) break; const el = t.parentElement; if (el && el.getClientRects().length) slowa += (t.textContent.match(/\S+/g) || []).length; }
  const r = prim?.getBoundingClientRect();
  // Cena 199 zł widoczna na pierwszym ekranie i niczym nie zasłonięta (sprawdzamy elementFromPoint w jej środku).
  const cena = [...box.querySelectorAll("*")].find((e) => e.children.length === 0 && /^199 zł/.test(e.textContent.trim()) && e.getClientRects().length);
  const rc = cena?.getBoundingClientRect(), widac = !!rc && rc.bottom <= innerHeight && (cena === document.elementFromPoint(rc.left + rc.width / 2, rc.top + rc.height / 2) || cena.contains(document.elementFromPoint(rc.left + rc.width / 2, rc.top + rc.height / 2)));
  return { slowaPrzedPrzyciskiem: slowa, przycisk: prim?.textContent.trim().slice(0, 40), przyciskDolPx: r ? Math.round(r.bottom) : null, ekranPx: innerHeight, nadZgieciem: !!r && r.bottom <= innerHeight && r.top >= 0, wysokoscPx: Math.round(box.scrollHeight), cenaWidac: widac };
}, sel);

const SCENY = [
  ["lekcja-zablokowana", { konto: "darmowe", hash: "/material/A2" }, ".paywall, .pw"],
  ["terminy", { konto: "darmowe", hash: "/terms" }, "#main"],
  ["kup-dostep", { konto: "darmowe", hash: "/materials", akcja: (p) => p.evaluate(() => window.skrot.buy()) }, "#layer .modal, .pw"],
  ["po-probie", { konto: "proba-koniec", hash: "/materials", akcja: (p) => p.evaluate(() => window.skrot.buy()) }, "#layer .modal, .pw"],
];
if (process.env.PO) SCENY.push(["dostep", { konto: "darmowe", hash: "/dostep" }, ".pw"], ["dostep-bez-pref", { konto: "darmowe", hash: "/dostep", pref: false }, ".pw"], ["dostep-komputer", { konto: "darmowe", hash: "/dostep", w: 1280, h: 800 }, ".pw"], ["dostep-en", { konto: "darmowe", hash: "/dostep", lang: "en" }, ".pw"]);

const b = await chromium.launch();
const wyniki = {};
for (const [nazwa, o, sel] of SCENY) {
  const p = await page(b, { konto: o.konto, w: o.w || 390, h: o.h || 844, lang: o.lang || "pl", ls: LS(o.pref !== false) });
  await p.clock.setFixedTime(new Date("2026-11-06T17:00:00+01:00"));
  await p.goto(BASE + "index.html#" + o.hash); await p.waitForTimeout(2500);
  if (o.akcja) { await o.akcja(p); await p.waitForTimeout(1200); }
  wyniki[nazwa] = { ...(await miara(p, sel)), bledy: p.errors.slice(0, 3) };
  await p.screenshot({ path: `${OUT}/${nazwa}.png` });
  if (/^dostep$|po-probie/.test(nazwa)) await p.screenshot({ path: `${OUT}/${nazwa}-cala.png`, fullPage: true });
  await p.context().close();
}
await b.close();
fs.writeFileSync(`${OUT}/liczby.json`, JSON.stringify(wyniki, null, 2));
console.log(JSON.stringify(wyniki, null, 1));
