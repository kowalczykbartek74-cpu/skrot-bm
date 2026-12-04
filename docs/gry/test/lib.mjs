// Wspólne dla testów Playwright: lokalny serwer (python3 -m http.server 8765 w katalogu repo) + atrapa Supabase.
import { createRequire } from "module";
import fs from "fs";
const require = createRequire(process.env.PW_FROM || process.env.HOME + "/matura-app/package.json");
export const { chromium } = require("playwright");
const DIR = new URL("./", import.meta.url).pathname;
export const BASE = process.env.BASE || "http://127.0.0.1:8765/";
export const OUT = process.env.OUT || "/tmp/gry-shots";
fs.mkdirSync(OUT, { recursive: true });
// Katalog v24 prosto z SQL (jedno źródło prawdy): wstawiany w atrapę w miejsce /*KATALOG_V24*/null.
const SQL24 = fs.readFileSync(DIR + "../../../supabase/skrot-v24-kosmetyki.sql", "utf8");
const KAT24 = SQL24.match(/nauka_sklep_katalog\(\) returns jsonb[\s\S]*?select '(\[[\s\S]*?\])'::jsonb/)[1].replace(/''/g, "'");
export const KATALOG24 = JSON.parse(KAT24);
// ux-5: na katalog v24 nakładamy pozycje z v41/v42 (Riwiera, Jachtklub) i ceny/progi motywów z v59 – jak w bazie po migracjach.
for (const f of ["skrot-v41-riwiera.sql", "skrot-v42-jachtklub.sql"]) { try { const m = fs.readFileSync(DIR + "../../../supabase/" + f, "utf8").match(/poz jsonb := '(\{[^']*\})'::jsonb/); const it = m && JSON.parse(m[1]); if (it && !KATALOG24.some((x) => x.id === it.id)) KATALOG24.splice(KATALOG24.filter((x) => x.typ === "motyw").length, 0, it); } catch {} }
try {
  const m = fs.readFileSync(DIR + "../../../supabase/skrot-v59-motywy-ceny.sql", "utf8").match(/nauka_motywy_cfg\(\) returns jsonb[\s\S]*?select '(\{[\s\S]*?\})'::jsonb/);
  export_cfg: { const cfg = JSON.parse(m[1]); for (const it of KATALOG24) if (it.typ === "motyw" && cfg[it.theme]) Object.assign(it, cfg[it.theme]); }
} catch {}
// ux-5: v60 – bez miejsc gabloty w sklepie, nagrody za poziomy 15/17/20 za Złotą ramką.
try {
  const m = fs.readFileSync(DIR + "../../../supabase/skrot-v60-start-gablota.sql", "utf8").match(/dodaj jsonb := '(\[[\s\S]*?\])'::jsonb/);
  for (let i = KATALOG24.length - 1; i >= 0; i--) if (/^gablota:[23]$/.test(KATALOG24[i].id)) KATALOG24.splice(i, 1);
  const za = KATALOG24.findIndex((x) => x.id === "ramka:zlota") + 1;
  if (m && !KATALOG24.some((x) => x.id === "ramka:platynowa")) KATALOG24.splice(za || KATALOG24.length, 0, ...JSON.parse(m[1]));
} catch {}
const ATRAPA = fs.readFileSync(DIR + "atrapa-supabase.js", "utf8").replace("/*KATALOG_V24*/null", JSON.stringify(KATALOG24));
export async function page(browser, { konto = "platne", v13 = "1", lang = "pl", w = 390, h = 844, ls = {}, ctx: more = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...more });
  await ctx.route(/supabase-js@[\d.]+\/dist\/umd\/supabase\.min\.js/, (r) => r.fulfill({ contentType: "text/javascript", body: ATRAPA }));
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => (/supabase-js/.test(r.request().url()) ? r.fallback() : r.abort()));
  await ctx.route(BASE + "index.html*", async (r) => { const res = await r.fetch(); let b = await res.text(); b = b.replace(/(<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase[^"]*")\s+integrity="[^"]*"/, "$1"); r.fulfill({ response: res, body: b }); });
  await ctx.addInitScript(([konto, v13, lang, extra]) => {
    if (sessionStorage.getItem("init-done")) return; sessionStorage.setItem("init-done", "1");
    localStorage.setItem("mock-konto", konto); localStorage.setItem("mock-v13", v13);
    if (konto !== "brak") localStorage.setItem("sb-zkyxujkdrovfzpasocmv-auth-token", "{}");
    localStorage.setItem("bm-group", "C111"); localStorage.setItem("bm-tour", "1"); localStorage.setItem("bm-sub", "A");
    localStorage.setItem("skrot-lang", lang);
    // Etap 6 „Dla Ciebie na dziś”: blok jest dla wszystkich; stare testy ekranu Dziś sprawdzają stare karty (?ld=0 w tej przeglądarce).
    // Testy bloku (lekcja-dnia*.mjs) nadpisują to przez ls: { "bm-ld-flag": "1" } albo ?ld=1.
    localStorage.setItem("bm-ld-flag", "0");
    // Start 27.11.2026 (wybór przedmiotów + Dziś z preferencjami): stare testy Dziś mają stare Dziś; test start.mjs nadpisuje bm-start-flag.
    localStorage.setItem("bm-start-flag", "0");
    // Przedmiot prościej (4.12.2026): stare testy ekranu przedmiotu i lekcji sprawdzają stary wygląd; test przedmiot-prosto.mjs nadpisuje bm-prosto = "1".
    localStorage.setItem("bm-prosto", "0");
    for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, v);
  }, [konto, v13, lang, ls]);
  const p = await ctx.newPage();
  p.errors = [];
  p.on("pageerror", (e) => p.errors.push(String(e)));
  p.on("console", (m) => { if (m.type() === "error" && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) p.errors.push(m.text()); });
  return p;
}
export const shot = (p, name) => p.screenshot({ path: `${OUT}/${name}.png` });
