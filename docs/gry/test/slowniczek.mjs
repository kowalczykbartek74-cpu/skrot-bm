// Słowniczek (29.12.2026): wybór przedmiotu, działy z lekcji, definicja po dotknięciu, szukanie w obu językach, ćwiczenie, EN, szerokości.
// Pojęcia z publicznego sylabus-pojecia.json, lekcje i działy zmyślone. python3 -m http.server 8765 --bind 127.0.0.1; PW_FROM=<package.json> node docs/gry/test/slowniczek.mjs
import fs from "node:fs";
import { chromium, page, shot, BASE } from "./lib.mjs";
const POJ = JSON.parse(fs.readFileSync(new URL("../../../sylabus-pojecia.json", import.meta.url))).subjects;
let zle = 0, n = 0; const ok = (t, w, d) => { n++; if (!w) zle++; console.log(w ? "✓" : "✗", t, w ? "" : JSON.stringify(d)); };
const DZ = [["Podstawy", "Basics"], ["Zastosowania", "Applications"]], materials = {}, glossary = {};
for (const [sid, list] of Object.entries(POJ)) {
  for (let i = 0; i < 4; i++) materials[`${sid}-${i}`] = { subjectId: sid, kind: "lesson", order: i + 1, title: "Lesson " + (i + 1), v: 2, quizCount: 0, createdAt: i, krotko: { pl: "Temat " + (i + 1), en: "Topic " + (i + 1) }, dzial: { nr: (i >> 1) + 1, pl: DZ[i >> 1][0], en: DZ[i >> 1][1] } };
  // ostatnie pojęcie bez lekcji → „Dodatkowe pojęcia”; pierwsze w dwóch lekcjach → liczy się raz, przy pierwszej
  glossary[sid] = { at: 1, terms: list.map((t, i) => ({ en: t.en, pl: t.pl, def: t.defEn, m: i === list.length - 1 ? [] : i ? [`${sid}-${i % 4}`] : [`${sid}-3`, `${sid}-0`] })) };
}
const LS = { "mock-docs": JSON.stringify({ materials, glossary }), "bm-prosto": "1", "bm-start-flag": "1", "bm-ld-flag": "1" };
const b = await chromium.launch();
const open = async (hash, o = {}) => { const p = await page(b, { konto: "platne", w: 375, h: 812, ...o, ls: { ...LS, ...o.ls } }); await p.goto(BASE + "index.html#" + hash); await p.waitForTimeout(2500); return p; };
const A = "analiza-matematyczna", ile = (p) => p.locator(".sl-p:visible").count();
{
  const p = await open("/glossary");
  ok("wejście: karty przedmiotów z liczbą pojęć, bez ściany haseł", await p.locator(".sl .prz-k").count() === Object.keys(POJ).length && await ile(p) === 0 && /pojęć/.test(await p.locator(".sl .prz-k small").first().textContent()), await p.locator(".sl .prz-k").count());
  await shot(p, "sl-start");
  await p.locator("#gl-q").fill("koszt krancowy"); await p.waitForTimeout(300);
  ok("szukanie po polsku bez ogonków: pierwsze pojęcie otwarte, z nazwą przedmiotu", /Marginal cost/.test(await p.locator(".sl-p").first().innerText()) && await p.locator(".sl-p").first().evaluate((e) => e.open) && /Analiza/.test(await p.locator(".sl-p").first().innerText()));
  ok("przy szukaniu karty przedmiotów znikają", !(await p.locator(".sl .prz-k:visible").count())); await shot(p, "sl-szukaj");
  await p.locator("#gl-q").fill("qqqq"); await p.waitForTimeout(200); ok("brak wyników: podpowiedź", /Nic nie pasuje/.test(await p.locator(".sl-wyn").innerText()));
  await p.locator("#gl-q").fill(""); await p.waitForTimeout(200);
  await p.locator(".sl .prz-k", { hasText: "Analiza" }).click(); await p.waitForTimeout(600);
  ok("adres przedmiotu", await p.evaluate(() => location.hash) === "#/glossary/" + A);
  ok("działy z lekcji, na końcu dodatkowe", (await p.locator(".sl-dz > summary > b").allTextContents()).join("|") === "Podstawy|Zastosowania|Dodatkowe pojęcia", await p.locator(".sl-dz > summary > b").allTextContents());
  ok("każde pojęcie dokładnie raz", await p.locator(".sl-p").count() === POJ[A].length && new Set(await p.locator(".sl-p summary b").allTextContents()).size === POJ[A].length);
  ok("otwarty tylko pierwszy dział, w nim nazwy lekcji", (await p.locator(".sl-dz").evaluateAll((d) => d.map((x) => x.open))).join() === "true,false,false" && (await p.locator(".sl-lek h3:visible").allTextContents()).join() === "Temat 1,Temat 2");
  await p.locator(".sl-p:visible").first().locator("summary").click(); await p.waitForTimeout(200);
  ok("dotknięcie pokazuje definicję i drogę do lekcji", await p.locator(".sl-o:visible p").count() >= 1 && await p.locator(".sl-o:visible .link").innerText() === "Otwórz lekcję"); await shot(p, "sl-przedmiot");
  ok("cele dotyku co najmniej 44 px", (await p.locator(".sl :is(button, summary):visible").evaluateAll((e) => e.filter((x) => x.getBoundingClientRect().height < 43.5).map((x) => x.className + x.textContent))).length === 0, await p.locator(".sl :is(button, summary):visible").evaluateAll((e) => e.filter((x) => x.getBoundingClientRect().height < 43.5).map((x) => x.className + x.textContent)));
  ok("jeden zielony przycisk", (await p.locator("#main .btn.primary:visible").allTextContents()).join() === "Ćwicz słówka");
  await p.locator(".sl-wroc .back").click(); await p.waitForTimeout(400); ok("powrót do wyboru przedmiotu", await p.evaluate(() => location.hash) === "#/glossary" && await p.locator(".sl .prz-k").count() > 0);
  await p.goBack(); await p.waitForTimeout(500); ok("„wstecz” w telefonie wraca do przedmiotu", await p.locator(".sl-dz").count() === 3);
  await p.locator("#gl-q").fill("zysk"); await p.waitForTimeout(200); await p.locator("button", { hasText: "Szukaj we wszystkich przedmiotach" }).click(); await p.waitForTimeout(500);
  ok("szukanie przechodzi na wszystkie przedmioty z tym samym słowem", await p.locator("#gl-q").inputValue() === "zysk" && await ile(p) > 0);
  await p.goto(BASE + "index.html#/glossary/" + A); await p.waitForTimeout(800);
  await p.locator(".btn.primary", { hasText: "Ćwicz słówka" }).click(); await p.waitForTimeout(700); ok("„Ćwicz słówka” otwiera ćwiczenie", await p.locator('.lp-card[data-type="match"]').count() > 0);
  ok("bez błędów", !p.errors.length, p.errors); await p.context().close();
}
{
  const p = await open("/glossary/" + A);
  await p.locator("button", { hasText: "Dodaj te pojęcia do fiszek" }).click(); await p.waitForTimeout(300); ok("dodanie do fiszek", /Dodano 11 fiszek/.test(await p.locator(".toast").innerText()));
  await p.locator("button", { hasText: "Zagraj w pary" }).click(); await p.waitForTimeout(500); ok("„Zagraj w pary” otwiera start gry", await p.locator(".modal .sk-seg button", { hasText: "Łatwa" }).count() === 1); await p.context().close();
}
await Promise.all([[360, "pl", "/glossary/ochrona-wlasnosci-intelektualnej"], [360, "en", "/glossary"], [360, "en", "/glossary/" + A], [1280, "pl", "/glossary"], [1280, "pl", "/glossary/" + A], [390, "pl", "/glossary/" + A, "dark"]].map(async ([w, lang, h, tryb]) => {
  const p = await open(h, { w, lang, ctx: tryb ? { colorScheme: tryb } : {}, h: w > 900 ? 900 : 812 }); await p.locator(".sl-p summary:visible").first().click({ timeout: 1000 }).catch(() => {}); await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, pl: [...document.querySelectorAll("#main :is(h1,h2,h3,b,small,button,summary,p,span)")].filter((e) => !e.closest("[translate=no]") && !e.querySelector("[translate=no]") && e.offsetParent && /[ąćęłńóśźż]/i.test(e.textContent)).map((e) => e.textContent.slice(0, 60)) }));
  ok(`${h} ${w} ${lang}: szerokość${lang === "en" ? ", bez polskiego" : ""}`, r.sw <= w && (lang !== "en" || !r.pl.length), r); await shot(p, `sl-${w}-${lang}${h.replace(/\//g, "-").slice(0, 22)}${tryb || ""}`); await p.context().close();
}));
{ const p = await open("/glossary", { konto: "darmowe" }); ok("konto bez dostępu: słowniczek z sylabusa się otwiera", await p.locator(".sl").count() === 1 && !p.errors.length, p.errors); await shot(p, "sl-bez"); await p.context().close(); }
await b.close(); console.log(`${n - zle}/${n}`); process.exit(zle ? 1 : 0);
