// Terminy i Kalendarz prościej (11.12.2026): kalendarz pokazuje dzień dopiero po dotknięciu, filtry się zapamiętują;
// Terminy mają zakładki, dalsze miesiące są zwinięte, odhaczone trafia do „Zrobione”.
// BASE=http://127.0.0.1:8801/ node docs/gry/test/terminy-kalendarz.mjs      (zegar testu: pt 6.11.2026 17:00)
import { chromium, open, tester, docs, UID } from "./h2-lib.mjs";
const { ok, end } = tester();
const dl = (o) => ({ createdAt: Date.now() - 5e8, createdBy: UID, ...o });
const DOCS = { ...docs, deadlines: {
  d1: dl({ title: "Kolokwium 1: PKB", type: "kolokwium", subjectId: "makroekonomia", date: "2026-11-10", time: "10:00" }),
  d2: dl({ title: "Raport z logistyki", type: "zadanie", subjectId: "logistyka", date: "2026-11-09", time: "23:59" }),
  d3: dl({ title: "Projekt: analiza SWOT", type: "projekt", subjectId: "podstawy-zarzadzania", date: "2027-01-18" }),
  d4: dl({ title: "Egzamin z analizy", type: "egzamin", subjectId: "analiza-matematyczna", date: "2027-02-05" }),
} };
const LS = { "mock-docs": JSON.stringify(DOCS), "mock-progress": JSON.stringify({ [UID]: { myEvents: [{ id: "e1", date: "2026-11-11", time: "18:00", title: "Nauka do kolokwium", kind: "nauka" }] } }) };
const b = await chromium.launch();

// ---------- Kalendarz, telefon ----------
{ const p = await open(b, { konto: "platne", hash: "/calendar", ls: LS });
  const A = ".cal-agenda ";
  ok("kalendarz: na starcie żaden dzień nie jest otwarty (podpowiedź zamiast listy)", await p.locator(A + ".cal-day.is-empty").isVisible() && await p.locator(A + ".ag-rows").count() === 0);
  const day = p.locator(A + ".ag-sd").nth(4); // wt 10.11: kolokwium
  ok("kalendarz: dzień z kolokwium ma czerwoną kropkę, dzień z wpisem niebieskie kółko", await day.locator(".ag-sd-dots i.x").count() === 1 && await p.locator(A + ".ag-sd").nth(5).locator(".ag-sd-dots i.m").count() === 1);
  await day.click(); await p.waitForTimeout(300);
  const txt = await p.locator(A + ".cal-day").innerText();
  ok("kalendarz: po dotknięciu dnia widać jego kartę z kolokwium", /10 lis/.test(txt) && /Kolokwium 1: PKB/.test(txt) && await day.getAttribute("aria-pressed") === "true", txt);
  ok("kalendarz: w karcie dnia można dodać wpis i ją zamknąć", await p.locator(A + ".cal-day-f .btn").isVisible() && await p.locator(A + ".cal-day-x").isVisible());
  await day.click(); await p.waitForTimeout(300);
  ok("kalendarz: drugie dotknięcie dnia zamyka kartę", await p.locator(A + ".cal-day.is-empty").isVisible());
  const f = p.locator(".cal-fb.f-zal");
  await f.click(); await p.waitForTimeout(300);
  ok("kalendarz: filtr „Zaliczenia” wyłączony chowa czerwoną kropkę", await f.getAttribute("aria-pressed") === "false" && await p.locator(A + ".ag-sd-dots i.x").count() === 0);
  await p.reload(); await p.waitForTimeout(2500);
  ok("kalendarz: filtr zapamiętany po odświeżeniu", await p.locator(".cal-fb.f-zal").getAttribute("aria-pressed") === "false" && await p.evaluate(() => localStorage.getItem("bm-calf")) === "cls,zad,moje");
  ok("kalendarz (telefon): bez błędów i poziomego przewijania", p.errors.length === 0 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p.errors);
  await p.close(); }

// ---------- Kalendarz, komputer ----------
{ const p = await open(b, { konto: "platne", hash: "/calendar", w: 1280, h: 900, ls: LS });
  const cell = p.locator('.cal .day[aria-label*="10 lis"]');
  ok("kalendarz (komputer): w kratkach same kropki, bez napisów", await p.locator(".cal .day .ev").count() === 0 && await cell.locator(".ag-sd-dots i.x").count() === 1 && (await cell.innerText()).trim() === "10");
  ok("kalendarz (komputer): na starcie podpowiedź zamiast karty dnia", await p.locator(".cal-dayp .cal-day.is-empty").isVisible());
  await cell.click(); await p.waitForTimeout(300);
  ok("kalendarz (komputer): po kliknięciu dnia karta obok siatki", /Kolokwium 1: PKB/.test(await p.locator(".cal-dayp .cal-day").innerText()) && await cell.getAttribute("aria-pressed") === "true");
  await p.locator(".cal-dayp .cal-day-f .link").click(); await p.waitForTimeout(300);
  ok("kalendarz (komputer): „Więcej szczegółów” pokazuje pełny wiersz terminu", await p.locator(".cal-dayp .cal-day-full .term").count() === 1);
  ok("kalendarz (komputer): bez błędów", p.errors.length === 0, p.errors);
  await p.close(); }

// ---------- Terminy ----------
{ const p = await open(b, { konto: "platne", hash: "/terms", ls: LS });
  const tabs = await p.locator(".th-tabs [role=tab]").evaluateAll((ts) => ts.map((t) => [t.querySelector("span").textContent, +t.querySelector(".c").textContent, t.getAttribute("aria-selected")]));
  const n = Object.fromEntries(tabs.map(([l, c]) => [l, c]));
  ok("terminy: 4 zakładki, „Wszystko” wybrana, liczniki się zgadzają", tabs.length === 4 && tabs[0][2] === "true" && n.Wszystko === n.Zaliczenia + n["Do oddania"] && n["Do oddania"] >= 2 && n.Zrobione === 0, tabs);
  ok("terminy: bez mini-kalendarza i starych filtrów", await p.locator(".th-minical, .tchip").count() === 0);
  const sec = await p.locator(".th-main > .tl-sec").evaluateAll((ss) => ss.map((s) => [s.tagName, s.className, s.tagName === "DETAILS" ? s.open : true]));
  ok("terminy: najbliższa sekcja rozwinięta, dalsze miesiące zwinięte", sec.length >= 2 && sec[0][2] === true && sec.filter((s) => /k-mon/.test(s[1])).slice(sec[0][1].includes("k-mon") ? 1 : 0).every((s) => s[0] === "DETAILS" && !s[2]), sec);
  const rows = await p.locator(".th-main .tl:visible").evaluateAll((rs) => rs.map((r) => ({ ico: !!r.querySelector(".tl-ico svg"), w: r.querySelector(".tl-ico").getBoundingClientRect().width, tick: !!r.querySelector(".tl-end .tl-tick"), prep: !!r.querySelector(".tl-end .tl-prep") })));
  ok("terminy: każdy wiersz ma ikonę rodzaju ≥ 36 px i najwyżej jeden przycisk po prawej", rows.length >= 2 && rows.every((r) => r.ico && r.w >= 36 && !(r.tick && r.prep)), rows);
  await p.getByRole("tab", { name: /Do oddania/ }).click(); await p.waitForTimeout(300);
  ok("terminy: „Do oddania” bez kolokwiów i egzaminów", await p.locator(".th-main .tl-ico.k-zal, .th-main .tl-ico.k-egz").count() === 0 && await p.locator(".th-main .tl").count() === n["Do oddania"]);
  await p.locator(".th-main .tl-tick").first().click(); await p.waitForTimeout(1600);
  await p.getByRole("tab", { name: /Zrobione/ }).click(); await p.waitForTimeout(300);
  ok("terminy: odhaczone trafia do zakładki „Zrobione”", await p.locator(".tl.done").count() === 1 && await p.locator('.th-tabs [role=tab][aria-selected="true"] .c').textContent() === "1");
  ok("terminy: bez błędów i poziomego przewijania", p.errors.length === 0 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p.errors);
  await p.close(); }
await b.close();
end();
