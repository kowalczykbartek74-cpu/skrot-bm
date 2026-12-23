// Pętla UX-1, etap 3: koniec próby jako wydarzenie (kryteria K1–K5 z ~/zdawalni/ux/petla-1.md).
// BASE=http://127.0.0.1:8811/ node docs/gry/test/ux1-etap3.mjs
import fs from "fs";
import { execSync } from "child_process";
import { chromium, page, BASE } from "./lib.mjs";
import { tester, docs as H2DOCS, UID } from "./h2-lib.mjs";
const { ok, end } = tester();
const b = await chromium.launch();
const ROOT = new URL("../../../", import.meta.url).pathname;
const ready = async (p, sel = "#main .greet") => { await p.waitForSelector(sel, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(1500); };
const KONIEC = { "skrot-proba-do": "2026-11-14T17:00:00+01:00" };
async function open(o = {}) {
  const ls = { "mock-docs": JSON.stringify(o.docs || H2DOCS), "skrot-green": o.dark ? "dark" : "light", "bm-ld-flag": "1", ...(o.ls || {}) };
  const p = await page(b, { konto: o.konto || "proba-koniec", w: o.w || 390, h: o.h || 844, lang: o.lang || "pl", ls, ctx: o.dark ? { colorScheme: "dark" } : {} });
  await p.clock.setFixedTime(new Date(o.time || "2026-11-17T10:00:00+01:00"));
  await p.goto(BASE + "index.html" + (o.q || "")); await ready(p, o.sel);
  return p;
}
const vis = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { t: e.innerText.replace(/\s+/g, " ").trim(), top: r.top, bottom: r.bottom, h: Math.round(r.height), w: Math.round(r.width), ih: innerHeight }; }, sel);

// ---------- K1: przełącznik przypomnienia na ekranie zakupu w próbie (powitanie próby usunięte 22.12.2026) ----------
for (const lang of ["pl", "en"]) for (const dark of [false, true]) {
  if (lang === "en" && dark) continue;
  const p = await open({ konto: "proba", lang, dark });
  await p.evaluate(() => window.ZD_APP.go({ view: "dostep" })); await p.waitForSelector(".uxw-przyp", { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const lab = document.querySelector(".uxw-przyp"), inp = lab?.querySelector("input"); if (!lab) return null; const rr = lab.getBoundingClientRect(), ri = inp.getBoundingClientRect();
    return { txt: lab.innerText.replace(/\s+/g, " "), checked: inp.checked, role: inp.getAttribute("role"), h: Math.round(rr.height), w: Math.round(rr.width), inpH: Math.round(ri.height), note: document.querySelector(".uxw-przyp-note")?.textContent }; });
  const tag = `${lang}${dark ? " ciemny" : ""}`;
  ok(`K1 ${tag}: na ekranie zakupu przełącznik „${lang === "pl" ? "Przypomnij mi mailem dzień przed końcem próby" : "Email me a day before my trial ends"}”, domyślnie odznaczony`, r && (lang === "pl" ? /Przypomnij mi mailem dzień przed końcem próby/ : /Email me a day before my trial ends/).test(r.txt) && r.checked === false && r.role === "switch", r);
  ok(`K1 ${tag}: cel dotyku przełącznika ≥ 44 px`, r && r.h >= 44 && r.w >= 44, r);
  ok(`K1 ${tag}: notka „${lang === "pl" ? "Jeden mail. Nic nie pobieramy samo." : "One email. Nothing is charged automatically."}”`, r && (lang === "pl" ? r.note === "Jeden mail. Nic nie pobieramy samo." : r.note === "One email. Nothing is charged automatically."), r?.note);
  if (lang === "pl" && !dark) {
    await p.click(".uxw-przyp"); await p.waitForFunction(() => document.querySelector(".uxw-przyp-msg")?.textContent, null, { timeout: 3000 }).catch(() => {});
    const rpc = await p.evaluate(() => (window.__rpc || []).filter((x) => x.fn === "nauka_proba_przypomnij" || x[0] === "nauka_proba_przypomnij"));
    const st = await p.evaluate(() => ({ checked: document.querySelector(".uxw-przyp input").checked, msg: document.querySelector(".uxw-przyp-msg")?.textContent, ls: localStorage.getItem("mock-proba-przypomnij") }));
    ok("K1: włączenie → RPC nauka_proba_przypomnij(true, jezyk) i potwierdzenie", st.checked && st.ls === "true" && /Przypomnimy/.test(st.msg || ""), { st, rpc: rpc.slice(-1) });
  }
  ok(`K1 ${tag}: konsola bez błędów`, !p.errors.length, p.errors);
  await p.close();
}

// ---------- K2: SQL v53 (wynik PGlite) ----------
{
  const sql = fs.readFileSync(ROOT + "supabase/skrot-v53-proba-przypomnienie.sql", "utf8");
  ok("K2 SQL: kolumny przypomnij i przypomniano_at, RPC nauka_proba_przypomnij i nauka_proba_kandydaci (tylko service_role)",
    /add column if not exists przypomnij boolean not null default false/.test(sql) && /add column if not exists przypomniano_at timestamptz/.test(sql)
    && /function public\.nauka_proba_przypomnij\(/.test(sql) && /function public\.nauka_proba_kandydaci\(/.test(sql) && /grant execute on function public\.nauka_proba_kandydaci\(timestamptz\), public\.nauka_proba_przypomniano\(uuid\) to service_role/.test(sql));
  // Wynik PGlite czytamy także, gdy inny plik test/*.sql padnie (kod wyjścia ≠ 0) – liczą się linie v53.
  let out = ""; try { out = execSync("node supabase/test/pglite.mjs 2>&1", { cwd: ROOT, encoding: "utf8" }); } catch (e) { out = String(e.stdout || ""); }
  const z = out.split("\n").filter((l) => /OK Z[1-8]/.test(l));
  ok("K2 PGlite: Z1–Z8 (kandydat przy 24 h i zgodzie, nie po wysłaniu, nie po zakupie, nigdy bez zgody, limit dnia)", z.length >= 14 && /✓ test\/v53\.sql/.test(out), z.length);
}

// ---------- K3: funkcja Edge (test Node) ----------
{
  const out = execSync("node --test tests/ux1-proba-mail.test.js tests/przypomnienia.test.js 2>&1", { cwd: ROOT, encoding: "utf8" });
  ok("K3: funkcja przypomnienia: rodzaj „proba” przed innymi, w limit_dzien, tylko w dzień, dzień końca z kalendarza (tests/ux1-proba-mail.test.js + stare testy)", /ℹ fail 0/.test(out) && +(out.match(/ℹ pass (\d+)/) || [])[1] >= 17, out.match(/ℹ (pass|fail) \d+/g));
}

// ---------- K4: ?plan=1 po zalogowaniu otwiera wybór planu ----------
{
  const p = await open({ konto: "darmowe", q: "?plan=1" });
  const r = await p.evaluate(() => ({ plan: location.hash === "#/dostep" && !!document.querySelector(".zk-plan"), q: location.search }));
  ok("K4: zalogowany + ?plan=1 → ekran zakupu z planami, parametr usunięty z adresu", r.plan && !/plan=/.test(r.q), r);
  await p.close();
  const p2 = await page(b, { konto: "brak" });
  await p2.goto(BASE + "index.html?plan=1"); await p2.waitForTimeout(3000);
  ok("K4: gość + ?plan=1 → po zalogowaniu wybór planu (skrot-buy), parametr usunięty", (await p2.evaluate(() => localStorage.getItem("skrot-buy"))) === "1" && !/plan=/.test(await p2.evaluate(() => location.search)));
  await p2.close();
}

// ---------- K5: „Twoje 3 dni minęły” (sam ekran: zakup.mjs) ----------
{
  // Inne urządzenie / wyczyszczone dane: koniec próby z bazy (v54 nauka_proba_stan) → ekran też się pokazuje.
  const p = await open({ sel: ".zk" });
  ok("K5 inne urządzenie (bez skrot-proba-do): koniec próby z bazy → ekran „Twoje 3 dni minęły”", /Twoje 3 dni minęły/.test(await p.locator(".zk h1").innerText()) && (await p.evaluate(() => localStorage.getItem("skrot-proba-do"))) === "2026-11-14T17:00:00+01:00");
  await p.close();
}
{
  // Kto płacił (płatne konto z zapisanym końcem próby): klucz czyszczony, nigdy „Próba minęła”, także po wygaśnięciu dostępu.
  const p = await open({ konto: "platne", ls: KONIEC });
  ok("K5 płatne: skrot-proba-do wyczyszczony, ekran końca oznaczony jako pokazany", (await p.evaluate(() => [localStorage.getItem("skrot-proba-do"), localStorage.getItem("bm-proba-koniec-pokazane")])).join() === ",1");
  await p.close();
}
for (const [konto, ls, opis] of [["darmowe", KONIEC, "darmowe z możliwą próbą"], ["platne", KONIEC, "płatne"]]) {
  const p = await open({ konto, ls });
  ok(`K5 ${opis}: bez ekranu końca próby`, !(await p.locator(".zk").count()));
  await p.close();
}
{
  // Próba trwa → zapisuje koniec (skrot-proba-do) na później
  const p = await open({ konto: "proba", ls: { "mock-proba-do": "2026-11-19T17:00:00+01:00" } });
  ok("K5: w trakcie próby koniec zapisany w skrot-proba-do", (await p.evaluate(() => localStorage.getItem("skrot-proba-do"))) === "2026-11-19T17:00:00+01:00");
  await p.close();
}
await b.close();
end();
