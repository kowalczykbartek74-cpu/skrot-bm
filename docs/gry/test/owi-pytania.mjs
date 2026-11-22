// Pytania z kolokwium OWI (OWI_PYT): lista w „Jak zaliczyć” na stronie przedmiotu + pytania w próbnym teście.
// Uruchom: python3 -m http.server <port> --bind 127.0.0.1 w katalogu repo, potem BASE=http://127.0.0.1:<port>/ node docs/gry/test/owi-pytania.mjs
import { chromium, page, BASE, OUT } from "./lib.mjs";
const SID = "ochrona-wlasnosci-intelektualnej";
const b = await chromium.launch();
const wyniki = [];
const ok = (n, w, i) => wyniki.push([w ? "✓" : "✗", n, w ? "" : JSON.stringify(i)?.slice(0, 300)]);
const DOCS = { materials: { o1: { subjectId: SID, title: "Author's personal and property rights", quizCount: 2, createdAt: Date.now(), v: 2, source: "sylabus" } },
  deadlines: { d1: { title: "Kolokwium OWI", subjectId: SID, type: "kolokwium", part: "W", date: new Date(Date.now() + 10 * 864e5).toISOString().slice(0, 10), approx: true } },
  materialContent: { o1: { v: 2, tldr: "x", quiz: [{ q: "Dummy?", options: ["a", "b", "c", "d"], correct: 0, explanation: "a" }] } } };
const p = await page(b, { ls: { "mock-docs": JSON.stringify(DOCS) } });
await p.goto(BASE + "index.html#/subject/" + SID); await p.waitForTimeout(2500);
await p.locator("button:has-text('Zaliczenie'), [role=tab]:has-text('Zaliczenie')").first().click(); await p.waitForTimeout(600);
const box = p.locator("#zal-pytania");
ok("sekcja pytań jest na stronie OWI", await box.count() === 1);
ok("17 pytań (14 zamkniętych + 3 otwarte)", await box.locator("details").count() === 17, await box.locator("details").count());
ok("9 z przykładu prowadzącego", await box.locator(".chip:has-text('z przykładu prowadzącego')").count() === 9);
await box.locator("details").first().locator("summary").click();
ok("rozwinięte pytanie pokazuje dobrą odpowiedź", /formalities ✓/.test(await box.locator("details").first().innerText()));
await p.screenshot({ path: `${OUT}/owi-pytania.png`, fullPage: true });
// inny przedmiot nie ma tej sekcji
await p.goto(BASE + "index.html#/subject/makroekonomia"); await p.waitForTimeout(1500);
await p.locator("button:has-text('Zaliczenie'), [role=tab]:has-text('Zaliczenie')").first().click(); await p.waitForTimeout(600);
ok("makroekonomia: zakładka zaliczenia działa", await p.locator("#zal").count() === 1);
ok("inny przedmiot bez sekcji", await p.locator("#zal-pytania").count() === 0);
// próbny test OWI zawiera pytania z OWI_PYT
await p.goto(BASE + "index.html#/exam/" + SID); await p.waitForTimeout(2000);
await p.locator(".plan-test-row button").first().click(); await p.waitForTimeout(1500);
const n = await p.evaluate(() => { const r = JSON.parse(localStorage.getItem("bm-exam-run") || "null"); return r ? r.items.filter((x) => String(x.id).startsWith("z")).length : -1; });
ok("próbny test bierze pytania OWI_PYT", n > 0, n);
ok("bez błędów JS", !p.errors.length, p.errors);
for (const w of wyniki) console.log(w.join(" "));
console.log(`${wyniki.filter((w) => w[0] === "✓").length}/${wyniki.length}`);
await b.close();
