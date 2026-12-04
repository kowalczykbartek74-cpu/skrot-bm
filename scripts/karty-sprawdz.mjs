// Kontrola kart teorii (format „zdawalni-karty-teorii” v1, przedmiot-prosto.js → waliduj):
//   node scripts/karty-sprawdz.mjs <plik.karty.json> [<lekcja.json>]
// <lekcja.json>: lekcja z częściami (lesson.sections) i pojęciami (concepts), np. eksport lekcji albo skrót do pisania kart;
// wtedy sprawdza też, czy każda część lekcji ma zagadnienie i czy pojęcia [[…|Pojęcie]] są w lekcji. Kod wyjścia: 0 = bez uwag.
import fs from "fs";
import vm from "vm";
import path from "path";
import { fileURLToPath } from "url";
const dir = path.dirname(fileURLToPath(import.meta.url));
const ctx = { window: {}, document: undefined };
vm.runInNewContext(fs.readFileSync(dir + "/../przedmiot-prosto.js", "utf8"), ctx);
const [plik, lek] = process.argv.slice(2);
if (!plik) { console.error("użycie: node scripts/karty-sprawdz.mjs <plik.karty.json> [<lekcja.json>]"); process.exit(2); }
let doc, lekcja = null;
try { doc = JSON.parse(fs.readFileSync(plik, "utf8")); } catch (e) { console.error(`${plik}: to nie jest poprawny JSON (${e.message})`); process.exit(1); }
if (lek) lekcja = JSON.parse(fs.readFileSync(lek, "utf8"));
const bledy = ctx.window.ZD_PROSTO.waliduj(doc, lekcja);
if (lekcja && doc.mid && lekcja.id && doc.mid !== lekcja.id) bledy.unshift(`mid „${doc.mid}” nie zgadza się z lekcją „${lekcja.id}”`);
const n = (doc.zagadnienia || []).reduce((a, z) => a + (z.karty || []).length + (z.sprawdz ? 1 : 0), 0);
console.log(`${path.basename(plik)}: ${(doc.zagadnienia || []).length} zagadnień, ${n} kart` + (bledy.length ? `, ${bledy.length} uwag:` : ", bez uwag ✓"));
for (const b of bledy) console.log("  - " + b);
process.exit(bledy.length ? 1 : 0);
