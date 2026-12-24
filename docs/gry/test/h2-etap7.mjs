// Wygląd H2, etap 7: Kalendarz (dni, dziś) i Terminy w motywach.
// BASE=http://127.0.0.1:8801/ node docs/gry/test/h2-etap7.mjs
import { chromium, OUT, open, tester, fps } from "./h2-lib.mjs";
const { ok, end } = tester();
const b = await chromium.launch();
const lum = (c) => { const m = c.match(/\d+(\.\d+)?/g).map(Number).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
const cr = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
for (const dark of [false, true]) for (const [w, hh] of [[375, 812], [1280, 900]]) {
  const n = `${dark ? "ciemny" : "jasny"}-${w}`;
  const p = await open(b, { dark, w, h: hh, hash: "/terms" });
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${OUT}/h2e7-${n}-terminy.png`, fullPage: true });
  // Lista terminów od 24.12.2026 jest w wyglądzie „spokojna zieleń”: etap5-sprzedaz.mjs i terminy-kalendarz.mjs.
  ok(`${n}: Terminy bez poziomego przewijania`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "");
  await p.evaluate(() => { location.hash = "#/calendar"; }); await p.waitForTimeout(1800);
  await p.screenshot({ path: `${OUT}/h2e7-${n}-kalendarz.png`, fullPage: true });
  const day = await p.locator(".cal .day").first().evaluate((e) => getComputedStyle(e).borderBottomWidth).catch(() => "brak");
  const today = await p.locator(".day.today").first().evaluate((e) => { const c = getComputedStyle(e), a = getComputedStyle(e, "::after"), d = e.querySelector(".dn") || e; return { anim: a.animationName, shadow: c.boxShadow, col: getComputedStyle(d).color, bg: c.backgroundColor }; }).catch(() => null);
  // Przejrzyście (7.12.2026): płaskie dni miesiąca z cienkim brzegiem zamiast klawiszy 3D – mniej szumu w siatce.
  ok(`${n}: dni kalendarza płaskie (brzeg ≤ 2 px)`, day === "brak" || parseFloat(day) <= 2, day);
  ok(`${n}: dziś wyróżnione (pulsuje kilka razy) i czytelne`, !today || (today.anim === "h-today" && cr(today.col, today.bg) >= 4.5), today);
  ok(`${n}: Kalendarz bez poziomego przewijania`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "");
  ok(`${n}: bez błędów w konsoli`, p.errors.length === 0, p.errors);
  await p.close();
}
for (const th of ["riwiera", "pink"]) {
  const p = await open(b, { theme: th, hash: "/terms" });
  const bb = await p.locator(".tr-lista .tr-w").first().evaluate((e) => getComputedStyle(e).borderBottomWidth).catch(() => "brak");
  ok(`motyw ${th}: wiersze terminów bez stylu H2`, bb !== "4px", bb);
  await p.close();
}
const f = await open(b, { hash: "/terms" });
const v = await fps(f, async () => { await f.mouse.wheel(0, 1500); await f.waitForTimeout(400); await f.evaluate(() => { location.hash = "#/calendar"; }); await f.waitForTimeout(600); await f.mouse.wheel(0, 800); });
console.log("   fps przy CPU 4× (Terminy → Kalendarz):", v);
ok("płynność: ≥ 45 fps przy CPU 4×", v >= 45, v);
await f.close();
await b.close();
end();
