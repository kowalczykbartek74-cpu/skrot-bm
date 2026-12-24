/* Ekran wejścia (#login w index.html): co widać najpierw, okna „Co dostajesz” i „Inny kierunek”, linki z maila listy oczekujących.
   Ładowany zaraz za HTML-em wejścia. Wysłanie kodu, kod i hasło robi skrot-supabase.js (skrot.openLogin): ono zna sesję.
   Kroki: data-krok na #login = start | login | haslo | kod | zapis (style: <style> w <head> index.html). */
(function () {
  "use strict";
  var root = document.getElementById("login"); if (!root) return;
  var $ = function (s, w) { return (w || root).querySelector(s); };
  var RR = window.SKROT_ROCZNIKI, ROK = window.SKROT_ROCZNIK, Z = window.SKROT_ZAPISY, EN = window.SKROT_LANG === "en";
  var G = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var P = function (k, v) { if (window.SKROT_ADMIN && SKROT_ADMIN.podglad()) return; try { localStorage.setItem(k, v); } catch (e) {} };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ic = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var X = ic("M6 6l12 12M18 6L6 18"), OK = ic("M5 12.5l4.5 4.5L19 7.5"), ZEGAR = ic("M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7.5V12l3 2");
  var krok = function (k) { root.dataset.krok = k; window.scrollTo(0, 0); };
  if (EN) $("#loginLang").textContent = "Polski";

  // ---------- kierunek ----------
  var IDS = RR ? Object.keys(RR.ROCZNIKI).filter(function (id) { return !RR.widoczny || RR.widoczny(id); }) : [];
  // Status rocznika z bazy (skrot-supabase.js → rocznikiBaza), a zanim odpowie: z danych strony.
  function status(id) {
    if (!RR || id === RR.DOMYSLNY) return "platny";
    var m = null; try { m = JSON.parse(G("skrot-roczniki-status") || "null"); } catch (e) {}
    return (m && m[id]) || (RR.STATUS_DANYCH && RR.STATUS_DANYCH[id]) || "platny";
  }
  if (window.SKROT_I18N && SKROT_I18N.add) IDS.forEach(function (id) { var k = RR.zbuduj(id).kierunek; if (k && k.pl && k.en) SKROT_I18N.add(k.pl, k.en); });
  var BM = !ROK || ROK.id === RR.DOMYSLNY;
  // Liczby i lista przedmiotów w HTML są z BM. Inny kierunek: jego nazwa, bez liczb.
  if (!BM) { $("#weKier").textContent = ROK.kierunek.pl; $("#weOferta").querySelector("span:nth-child(2)").textContent = "Co dostajesz"; $("#weOferta .we-kol").remove(); $("#weKarta").remove(); }

  // ---------- okna (<dialog>: fokus, Esc i tło pilnuje przeglądarka) ----------
  function okno(tytul, html) {
    var d = document.createElement("dialog"), skad = document.activeElement;
    d.className = "we-okno"; d.setAttribute("aria-labelledby", "weOknoT");
    d.innerHTML = '<div class="we-top2"><h2 id="weOknoT" tabindex="-1">' + tytul + '</h2><button type="button" class="we-ico" data-zam aria-label="Zamknij">' + X + "</button></div>" + html;
    root.append(d);
    d.addEventListener("click", function (e) { var r = d.getBoundingClientRect(); if (e.target.closest("[data-zam]") || (e.target === d && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right))) d.close(); });
    d.addEventListener("close", function () { d.remove(); if (skad && skad.isConnected && skad !== document.body) skad.focus(); });
    d.showModal(); $("h2", d).focus();
    return d;
  }
  $("#weOferta").onclick = function () {
    var li = function (t) { return "<li>" + OK + "<span>" + t + "</span></li>"; };
    okno("Co dostajesz", '<ul class="we-ma">' + (BM ? li("127 lekcji z 10 przedmiotów 1. semestru") : li("Lekcje z przedmiotów Twojego kierunku")) + li("Fiszki, powtórki i próbne testy") + li("Terminy zaliczeń Twojej grupy")
      + (BM ? '<li class="pr">' + ZEGAR + "<span>2. semestr: gotowe 4 z 9 przedmiotów, 43 lekcje</span></li>" : "") + "</ul>"
      + (BM ? '<p class="we-s">' + ["Makroekonomia", "Zarządzanie zasobami ludzkimi", "Prawo", "Narzędzia IT w zarządzaniu", "Podstawy finansów", "Ekonomia biznesu", "Analiza matematyczna", "Logistyka", "Ochrona własności intelektualnej", "Podstawy zarządzania"]
        .map(function (n) { return "<span>" + n + "</span>"; }).join(", ") + ".</p>" : "")
      + '<p class="we-s"><span>Niezależny projekt, niezwiązany z uczelnią. Pomoc:</span> <a href="mailto:zdawalni.support@gmail.com">zdawalni.support@gmail.com</a></p>');
  };

  // Przykładowa karta: pytanie napisane tylko na ten ekran (treści lekcji są płatne i nie trafiają do kodu strony).
  if ($("#weKarta")) $("#weKarta").onclick = function () {
    var O = [["17%", "3 / 18 uses the new price. Divide by the starting price."], ["20%", "The change is 3 PLN. Divide it by the starting price: 3 / 15 = 20%."], ["3%", "3 is the change in PLN, not in percent."]];
    var d = okno("Tak wygląda karta z lekcji", '<div translate="no" lang="en"><p class="we-pyt">A café on Wały Chrobrego raises the price of a latte from 15 PLN to 18 PLN. By what percentage does the price rise?</p><div class="we-odp">'
      + O.map(function (o, i) { return '<button type="button" data-i="' + i + '">' + o[0] + "</button>"; }).join("") + '</div></div><div class="we-wyj" role="status"><p class="we-s">Wybierz odpowiedź, a zobaczysz wyjaśnienie.</p></div>');
    d.querySelectorAll("[data-i]").forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.i;
        d.querySelectorAll("[data-i]").forEach(function (x) { x.dataset.s = x === b ? (i === 1 ? "ok" : "zle") : ""; });
        $(".we-wyj", d).innerHTML = "<p><b>" + (i === 1 ? "Dobrze!" : "Jeszcze nie.") + '</b> <span translate="no" lang="en">' + O[i][1] + "</span></p>"
          + (i === 1 ? '<p translate="no" lang="pl"><b>Po polsku:</b> zmiana to 3 zł. Dzielimy ją przez starą cenę: 3 / 15 = 20%.</p><button type="button" class="we-btn" data-start>Zacznij 3 dni za darmo</button>' : "");
        var s = $("[data-start]", d); if (s) s.onclick = function () { d.addEventListener("close", function () { $("#we-email").focus(); }); d.close(); };
      };
    });
  };

  // „Inny kierunek”: gotowe kierunki do wyboru, a dla reszty zapis na jeden mail (SQL v34, zapisy.js).
  var STOP = { 0: "jednolite magisterskie", 1: "I stopień", 2: "II stopień" };
  function innyKierunek() {
    var inne = IDS.filter(function (id) { return status(id) === "platny" && !(ROK && id === ROK.id); }), ile = IDS.filter(function (id) { return status(id) !== "platny"; }).length;
    var d = okno("Inny kierunek", (inne.length ? '<div class="we-inne">' + inne.map(function (id) { return '<button type="button" class="we-link" data-k="' + esc(id) + '">' + esc(RR.zbuduj(id).kierunek.pl) + "</button>"; }).join("") + "</div>" : "")
      + "<p>" + (ile > 4 ? ile + " kierunków jest w przygotowaniu. Zostaw e-mail, a napiszemy, gdy Twój ruszy." : "Zostaw e-mail, a napiszemy, gdy Twój kierunek ruszy.") + "</p>"
      + '<form novalidate><label class="we-lab" for="we-kier">Kierunek</label><select class="we-in" id="we-kier"><option value="">Wybierz kierunek</option><option value="~">Nie ma mojego kierunku na liście</option></select>'
      + '<div class="we-pole" id="we-wl" hidden><label class="we-lab" for="we-kt">Nazwa kierunku i wydział</label><input class="we-in" id="we-kt" type="text" maxlength="120" placeholder="np. Psychologia, WNS" autocomplete="off"></div>'
      + '<div class="we-pole"><label class="we-lab" for="we-mail2">E-mail</label><input class="we-in" id="we-mail2" type="email" inputmode="email" autocomplete="email" placeholder="np. imie@stud.usz.edu.pl"></div>'
      + '<input type="text" id="we-www" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'
      + '<label class="we-zg"><input type="checkbox" id="we-zg"><span><span>Chcę dostać jeden mail, gdy Zdawalni ruszy dla mojego kierunku. Zapis usunę w każdej chwili linkiem z maila.</span> <a href="prywatnosc.html" target="_blank" rel="noopener">Prywatność</a></span></label>'
      + '<p class="we-err" role="alert"></p><button type="submit" class="we-btn">Daj mi znać</button></form>');
    d.querySelectorAll("[data-k]").forEach(function (b) {
      // Przedmioty, plan i teksty bierze się przy ładowaniu strony, więc przeładowanie. Grupa z poprzedniego kierunku nie pasuje.
      b.onclick = function () { P("skrot-rocznik", b.dataset.k); P("skrot-kierunek", b.dataset.k); try { localStorage.removeItem("bm-group"); } catch (e) {} location.reload(); };
    });
    var f = $("form", d), sel = $("#we-kier", d), wl = $("#we-wl", d), err = $(".we-err", d), btn = $(".we-btn", d), KS = [];
    if (Z) Z.kierunki().then(function (list) {
      Z.grupuj(list).forEach(function (k) { k.stopnie.forEach(function (s) {
        KS.push({ id: s.id, stopien: s.stopien, wydzial: k.wydzial });
        var o = document.createElement("option"); o.value = s.id; o.textContent = k.nazwa + (k.stopnie.length > 1 || s.stopien === 2 ? " · " + STOP[s.stopien] : ""); sel.insertBefore(o, sel.lastChild);
      }); });
    });
    sel.onchange = function () { wl.hidden = sel.value !== "~"; err.textContent = ""; };
    f.onsubmit = function (e) {
      e.preventDefault();
      var k = KS.filter(function (x) { return x.id === sel.value; })[0], pole = { email: "#we-mail2", kierunek: sel.value === "~" ? "#we-kt" : "#we-kier", zgoda: "#we-zg" };
      var dane = { email: $("#we-mail2", d).value, kierunek_id: k ? k.id : "", kierunek_tekst: sel.value === "~" ? $("#we-kt", d).value : "", wydzial: k ? k.wydzial : "", stopien: k ? k.stopien : null, rok: null, tryb: k ? "st" : null,
        zrodlo: (window.SKROT_ADMIN && SKROT_ADMIN.zrodloWizyty()) || (Z && Z.zrodloZ(location.search)) || "wejscie", zgoda: $("#we-zg", d).checked, www: $("#we-www", d).value };
      if (!Z) { err.textContent = "Zapisy chwilowo nie działają. Napisz na zdawalni.support@gmail.com."; return; }
      var v = Z.sprawdz(dane);
      d.querySelectorAll("[aria-invalid]").forEach(function (x) { x.removeAttribute("aria-invalid"); });
      if (v.error) { err.textContent = v.error; var p = $(pole[v.pole], d); if (p) { p.setAttribute("aria-invalid", "true"); p.focus(); } return; }
      btn.disabled = true; btn.textContent = "Zapisuję…"; err.textContent = "";
      Z.zapisz(dane).then(function (r) {
        var ok = document.createElement("p"); ok.setAttribute("role", "status"); ok.tabIndex = -1; ok.textContent = r.message || "Sprawdź skrzynkę: wysłaliśmy link do potwierdzenia zapisu.";
        f.previousElementSibling.remove(); f.replaceWith(ok); ok.focus();
      }, function (x) { err.textContent = x.message; btn.disabled = false; btn.textContent = "Daj mi znać"; });
    };
  }
  $("#weInny").onclick = innyKierunek;

  // „Zaloguj się”: zanim wczyta się skrot-supabase.js, zostaje sam krok; openLogin dorysuje formularz, gdy ruszy.
  $("#weLog").onclick = function () { krok("login"); if (window.skrot && skrot.openLogin) skrot.openLogin(null, { krok: "login" }); };

  // ---------- link z maila (#/zapis/potwierdz.<token> albo usun.<token>) ----------
  // Przycisk, nie samo wejście, bo skanery poczty otwierają linki.
  function zLinkiem(L) {
    var pot = L.akcja === "potwierdz", box = $("#weZapis"), koniec = function () { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} };
    var rys = function (t, p, b1, b2) { box.innerHTML = '<div class="we-b"><h1 tabindex="-1">' + t + "</h1><p>" + p + '</p><p class="we-err" role="alert"></p><button type="button" class="we-btn">' + b1 + "</button>" + (b2 ? '<button type="button" class="we-link">' + b2 + "</button>" : "") + "</div>"; };
    krok("zapis");
    rys(pot ? "Potwierdź zapis" : "Usuń zapis z listy", pot ? "Jeden mail, gdy Zdawalni ruszy dla Twojego kierunku. Nic więcej." : "Nie dostaniesz maila o starcie kierunku.", pot ? "Potwierdzam zapis" : "Usuń mój zapis", pot ? "Nie teraz" : "Zostaw zapis");
    var b = $(".we-btn", box), err = $(".we-err", box), start = function () { koniec(); krok("start"); };
    $(".we-link", box).onclick = start;
    b.onclick = function () {
      b.disabled = true; b.textContent = pot ? "Potwierdzam…" : "Usuwam…"; err.textContent = "";
      (pot ? Z.potwierdz(L.token) : Z.usun(L.token)).then(function () {
        koniec(); rys(pot ? "Zapis potwierdzony" : "Zapis usunięty", pot ? "Napiszemy jeden mail, gdy Twój kierunek ruszy." : "Nie napiszemy już w tej sprawie.", "Na stronę Zdawalni");
        $("h1", box).focus(); $(".we-btn", box).onclick = start;
      }, function (e) { err.textContent = e.message; b.disabled = false; b.textContent = pot ? "Potwierdzam zapis" : "Usuń mój zapis"; });
    };
  }
  var L = Z && Z.zLinku(location.hash);
  if (L) zLinkiem(L);
  else if (/[?&]zapisz=/.test(location.search) && document.documentElement.classList.contains("needlogin")) { krok("start"); innyKierunek(); } // wejście z plan.zdawalni.pl
})();
