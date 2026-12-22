// Pętla UX-1, etap 1: pierwszy ekran i jedna ścieżka do próby (kryteria K1–K6 z ~/zdawalni/ux/petla-1.md).
// BASE=http://127.0.0.1:8811/ node docs/gry/test/ux1-etap1.mjs
import { chromium, page, BASE } from "./lib.mjs";
import { tester } from "./h2-lib.mjs";
const { ok, end } = tester();
const b = await chromium.launch();
const CLS = () => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); };
const login = async (o = {}) => {
  const p = await page(b, { konto: "brak", w: o.w || 390, h: o.h || 844, lang: o.lang || "pl", ls: o.ls || {}, ctx: o.dark ? { colorScheme: "dark" } : {} });
  await p.addInitScript(CLS);
  if (o.clock) await p.clock.install({ time: new Date("2026-11-17T10:00:00+01:00") });
  await p.goto(BASE + "index.html" + (o.q || "")); await p.waitForTimeout(o.wait ?? 3000);
  return p;
};
// Dziś gotowe (powitanie narysowane) + chwila na arkusz z afterReady; odporne na wolniejszą maszynę.
const ready = async (p) => { await p.waitForSelector("#main .greet", { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(1200); };
const vis = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent && getComputedStyle(e).visibility !== "hidden").map((e) => { const r = e.getBoundingClientRect(); return { t: e.innerText.trim(), cls: e.className, top: r.top, bottom: r.bottom, bg: getComputedStyle(e).backgroundColor, w: r.width, h: r.height }; }), sel);

// K1, K2, K4–K6 dotyczyły starego ekranu wejścia: teraz sprawdza to wejscie.mjs (etap 2 sprzedaży, 22.12.2026).
// ---------- K3: pasek na Dziś dla konta bez próby ----------
for (const [w, h, dark] of [[390, 844, false], [360, 640, false], [390, 844, true]]) {
  const p = await page(b, { konto: "darmowe", w, h, ls: { "skrot-green": dark ? "dark" : "light" } });
  await p.goto(BASE + "index.html"); await ready(p);
  const bar = (await vis(p, ".uxw-pasek"))[0];
  const ih = await p.evaluate(() => innerHeight);
  ok(`K3 ${w}×${h}${dark ? " ciemny" : ""}: bez znacznika pasek „Masz jeszcze 3 dni za darmo · Włącz” w pierwszym ekranie Dziś (≤ 56 px)`, bar && /Masz jeszcze 3 dni za darmo/.test(bar.t) && /Włącz/.test(bar.t) && bar.bottom <= ih && bar.h <= 56, bar);
  const btn = await p.evaluate(() => { const e = document.querySelector(".uxw-pasek-b"); const r = e?.getBoundingClientRect(); return r && { w: r.width, h: r.height }; });
  ok(`K3 ${w}×${h}${dark ? " ciemny" : ""}: „Włącz” ≥ 44×44 px`, btn && btn.w >= 44 && btn.h >= 44, btn);
  ok(`K3 ${w}×${h}${dark ? " ciemny" : ""}: bez arkusza (brak znacznika)`, !(await p.locator(".uxw-sheet").count()));
  if (w === 390 && !dark) {
    await p.click(".uxw-pasek-b"); await p.waitForTimeout(3500);
    ok("K3: „Włącz” na pasku → próba", (await p.evaluate(() => localStorage.getItem("mock-konto"))) === "proba");
  }
  await p.close();
}
for (const konto of ["platne", "proba-koniec", "starosta"]) {
  const p = await page(b, { konto });
  await p.goto(BASE + "index.html"); await ready(p);
  ok(`K3: konto ${konto}: bez paska „Masz jeszcze 3 dni”`, !(await p.evaluate(() => /Masz jeszcze 3 dni za darmo/.test(document.body.innerText))));
  await p.close();
}

await b.close();
end();
