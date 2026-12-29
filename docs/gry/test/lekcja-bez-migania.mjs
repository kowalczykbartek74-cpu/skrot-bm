// Wejście na lekcję prosto z linku (29.12.2026): zanim wczyta się nowy ekran, nie może mignąć stary (kroki Przeczytaj, Fiszki, Quiz); tak samo ekran przedmiotu.
// Dane sztuczne. Uruchom jak przedmiot-prosto.mjs.
import { chromium, page, BASE } from "./lib.mjs";
const A = "analiza-matematyczna", T = (en, pl) => ({ en, pl });
const sec = (h) => ({ h, intuition: "Intuition " + h, body: "Body of " + h + ".", simple: "Prościej o " + h, check: { q: "Check " + h + "?", options: ["Yes", "No"], correct: 0, why: "Because." } });
const docs = { materials: { L1: { subjectId: A, kind: "lesson", order: 1, title: "Lesson 1", v: 2, createdAt: 1, krotko: T("Short", "Funkcje test"), dzial: { nr: 1, pl: "Dział", en: "Unit" } } },
  materialContent: { L1: { v: 2, quiz: [], concepts: [], lesson: { v2: 2, sections: [sec("A"), sec("B")], formulas: [], exit: [{ q: "Exit?", options: ["a", "b"], correct: 0, why: "y" }] } } } };
let no = 0;
const ok = (n, c, x) => { if (!c) no++; console.log(`${c ? "✓" : "✗"} ${n}${c ? "" : " " + JSON.stringify(x)}`); };
const b = await chromium.launch();
for (const [nazwa, hash, plik] of [["lekcja, wolny plik nowego ekranu", "/material/L1", "przedmiot-prosto.js"], ["lekcja, wszystko szybko", "/material/L1", null], ["przedmiot, wolny plik nowego ekranu", "/subject/" + A, "przedmiot-prosto.js"], ["lekcja, plik nowego ekranu nie dochodzi", "/material/L1", "brak"]]) {
  const p = await page(b, { konto: "platne", w: 390, h: 844, ls: { "mock-docs": JSON.stringify(docs), "bm-prosto": "1" } });
  if (plik) await p.context().route(/przedmiot-prosto\.js/, async (r) => { if (plik === "brak") return r.abort(); await new Promise((d) => setTimeout(d, 2500)); return r.continue(); });
  await p.addInitScript(() => { window.EKRANY = []; new MutationObserver(() => {
    const t = document.querySelector("#app, main")?.innerText?.replace(/\s+/g, " ").trim().slice(0, 160) || "";
    if (t && t !== window.EKRANY.at(-1)) window.EKRANY.push(t);
  }).observe(document, { childList: true, subtree: true }); });
  await p.goto(BASE + "index.html#" + hash); await p.waitForTimeout(plik ? 5500 : 3000);
  const e = await p.evaluate(() => window.EKRANY), nowy = await p.locator(".ps").count();
  if (plik === "brak") { ok(nazwa + ": strona nie staje, jest dotychczasowy ekran", /Przeczytaj/.test(e.at(-1) || ""), e); continue; }
  ok(nazwa + ": na końcu nowy ekran", nowy > 0, e.at(-1));
  const stare = await p.evaluate(() => window.EKRANY.filter((x) => /Przeczytaj.*(Fiszki|Quiz)|Ładuję materiał|krok 1 z|Prowadzący/.test(x)));
  ok(nazwa + ": stary ekran nie miga", !stare.length, stare);
  if (process.env.POKAZ) console.log(e);
  ok(nazwa + ": bez błędów", !p.errors.length, p.errors);
}
await b.close(); process.exit(no ? 1 : 0);
