// Konto i Ustawienia na atrapie: krótka lista Konta (reszta: etap5-sprzedaz.mjs), Postępy, Ustawienia z zakładkami,
// Polecaj w Koncie, narzędzia starosty na osobnym ekranie i angielski bez polskich resztek.
import { chromium, page, BASE, shot } from "./lib.mjs";
const b = await chromium.launch();
const wyniki = []; const ok = (n, w, i) => wyniki.push([w ? "✓" : "✗", n, w ? "" : JSON.stringify(i)?.slice(0, 600)]);
const open = async (p, hash) => { await p.goto(BASE + "index.html" + hash); await p.waitForTimeout(2200); };

// ---- student z pełnym dostępem, telefon
const p = await page(b, { konto: "platne", ls: { "mock-saldo": "156" } });
await open(p, "#/more");
const H = await p.evaluate(() => document.documentElement.scrollHeight);
// 29.12.2026: na górze doszły Staś i szukanie, osiem funkcji stoi w dwóch działach (razem ze stopką ok. 1,6 ekranu)
ok("Konto na telefonie: najwyżej 1,65 ekranu", H < 844 * 1.65, H);
ok("w Koncie nie ma kafli ani przełączników motywów", (await p.locator(".more-tile, .more-themes, .kt [role=switch]").count()) === 0);
await shot(p, "ust-more");
await p.locator(".ps-w", { hasText: "Postępy i nagrody" }).click(); await p.waitForTimeout(500);
ok("profil: #/profil z poziomem i nagrodą", /#\/profil$/.test(p.url()) && (await p.locator(".sk-profile .rk-line").count()) === 1 && (await p.locator(".lv-reward").count()) === 1, p.url());
const post = await p.locator("#main .ps-w b").allInnerTexts();
ok("pod kartą profilu: sklep, ranking, paczka", ["Sklep i monety", "Ranking kierunku", "Paczka i duet"].every((x) => post.includes(x)), post);
await shot(p, "ust-profil");
await p.goBack(); await p.waitForTimeout(400);
await p.locator(".ps-w", { hasText: "Ustawienia" }).click(); await p.waitForTimeout(500);
ok("Ustawienia: na górze grupa i język", (await p.locator(".more-row").allInnerTexts()).slice(0, 2).map((x) => x.split("\n")[0]).join("|") === "Moja grupa|Język strony" && /#\/ustawienia$/.test(p.url()), p.url());
const th = await p.locator(".set-theme").allInnerTexts();
ok("10 kafelków motywów, jasny włączony", th.length === 10 && /✓ Włączony/.test(th[0]), th);
await shot(p, "ust-wyglad");
await p.locator(".set-theme", { hasText: "Zielony ciemny" }).click(); await p.waitForTimeout(500);
ok("klik: zielony ciemny", (await p.evaluate(() => document.documentElement.getAttribute("data-green"))) === "dark" && /✓ Włączony/.test(await p.locator(".set-theme", { hasText: "Zielony ciemny" }).innerText()));
await shot(p, "ust-wyglad-ciemny");
await p.locator(".set-theme", { hasText: "Zielony jasny" }).click(); await p.waitForTimeout(300);
const locked = p.locator(".set-theme.is-locked").first();
if (await locked.count()) { await locked.click(); await p.waitForTimeout(500); ok("zablokowany motyw → sklep", /#\/shop$/.test(p.url()), p.url()); await p.goBack(); await p.waitForTimeout(400); }
await p.locator(".set-tabs .tab", { hasText: "Konto" }).click(); await p.waitForTimeout(300);
const konto = await p.locator(".more-row").allInnerTexts();
ok("zakładka Konto: dostęp, hasło, urządzenia, wyloguj", /#\/ustawienia\/konto$/.test(p.url()) && konto.some((x) => /Konto i dostęp/.test(x)) && konto.some((x) => /Wyloguj/.test(x)), [p.url(), konto]);
await shot(p, "ust-konto");
await open(p, "#/more"); await p.locator(".kt .ps-w", { hasText: "Pomoc" }).click(); await p.waitForTimeout(500);
ok("Pomoc to osobny ekran: własny tytuł, znak i bez zakładek Ustawień", (await p.locator("#main h1").innerText()).trim() === "Pomoc" && (await p.locator("#main h1 .kt-ik").count()) === 1 && (await p.locator(".set-tabs").count()) === 0);
const pomoc = await p.locator(".more-row").allInnerTexts();
ok("Pomoc: pytania i ikona na ekranie telefonu", pomoc.length === 2 && /Pomoc i kontakt/.test(pomoc[0]) && /na ekranie telefonu/.test(pomoc[1]), pomoc);
await open(p, "#/shop");
ok("Polecaj i zarabiaj w sklepie", (await p.locator(".more-row", { hasText: "Polecaj i zarabiaj" }).count()) === 1);
await p.locator(".more-row", { hasText: "Polecaj i zarabiaj" }).click(); await p.waitForTimeout(500);
ok("Polecaj → wraca do Konta", /Konto/.test(await p.locator(".back").first().innerText()));
ok("student: bez błędów w konsoli", p.errors.length === 0, p.errors);

// ---- komputer
const d = await page(b, { konto: "platne", w: 1280, h: 900 });
await open(d, "#/more"); await shot(d, "ust-more-desktop");
await open(d, "#/ustawienia/wyglad"); await shot(d, "ust-wyglad-desktop");
ok("komputer: bez błędów", d.errors.length === 0, d.errors);

// ---- starosta
const s = await page(b, { konto: "starosta", ls: { "bm-starosta": "1" } });
await open(s, "#/more");
// od Panelu kierunków w .staro są 2 wiersze: narzędzia starosty + panel kierunków
ok("starosta: wiersz narzędzi", (await s.locator(".staro .more-row", { hasText: "Narzędzia starosty" }).count()) === 1);
await s.locator(".staro .more-row", { hasText: "Narzędzia starosty" }).click(); await s.waitForTimeout(500);
const narz = await s.locator(".more-row").allInnerTexts();
ok("#/starosta z narzędziami", /#\/starosta$/.test(s.url()) && narz.some((x) => /Panel AI/.test(x)) && narz.some((x) => /Zgłoszenia błędów/.test(x)), narz);
await shot(s, "ust-starosta");
await s.locator(".more-row", { hasText: "Zgłoszenia błędów" }).click(); await s.waitForTimeout(500);
ok("zgłoszenia wracają do narzędzi", /Narzędzia starosty/.test(await s.locator(".back").first().innerText()));
await open(s, "#/more");
await s.locator(".staro [role=switch]").click(); await s.waitForTimeout(400);
ok("tryb starosty wyłączony: brak wiersza narzędzi", (await s.locator(".staro .more-row", { hasText: "Narzędzia starosty" }).count()) === 0);
ok("starosta: bez błędów", s.errors.length === 0, s.errors);

// ---- niezalogowany
const g = await page(b, { konto: "brak" });
await g.addInitScript(() => document.documentElement.classList.remove("needlogin"));
await open(g, "#/more");
ok("gość: widzi „Zaloguj się”", (await g.locator(".kt .ps-w", { hasText: "Zaloguj się" }).count()) === 1);

// ---- angielski
const e = await page(b, { konto: "platne", lang: "en" });
for (const hsh of ["#/more", "#/ustawienia/wyglad", "#/ustawienia/konto", "#/ustawienia/pomoc", "#/profil"]) {
  await open(e, hsh);
  const txt = await e.locator("main").innerText();
  const pl = txt.split("\n").map((l) => l.replace(/Skrót BM/g, "").replace(/przełącz na polski/, "").replace(/\bzł(?= )/g, "")).filter((l) => /[ąęółśżźćń]|\b(motywy|Wygląd|Ustawienia|Konto|Pomoc|poziom|Włączony)\b/.test(l));
  ok(`EN ${hsh}: bez polskich napisów`, pl.length === 0, pl);
}
await open(e, "#/more"); await shot(e, "ust-more-en");

await b.close();
for (const w of wyniki) console.log(w.join(" "));
const bad = wyniki.filter((w) => w[0] === "✗").length;
console.log(`${wyniki.length - bad}/${wyniki.length}`);
process.exit(bad ? 1 : 0);
