// Wejście (etap 2 sprzedaży, 22.12.2026): cena i e-mail na pierwszym ekranie, kod z maila, próba bez okien i pytań, „Zaloguj się”, hasło,
// linki z maili (?plan=1, ?proba=1, ?platnosc=ok, #/zapis/…, ?zapisz=), „Inny kierunek”, EN, 360 i 1280 px.
// Baza to atrapa (nic nie idzie do sieci). Uruchom: python3 -m http.server <port> w repo, BASE=http://127.0.0.1:<port>/ node docs/gry/test/wejscie.mjs
import { chromium, page, BASE } from "./lib.mjs";
const b = await chromium.launch(), wyniki = [];
const ok = (n, w, i) => wyniki.push([w ? "✓" : "✗", n, w ? "" : JSON.stringify(i)?.slice(0, 500)]);
const open = async (o = {}) => {
  const p = await page(b, { konto: o.konto || "brak", lang: o.lang || "pl", w: o.w || 390, h: o.h || 844, ls: { "mock-docs": DOCS, "bm-group": "", "bm-sub": "", "bm-tour": "", "bm-start-flag": "1", "bm-ld-flag": "1", "bm-prosto": "1", ...(o.ls || {}) }, ctx: o.ctx || {} });
  p.setDefaultTimeout(8000); await p.goto(BASE + "index.html" + (o.q || "") + (o.hash || "")); await p.waitForTimeout(o.wait || 1500); return p;
};
const krok = (p) => p.evaluate(() => (document.documentElement.classList.contains("needlogin") ? document.getElementById("login").dataset.krok : "aplikacja"));
const rpc = (p, fn) => p.evaluate((f) => window.__rpc.filter((x) => x.fn === f).length, fn);
const tekst = async (p) => (await p.locator("#login").innerText()).replace(/\u00a0/g, " ");
const lek = (o, pl) => ({ subjectId: "makroekonomia", kind: "lesson", order: o, title: "Lesson " + o, v: 2, quizCount: 0, createdAt: o, krotko: { pl, en: "Topic " + o }, dzial: { nr: 1, pl: "Dział", en: "Unit" } });
const DOCS = JSON.stringify({ materials: { K1: lek(1, "Rzadkość"), K2: lek(2, "Popyt") }, materialContent: {} });
const EMAIL = "ola@stud.usz.edu.pl";

// 1. Pierwszy ekran i droga do próby
{
  const p = await open(), t = await tekst(p);
  ok("start: cena, próba, przycisk, jedno pole", (await krok(p)) === "start" && /199 zł raz/.test(t) && /35 zł miesięcznie/.test(t) && (await p.locator("#weStart input:visible").count()) === 1 && /Zacznij 3 dni za darmo/.test(t), t);
  ok("start: bez pytań o kierunek i bez zapisu na listę na pierwszym ekranie", !/Krok \d|Na jakim kierunku/.test(t), t);
  await p.click("#weStart .we-btn");
  ok("pusty e-mail: podpowiedź przy polu, kod nie wysłany", /Wpisz adres e-mail/.test(await p.locator("#weStart .we-err").innerText()) && !(await p.evaluate(() => window.__otp)));
  await p.fill("#we-email", EMAIL); await p.click("#weStart .we-btn"); await p.waitForSelector("#skrot-login-code");
  ok("krok kod: adres na ekranie, pole aktywne, przycisk „Zacznij”", (await krok(p)) === "kod" && (await tekst(p)).includes(EMAIL) && (await p.evaluate(() => document.activeElement.id)) === "skrot-login-code" && (await p.locator("#loginBox .we-btn").innerText()) === "Zacznij");
  ok("ponowne wysłanie dopiero po odliczeniu", await p.locator("#loginBox .we-link").first().isDisabled() && /za \d+ s/.test(await p.locator("#loginBox .we-link").first().innerText()));
  await p.click("#loginBox .we-ico"); await p.click("#weStart .we-btn"); await p.waitForTimeout(300);
  ok("powrót i ten sam e-mail: bez drugiego kodu", (await krok(p)) === "kod" && (await p.evaluate(() => window.__otp)) === 1);
  await p.fill("#skrot-login-code", "000000"); await p.waitForTimeout(400);
  ok("zły kod: komunikat, dalej w kroku kod", /Zły kod/.test(await p.locator("#loginBox .we-err").innerText()) && (await krok(p)) === "kod");
  await p.reload(); await p.waitForTimeout(1500);
  ok("po odświeżeniu strony dalej pole na kod", (await krok(p)) === "kod", await krok(p));
  await p.fill("#skrot-login-code", "123456"); await p.waitForSelector(".dt-karta, .dt", { timeout: 12000 }).catch(() => {}); await p.waitForTimeout(1500);
  const m = await p.locator("main").innerText();
  ok("dobry kod: od razu Dziś, próba włączona", (await krok(p)) === "aplikacja" && (await p.evaluate(() => localStorage.getItem("mock-konto"))) === "proba" && /Próba: jeszcze 3 dni/.test(m), m.slice(0, 400));
  ok("bez okien, wycieczki i pytań na start", (await p.locator("#layer .scrim, .tour, .st-start").count()) === 0, await p.locator("#layer").innerText().catch(() => ""));
  ok("wejście bez błędów w konsoli", !p.errors.length, p.errors); await p.context().close();
}
// 2. „Zaloguj się”: nie włącza próby; hasło
{
  const p = await open(); await p.click("#weLog"); await p.waitForSelector("#skrot-login-email");
  ok("logowanie: jedno pole i link do hasła", (await krok(p)) === "login" && /Zaloguj się hasłem/.test(await tekst(p)));
  await p.click("text=Zaloguj się hasłem"); await p.fill("#skrot-login-email", EMAIL); await p.click("#loginBox .we-btn");
  ok("hasło: puste hasło ma komunikat", /Wpisz hasło/.test(await p.locator("#loginBox .we-err").innerText()));
  await p.click("#loginBox .we-ico"); await p.click("#weLog");
  ok("strona pamięta, że ostatnio było hasło", (await krok(p)) === "haslo", await krok(p));
  await p.click("text=Wyślij kod na maila"); await p.fill("#skrot-login-email", EMAIL); await p.click("#loginBox .we-btn"); await p.waitForSelector("#skrot-login-code");
  ok("kod z „Zaloguj się”: przycisk „Zaloguj się”", (await p.locator("#loginBox .we-btn").innerText()) === "Zaloguj się");
  await p.fill("#skrot-login-code", "123456"); await p.waitForSelector(".dt", { timeout: 12000 }).catch(() => {}); await p.waitForTimeout(1000);
  ok("samo logowanie nie zużywa próby, Dziś ją proponuje", (await p.evaluate(() => localStorage.getItem("mock-konto"))) === "darmowe" && !(await rpc(p, "nauka_proba_start")) && /3 dni za darmo/.test(await p.locator("main").innerText()), (await p.locator("main").innerText()).slice(0, 300));
  await p.context().close();
}
// 3. Błędy: limit maili, próba już wykorzystana
{
  const p = await open({ ls: { "mock-otp-blad": "rate" } }); await p.fill("#we-email", EMAIL); await p.click("#weStart .we-btn"); await p.waitForTimeout(500);
  ok("limit maili: komunikat, zostajemy na ekranie", (await krok(p)) === "start" && (await p.locator("#weStart .we-err").innerText()).length > 10, await p.locator("#weStart .we-err").innerText());
  await p.context().close();
  const q = await open({ konto: "darmowe", q: "?proba=1", ls: { "mock-proba-blad": "wykorzystany" }, wait: 3000 });
  ok("próba już wykorzystana: okno z drogą dalej", (await q.locator("#layer .scrim").count()) === 1 && (await q.locator("#layer button").count()) >= 1, await q.locator("#layer").innerText());
  await q.context().close();
}
{
  const p = await open(); ok("start: klawiatura się nie otwiera sama", (await p.evaluate(() => document.activeElement?.tagName)) !== "INPUT");
  await p.clock.install(); await p.fill("#we-email", EMAIL); await p.click("#weStart .we-btn"); await p.waitForSelector("#skrot-login-code"); await p.clock.runFor(62000);
  const jeszcze = p.locator("#loginBox .we-link").first(); ok("po minucie „Wyślij kod jeszcze raz” działa", await jeszcze.isEnabled());
  await jeszcze.click(); await p.clock.runFor(500); ok("drugi kod wysłany, komunikat i nowe odliczanie", (await p.evaluate(() => window.__otp)) === 2 && /Nowy kod jest w drodze/.test(await tekst(p)) && await jeszcze.isDisabled(), await tekst(p));
  await p.context().close();
  const e = await open({ lang: "en", ls: { "mock-otp-blad": "rate" } }); await e.fill("#we-email", EMAIL); await e.click("#weStart .we-btn"); await e.waitForTimeout(500);
  const t = await e.locator("#weStart .we-err").innerText(); ok("EN: limit maili po angielsku", t.length > 10 && !/[ąćęłńóśźż]/i.test(t), t); await e.context().close();
}
// 4. Linki z maili i po płatności
{
  let p = await open({ q: "?plan=1" }); ok("?plan=1: logowanie z powodem", (await krok(p)) === "login" && /żeby wybrać plan/.test(await tekst(p)), [await krok(p), await tekst(p)]); await p.context().close();
  p = await open({ q: "?platnosc=ok" }); ok("?platnosc=ok bez sesji: „Płatność przyjęta”", (await krok(p)) === "login" && /Płatność przyjęta/.test(await tekst(p)), [await krok(p), await tekst(p)]); await p.context().close();
  p = await open({ q: "?proba=1", ls: { "skrot-konto-bylo": "1" } }); ok("?proba=1 bez sesji, znane konto: ekran próby, nie „Zaloguj się”", (await krok(p)) === "start", await krok(p));
  await p.fill("#we-email", EMAIL); await p.click("#weStart .we-btn"); await p.waitForSelector("#skrot-login-code"); await p.fill("#skrot-login-code", "123456"); await p.waitForSelector(".dt", { timeout: 12000 }).catch(() => {}); await p.waitForTimeout(1000);
  ok("… i po kodzie próba działa", (await p.evaluate(() => localStorage.getItem("mock-konto"))) === "proba"); await p.context().close();
  p = await open({ konto: "darmowe", q: "?proba=1", wait: 4000 }); ok("?proba=1 na koncie: próba włączona, Dziś", (await p.evaluate(() => localStorage.getItem("mock-konto"))) === "proba" && (await p.locator(".dt").count()) === 1); await p.context().close();
  p = await open({ hash: "#/zapis/potwierdz.abcdefghijklmnopqrstuvwxyz0123456789" }); ok("link z listy oczekujących: potwierdzenie przyciskiem", (await krok(p)) === "zapis" ? /Potwierdzam zapis/.test(await tekst(p)) : false, [await krok(p), (await tekst(p)).slice(0, 200)]); await p.context().close();
  p = await open({ q: "?zapisz=plan" }); ok("?zapisz=: od razu okno „Inny kierunek”", (await p.locator("dialog.we-okno[open]").count()) === 1 && /Inny kierunek/.test(await p.locator("dialog.we-okno").innerText())); await p.context().close();
}
// 5. Okna, klawiatura, EN, szerokości
{
  const p = await open({ w: 360, h: 740 });
  await p.click("#weOferta"); const t = await p.locator("dialog.we-okno").innerText();
  ok("„Co dostajesz”: 115 lekcji, 2. semestr w przygotowaniu, projekt niezależny", /115 lekcji/.test(t) && /2\. semestr: w przygotowaniu/.test(t) && /niezwiązany z uczelnią/.test(t), t);
  await p.keyboard.press("Escape"); await p.waitForTimeout(200); ok("Esc zamyka okno, fokus wraca", (await p.locator("dialog.we-okno").count()) === 0 && (await p.evaluate(() => document.activeElement.id)) === "weOferta");
  await p.click("#weInny"); await p.locator("dialog .we-btn").click(); ok("„Inny kierunek”: bez danych komunikat", (await p.locator("dialog .we-err").innerText()).length > 5); await p.keyboard.press("Escape");
  ok("360: bez poziomego przewijania", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const male = await p.locator("#weStart button:visible, #weStart input:visible, #login .we-link:visible").evaluateAll((e) => e.filter((x) => x.getBoundingClientRect().height < 43.5).map((x) => x.innerText));
  ok("360: cele dotyku od 44 px", !male.length, male); await p.context().close();
  const e = await open({ lang: "en" }), te = (await tekst(e)).replace(/zł|Uniwersytetu Szczecińskiego/g, "");
  ok("EN: bez polskich tekstów", !/[ąćęłńóśźż]/i.test(te), te.match(/.*[ąćęłńóśźż].*/gi)); await e.context().close();
  const k = await open({ w: 1280, h: 800 }); ok("1280: przycisk na pierwszym ekranie, bez przewijania w bok", await k.locator("#weStart .we-btn").evaluate((x) => x.getBoundingClientRect().bottom < innerHeight && document.documentElement.scrollWidth <= innerWidth)); await k.context().close();
}
await b.close();
for (const w of wyniki) console.log(w.join(" "));
const zle = wyniki.filter((w) => w[0] === "✗").length; console.log(`${wyniki.length - zle}/${wyniki.length}`); process.exit(zle ? 1 : 0);
