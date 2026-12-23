// Paywall: przepływ kliknięciami (docs/paywall/RAPORT.md). Kłódka → #/dostep → plan, zgody i „Zapłać”; zdarzenia do nauka_paywall;
// zakup po powrocie z płatności liczony z miejscem kłódki. Uruchom jak zrzuty.mjs (BASE, PW_FROM).
import { chromium, page, BASE } from "../gry/test/lib.mjs";
import { docs, UID } from "../gry/test/h2-lib.mjs";

const LS = { "mock-docs": JSON.stringify(docs), "mock-progress": JSON.stringify({ [UID]: {} }), "bm-prosto": "1", "bm-start-flag": "1", "bm-ld-flag": "1" };
let zle = 0;
const ok = (t, w, info) => { console.log(w ? "✓" : "✗", t, w ? "" : JSON.stringify(info)); if (!w) zle++; };
const pw = (p) => p.evaluate(() => (window.__rpc || []).filter((x) => /paywall/.test(x.fn)).map((x) => x.args));

const b = await chromium.launch();
// 1. Kłódka w Terminach → ekran zakupu → zgody i „Zapłać”; kroki otwarty/kup z miejscem „terms”, raz dziennie.
{
  const p = await page(b, { konto: "darmowe", ls: LS });
  await p.goto(BASE + "index.html#/terms"); await p.waitForTimeout(2500);
  await p.click(".locked .btn.primary"); await p.waitForTimeout(800);
  ok("kłódka w Terminach otwiera #/dostep", await p.evaluate(() => location.hash === "#/dostep" && !!document.querySelector(".zk")));
  await p.evaluate(() => window.ZD_APP.render()); await p.waitForTimeout(200); // drugi render tego samego dnia nie liczy się drugi raz
  await p.context().route(/^https:\/\/buy\.stripe\.com\//, (r) => r.fulfill({ status: 204 })); // 204: strona zostaje, więc widać wysłane kroki
  await p.check("#zk-reg"); await p.check("#zk-teraz"); await p.click(".zk-form button[type=submit]"); await p.waitForTimeout(800);
  const z = await pw(p);
  ok("zdarzenia: otwarty i kup z miejscem terms, każde raz", JSON.stringify(z) === JSON.stringify([{ p_krok: "otwarty", p_skad: "terms" }, { p_krok: "kup", p_skad: "terms" }]), z);
  ok("miejsce kłódki zapamiętane do zakupu", (await p.evaluate(() => localStorage.getItem("bm-pw-kup"))) === "terms");
  await p.context().close();
}
// 2. „Wróć” wraca tam, skąd przyszliśmy; „Wypróbuj” liczy krok proba i startuje próbę.
{
  const p = await page(b, { konto: "darmowe", ls: LS });
  await p.goto(BASE + "index.html#/material/A2"); await p.waitForTimeout(2500);
  await p.click(".paywall .btn.primary"); await p.waitForTimeout(800);
  ok("kłódka lekcji: nad tytułem „Lekcja 2: Całki oznaczone: w pełnym dostępie”", (await p.textContent(".zk-co p"))?.includes("Całki oznaczone"));
  await p.click(".zk-x"); await p.waitForTimeout(600);
  ok("„Wróć” wraca do lekcji", await p.evaluate(() => location.hash === "#/material/A2"));
  await p.goBack(); await p.waitForTimeout(300); await p.goForward(); await p.waitForTimeout(800);
  await p.evaluate(() => window.skrot.buy()); await p.waitForTimeout(800);
  // Start próby przeładowuje stronę: kroki zapisujemy też w sessionStorage, żeby przetrwały przeładowanie.
  await p.evaluate(() => { const f = window.skrot.paywallKrok; window.skrot.paywallKrok = (a) => { sessionStorage.setItem("pw-log", JSON.stringify([...JSON.parse(sessionStorage.getItem("pw-log") || "[]"), a])); return f(a); }; });
  await p.click(".zk-proba .btn"); await p.waitForTimeout(2500);
  const z = await p.evaluate(() => JSON.parse(sessionStorage.getItem("pw-log") || "[]"));
  ok("„Wypróbuj” liczy krok proba z miejsca material", z.some((x) => x.p_krok === "proba" && x.p_skad === "material"), z);
  ok("po starcie próby konto ma pełny dostęp", await p.evaluate(() => window.skrot.paid === true));
  await p.context().close();
}
// 3. Powrót z płatności: zakup liczony raz, z miejscem kłódki.
{
  const p = await page(b, { konto: "platne", ls: { ...LS, "bm-pw-kup": "kalendarz-w-telefonie" } });
  await p.goto(BASE + "index.html?platnosc=ok#/"); await p.waitForTimeout(3000);
  const z = await pw(p);
  ok("zakup po powrocie z płatności, z miejscem kłódki", JSON.stringify(z) === JSON.stringify([{ p_krok: "zakup", p_skad: "kalendarz-w-telefonie" }]), z);
  ok("miejsce kłódki wyczyszczone po zakupie", (await p.evaluate(() => localStorage.getItem("bm-pw-kup"))) === null);
  await p.context().close();
}
// 4. Konto z dostępem na #/dostep: bez planów, „Masz pełny dostęp”.
{
  const p = await page(b, { konto: "platne", ls: LS });
  await p.goto(BASE + "index.html#/dostep"); await p.waitForTimeout(2500);
  ok("konto z dostępem: „Masz pełny dostęp”, bez planów", await p.evaluate(() => /Masz pełny dostęp/.test(document.querySelector("#main").innerText) && !document.querySelector(".zk-plan")));
  ok("bez błędów w konsoli", !p.errors.length, p.errors);
  await p.context().close();
}
await b.close();
console.log(zle ? `✗ ${zle} nie przeszło` : "✓ wszystko przeszło");
process.exit(zle ? 1 : 0);
