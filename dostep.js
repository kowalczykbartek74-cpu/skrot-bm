/* Ekran zakupu #/dostep (paywall wg drabiny 0→10, docs/paywall/RAPORT.md). Sama logika: bez DOM i bez bazy.
   1. naglowek(): osobisty nagłówek z najbliższego zaliczenia (startFokus w index.html) albo ogólny.
   2. skadZ(): „skąd przyszedł” jako krótki napis do sum dziennych (np. „Kalendarz w telefonie” → „kalendarz-w-telefonie”).
   3. zdarzenie(): czy wysłać krok paywalla do nauka_paywall (SQL v64) – każdy krok i źródło najwyżej raz dziennie na przeglądarkę.
   index.html bierze to z window.ZD_DOSTEP, testy z require("./dostep.js"). */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ZD_DOSTEP = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  // Prawdziwe opinie studentów (za zgodą, z imieniem i kierunkiem). Pusta lista = sekcji nie ma. Nigdy nie wpisuj zmyślonych.
  // Wzór: { tekst: "…", kto: "Ola, Business Management, 1. rok" }
  var OPINIE = [];
  var KROKI = ["otwarty", "proba", "kup", "zakup"];
  var FLAGA = "bm-pw-zd";

  var MIES_PL = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
  var MIES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  // Biernik po „na”: kolokwium, egzamin, zaliczenie wykładu… (te formy się nie odmieniają albo mają biernik = mianownik).
  var RODZAJ_EN = { kolokwium: "midterm", egzamin: "exam", "zaliczenie wykładu": "lecture test", "zaliczenie laboratorium": "lab test" };
  function dataSlownie(key, en) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ""));
    if (!m) return null;
    var d = +m[3], i = +m[2] - 1;
    return en ? MIES_EN[i] + " " + d : d + " " + MIES_PL[i];
  }
  var zaIle = function (n, en) { return en ? (n <= 0 ? "today" : n === 1 ? "tomorrow" : "in " + n + " days") : n <= 0 ? "dziś" : n === 1 ? "jutro" : "za " + n + " dni"; };

  // f = { przedmiot, rodzaj, data: "YYYY-MM-DD", dni, est } albo null; ogolny = { kierunek } (np. „Business Management · 1. rok”).
  // Zwraca { nad, h1, pod } (nad = mały napis nad tytułem).
  function naglowek(f, ogolny, en) {
    ogolny = ogolny || {};
    var data = f && dataSlownie(f.data, en);
    if (f && data && f.dni >= 0 && f.przedmiot) {
      if (f.est) return {
        nad: f.przedmiot,
        h1: en ? "Get ready for the exam session" : "Przygotuj się na sesję",
        pod: en ? "It starts around " + data + ". The study plan spreads the topics over the days you have left." : "Zaczyna się ok. " + data + ". Plan nauki rozłoży tematy na dni, które zostały.",
      };
      var r = f.rodzaj || "kolokwium";
      return {
        nad: f.przedmiot + " · " + zaIle(f.dni, en),
        h1: en ? "Get ready for your " + (RODZAJ_EN[r] || "exam") + " on " + data : "Przygotuj się na " + r + " " + data,
        pod: f.dni > 1
          ? (en ? "The study plan splits these " + f.dni + " days into short lessons, and a practice test shows what to review." : "Plan nauki rozpisze te " + f.dni + " dni na krótkie lekcje, a próbny test pokaże, co jeszcze powtórzyć.")
          : (en ? "A practice test with a timer shows what to review first." : "Próbny test z timerem pokaże, co powtórzyć w pierwszej kolejności."),
      };
    }
    return {
      nad: ogolny.kierunek || (en ? "Full access" : "Pełny dostęp"),
      h1: en ? "All lessons in one place" : "Wszystkie lekcje w jednym miejscu",
      pod: en ? "Lessons, flashcards and quizzes for semester 1 subjects, with a study plan before each test." : "Lekcje, fiszki i quizy do przedmiotów 1. semestru, a przed każdym zaliczeniem plan nauki.",
    };
  }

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

  return { OPINIE: OPINIE, KROKI: KROKI, FLAGA: FLAGA, naglowek: naglowek, skadZ: skadZ, zdarzenie: zdarzenie, dataSlownie: dataSlownie };
});
