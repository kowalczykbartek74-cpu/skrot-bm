// Wygląd ekranu wejścia (nowy od 22.12.2026): jasny i ciemny, przewijanie strony, cele dotyku ≥ 44 px, kontrast na każdym kroku;
// podpowiedź przy tabeli w polityce prywatności. Co robią przyciski: wejscie.mjs.
import { chromium, page, BASE, shot } from "./lib.mjs";
const b = await chromium.launch();
let bad = 0;
const ok = (t, v, info) => { console.log((v ? "OK  " : "BŁĄD") + " " + t + (v || info === undefined ? "" : "  → " + JSON.stringify(info))); if (!v) bad++; };
const fresh = async (opts) => {
  const p = await page(b, { konto: "brak", ...opts });
  await p.addInitScript(() => { if (!sessionStorage.getItem("k-init")) { sessionStorage.setItem("k-init", "1"); for (const k of ["bm-group", "bm-sub", "skrot-rocznik", "skrot-kierunek"]) localStorage.removeItem(k); } });
  return p;
};
// Najniższy kontrast tekstu w elemencie (WCAG; tło = pierwszy nieprzezroczysty przodek).
const kontrast = () => (s) => {
  const P = (c) => (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number);
  const L = (c) => { const a = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  const out = [];
  document.querySelectorAll(s + " *").forEach((e) => {
    const t = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(" ");
    if (!t || !e.getClientRects().length) return;
    let p = e, bg = null; while (p) { const c = P(getComputedStyle(p).backgroundColor); if (c.length < 4 || c[3] > 0.5) { bg = c; break; } p = p.parentElement; }
    const r1 = L(P(getComputedStyle(e).color)), r2 = L(bg || [255, 255, 255]);
    out.push({ r: (Math.max(r1, r2) + 0.05) / (Math.min(r1, r2) + 0.05), t: t.slice(0, 40) });
  });
  out.sort((a, b) => a.r - b.r);
  return out.slice(0, 3);
};

for (const scheme of ["light", "dark"]) for (const w of [375, 1280]) for (const lang of ["pl", "en"]) {
  const tag = `${scheme} ${w} ${lang}`;
  const p = await fresh({ lang, w, h: w > 900 ? 860 : 812, ctx: { colorScheme: scheme } });
  await p.goto(BASE + "index.html"); await p.waitForSelector("#weStart .we-btn"); await p.waitForTimeout(900);
  ok(`${tag}: bez poziomego przewijania`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const male = await p.evaluate(() => [...document.querySelectorAll("#login button, #login input, #login .we-link")].filter((e) => e.getClientRects().length && e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim() || e.id));
  ok(`${tag}: cele dotyku ≥ 44 px`, !male.length, male);
  const nisko = async (nazwa) => { const k = await p.evaluate(kontrast("#login"), "#login"); ok(`${tag}: ${nazwa}: kontrast tekstu ≥ 4,5:1`, k[0].r >= 4.5, k); };
  await nisko("start"); await shot(p, `wejscie-${scheme}-${w}-${lang}`);
  await p.click("#weOferta"); await nisko("„Co dostajesz”"); await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  await p.click("#weInny"); await p.waitForTimeout(400); await nisko("„Inny kierunek”"); await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  await p.click("#weStart .we-btn"); await nisko("błąd przy polu");
  await p.fill("#we-email", "ola@stud.usz.edu.pl"); await p.click("#weStart .we-btn"); await p.waitForSelector("#skrot-login-code"); await nisko("kod"); await shot(p, `wejscie-kod-${scheme}-${w}-${lang}`);
  ok(`${tag}: konsola bez błędów`, p.errors.length === 0, p.errors);
  await p.context().close();
}
// Polityka prywatności: podpowiedź przy tabeli tylko na wąskim ekranie
for (const [f, w, widac] of [["prywatnosc.html", 375, true], ["prywatnosc.html", 1280, false], ["prywatnosc-en.html", 375, true]]) {
  const p = await page(b, { konto: "brak", w, h: 812 });
  await p.goto(BASE + f);
  ok(`${f} ${w}: podpowiedź przy tabeli ${widac ? "widać" : "ukryta"}`, (await p.locator(".tbl-hint").isVisible()) === widac);
  ok(`${f} ${w}: strona bez poziomego przewijania`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await shot(p, `wyglad-prywatnosc-${f}-${w}`);
  await p.context().close();
}
await b.close();
console.log(bad ? `${bad} błędów` : "wszystko OK");
process.exit(bad ? 1 : 0);
