/* Ekran zakupu #/dostep: kroki do sum dziennych (docs/paywall/RAPORT.md). Sama logika: bez DOM i bez bazy. Ekran rysuje index.html → viewDostep.
   1. skadZ(): „skąd przyszedł” jako krótki napis (np. „Kalendarz w telefonie” → „kalendarz-w-telefonie”).
   2. zdarzenie(): czy wysłać krok do nauka_paywall (SQL v64) – każdy krok i źródło najwyżej raz dziennie na przeglądarkę.
   index.html bierze to z window.ZD_DOSTEP, testy z require("./dostep.js"). */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ZD_DOSTEP = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var KROKI = ["otwarty", "proba", "kup", "zakup"];
  var FLAGA = "bm-pw-zd";

  // Krótki, bezpieczny napis (bez polskich liter) – taki sam wzór sprawdza baza.
  function skadZ(t) {
    var s = String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
    return s || "inne";
  }

  // flagi = JSON z localStorage (FLAGA) albo null; dzis = "YYYY-MM-DD". Zwraca { args, flagi } albo null (dziś już wysłane, zły krok).
  // Wysyłamy przed zapisem flagi; gdy baza nie odpowie, krok i tak liczy się raz (lepiej zgubić jeden niż liczyć dwa razy).
  function zdarzenie(flagi, dzis, krok, skad) {
    if (KROKI.indexOf(krok) < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(String(dzis || ""))) return null;
    var f = null;
    try { f = typeof flagi === "string" ? JSON.parse(flagi) : flagi; } catch (e) { f = null; }
    if (!f || f.d !== dzis || !Array.isArray(f.k)) f = { d: dzis, k: [] };
    var z = skadZ(skad), klucz = krok + ":" + z;
    if (f.k.indexOf(klucz) >= 0) return null;
    return { args: { p_krok: krok, p_skad: z }, flagi: { d: dzis, k: f.k.concat(klucz).slice(-60) } };
  }

  return { KROKI: KROKI, FLAGA: FLAGA, skadZ: skadZ, zdarzenie: zdarzenie };
});
