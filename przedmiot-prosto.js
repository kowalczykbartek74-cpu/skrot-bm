/* Przedmiot prościej (4.12.2026, zatwierdzone przez Bartka; opis: README → „Przedmiot prościej”).
   Nowe wnętrze przedmiotu kierunku BM:
   - ekran przedmiotu: karta „Teraz”, zakładki Nauka · Ściąga · Zaliczenie, ścieżka bieżącego działu (inne działy zwinięte
     z nazwami tematów), materiały z prezentacji pod działami;
   - lekcja: wybór na liście od razu otwiera karty; jeden ciąg w trzech krokach (Zrozum → Poćwicz → Sprawdź się), rozgrzewka i zagadka po teorii;
   - karty teorii (dokument materialSimple/<id>~karty, format „zdawalni-karty-teorii” v1, treść w prywatnym zdawalni-tresci):
     co to jest → po co → jak działa (wykres z suwakiem) → definicja → 2 przykłady → zapamiętaj → sprawdź się, kolejne zagadnienia krócej;
   - wykresy SVG (osiem trybów do całej Analizy) ze wzorów czytanych bezpiecznym parserem (bez eval), walidator waliduj();
   - Ściąga: pojęcia i wzory przedmiotu (szukanie PL/EN), okno w lekcji, pojęcia [[słowo|Pojęcie]] w kartach;
   - Panel AI → „Paczka kart teorii” (nazwy i działy lekcji + karty).
   Włącza się przedmiot po przedmiocie, gdy lekcje mają `dzial` z paczki; ?prosto=0 wyłącza, ?prosto=1 włącza bez paczki.
   Korzysta z window.ZD_APP (h, S, go, render, modal, LP, pp: …) dopiero w chwili wywołania. */
(() => {
  "use strict";
  const A = () => window.ZD_APP || {};
  const P = () => A().pp || {}; // most „Przedmiot prościej” (ZD_APP.prz zajęte przez przypomnienia)
  // bm-prosto: "0" wyłącza, "1" włącza na siłę (testy, podgląd przed wgraniem paczki), brak = według danych.
  const flag = () => {
    try {
      const q = new URLSearchParams(location.search).get("prosto");
      if (q === "1" || q === "0") localStorage.setItem("bm-prosto", q);
      return localStorage.getItem("bm-prosto") || "";
    } catch { return ""; }
  };
  // Włącza się przedmiot po przedmiocie: gdy lekcje mają działy albo karty z „Paczki kart teorii” (wdrożenie kodu samo nic nie zmienia).
  // Przedmiot bez lekcji (same prezentacje) zostaje w starym wyglądzie.
  const on = (sid) => {
    const f = flag(), ls = sid && f !== "0" ? P().lessonsOf?.(sid) || [] : [];
    return !!ls.length && (f === "1" || ls.some((l) => l.dzial?.nr != null || l.karty));
  };
  const h = (...a) => A().h(...a);

  // ---------- język kart teorii: EN (jak egzamin) albo PL; wybór zapamiętany ----------
  const LANG_K = "bm-tk-lang";
  // Karty tylko po polsku (dokument z jezyk: "pl", kierunki polskojęzyczne): bez przełącznika, zawsze PL.
  let tylkoPL = false;
  const lang = () => { if (tylkoPL) return "pl"; try { return localStorage.getItem(LANG_K) === "pl" ? "pl" : "en"; } catch { return "en"; } };
  const setLang = (l) => { try { localStorage.setItem(LANG_K, l); } catch {} };
  const L = (x) => (x == null ? "" : typeof x === "string" ? x : x[lang()] ?? x.en ?? x.pl ?? "");
  const num = (v, d = 2) => { const s = (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d); return lang() === "pl" ? s.replace(".", ",") : s; }; // bez „−0,00”
  const numO = (v) => Math.abs(v) < 100 ? num(v) : num(v, Math.abs(v - Math.round(v)) < 0.05 ? 0 : 1); // odczyt: duże liczby bez „,00”, ale 138,5 zostaje 138,5

  // ---------- ikony: kreska 2 px, zaokrąglone końce (jak ikony-ux.js) ----------
  const ICO = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5v-15M8 7.5h8M8 11h6"/>',
    bulb: '<path d="M9 18h6M10 21.5h4M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.5.4.8 1 .8 1.7v.5h6v-.5c0-.7.3-1.3.8-1.7A6.5 6.5 0 0 0 12 2.5z"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.2 0-2.1-.5-2.6-1.3M12 6.5V8M12 16v1.5"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    peak: '<path d="M3 19c3-9 6-13 9-13s6 4 9 13"/><path d="M8 6h8"/><circle cx="12" cy="6" r="1.4"/>',
    play: '<path d="M8 5.5l11 6.5-11 6.5z"/>',
    replay: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    lock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    ticket: '<path d="M3 8.5a2 2 0 0 0 0 4V16h18v-3.5a2 2 0 0 0 0-4V5H3z"/><path d="M14 5v11" stroke-dasharray="2 2.2"/>',
    dumbbell: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    kartka: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9.5 13h6M9.5 17h4"/>',
    cel: '<path d="M5.5 21V4M5.5 4.500h12.500l-2.500 4 2.500 4H5.500"/>',
    warn: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.5h.01"/>',
  };
  function ico(n, cls) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "pp-ico" + (cls ? " " + cls : ""));
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    s.innerHTML = ICO[n] || ""; return s;
  }

  // ---------- krótkie nazwy i działy: z danych lekcji (Panel AI → „Paczka kart teorii”: krotko {pl, en}, dzial {nr, pl, en}) ----------
  const krotko = (l) => ui(l?.krotko) || P().lTitle?.(l) || l?.title || "";
  const dzial = (u) => ui(u) || (u.nr != null ? `Dział ${u.nr}` : "Lekcje");
  // Działy przedmiotu w kolejności lekcji: dzial.nr z paczki, a bez niej dawne unit/unitTitle (wtedy z nagrodami za dział).
  function dzialy(sid) {
    const prz = P(), out = [];
    for (const l of prz.lessonsOf(sid)) {
      const nr = l.dzial?.nr ?? l.unit ?? null, zBazy = l.dzial?.nr == null && l.unit != null;
      let u = out.find((x) => x.nr === nr);
      if (!u) out.push(u = { nr, pl: l.dzial?.pl || l.unitTitle || "", en: l.dzial?.en || l.unitTitle || "", zBazy, unit: l.unit, rows: [] });
      u.rows.push({ l, ...prz.lessonPts(l) });
    }
    return out;
  }

  // ---------- tekst z pojęciami: [[słowo|Pojęcie z lekcji]] → przycisk, który otwiera definicję ----------
  const TERM_RX = /\[\[([^\]|]+)\|([^\]]+)\]\]/g;
  function txt(s, ctx) {
    const out = [], str = String(s || ""); let last = 0;
    for (const m of str.matchAll(TERM_RX)) {
      if (m.index > last) out.push(...P().inline(str.slice(last, m.index)));
      out.push(h("button", { type: "button", class: "pp-term", "aria-haspopup": "dialog", onclick: () => pojecie(m[2], ctx) }, m[1]));
      last = m.index + m[0].length;
    }
    if (last < str.length) out.push(...P().inline(str.slice(last)));
    return out;
  }
  const znorm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l");
  function pojecie(term, ctx) {
    const c = ctx?.c || A().LP?.c || null;
    const k = (c?.concepts || []).find((x) => znorm(x.term) === znorm(term)) || null;
    A().modal((close) => [
      h("h2", { lang: "en", text: k?.term || term }),
      k?.pl ? h("p", { class: "pp-pl" }, "po polsku: ", h("b", { text: k.pl })) : null,
      k?.definition ? h("p", { class: "pp-defp" }, ...P().inline(k.definition)) : h("p", { class: "muted", text: "Tego pojęcia nie ma jeszcze w Ściądze tej lekcji." }),
      h("button", { type: "button", class: "btn primary", onclick: close }, "Wróć do karty"),
    ], "tsheet pp-sheet");
  }

  // ---------- karty teorii: dokument materialSimple/<id lekcji>~karty (format „zdawalni-karty-teorii” v1) ----------
  // Treść jest płatna, więc mieszka w prywatnym zdawalni-tresci (karty-teorii/) i w bazie, nigdy w tym repo.
  const KC = () => (A().S.karty ||= {});
  const CZEKA = new Map(); // id lekcji → obietnica: karty wczytane (albo ich nie ma)
  function kartyWant(id) {
    const K = KC(), db = A().S.db; if (id in K || !db) return;
    K[id] = "loading";
    CZEKA.set(id, db.doc("materialSimple/" + id + "~karty").get().then((snap) => { K[id] = snap.exists ? snap.data() : null; }).catch(() => { K[id] = null; })
      .then(() => { const v = A().S.route.view; if (!A().LP?.open && ["material", "subject", "home"].includes(v)) A().render(); }));
  }
  const gotowe = (id) => { kartyWant(id); return CZEKA.get(id) || Promise.resolve(); };
  const wczytane = (id) => { const d = KC()[id]; return d !== undefined && d !== "loading"; };
  const karty = (id) => { const d = KC()[id]; return d && typeof d === "object" && d.format === "zdawalni-karty-teorii" ? d : null; };
  const maKarty = (l) => !!l?.karty || !!karty(l?.id);

  // ---------- czytnik wzorów (bez eval) ----------
  // Bezpieczny czytnik wzoru funkcji do wykresów: + − * / ^, nawiasy, mnożenie bez znaku (2x, 0.1x^2, 3(x+1)), stałe e i pi,
  // funkcje sqrt sin cos tan exp abs log ln; zmienne: x (domyślnie), x i y (przekrój), n (ciąg). Nieznany znak → błąd.
  // Test: tests/przedmiot-prosto.test.js
  const FN = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, abs: Math.abs, log: Math.log10, ln: Math.log };
  const FUNKCJE = ["sqrt", "sin", "cos", "tan", "exp", "abs", "log", "ln"];
  function wzor(src, zm = "x") {
    const s = String(src).replace(/\s+/g, "").replace(/−/g, "-").replace(/[·×]/g, "*").replace(/,/g, ".");
    let i = 0;
    const blad = () => { throw new Error(`wzór „${src}”: nie rozumiem „${s.slice(i, i + 6) || "końca"}”`); };
    const expr = () => { let a = term(); while (s[i] === "+" || s[i] === "-") { const op = s[i++], l = a, b = term(); a = op === "+" ? (E) => l(E) + b(E) : (E) => l(E) - b(E); } return a; };
    const term = () => {
      let a = unary();
      for (;;) {
        const c = s[i];
        if (c === "*" || c === "/") { i++; const l = a, b = unary(); a = c === "*" ? (E) => l(E) * b(E) : (E) => l(E) / b(E); }
        else if (c && /[0-9.a-z(]/.test(c)) { const l = a, b = power(); a = (E) => l(E) * b(E); }
        else return a;
      }
    };
    const unary = () => { if (s[i] === "-") { i++; const a = unary(); return (E) => -a(E); } if (s[i] === "+") { i++; return unary(); } return power(); };
    const power = () => { const b = primary(); if (s[i] !== "^") return b; i++; const e = unary(); return (E) => Math.pow(b(E), e(E)); };
    const primary = () => {
      if (s[i] === "(") { i++; const a = expr(); if (s[i++] !== ")") blad(); return a; }
      const n = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (n) { i += n[0].length; const v = Number(n[0]); return () => v; }
      const w = FUNKCJE.find((x) => s.startsWith(x, i));
      if (w) { i += w.length; if (s[i] !== "(") blad(); i++; const a = expr(); if (s[i++] !== ")") blad(); const F = FN[w]; return (E) => F(a(E)); }
      if (s.startsWith("pi", i)) { i += 2; return () => Math.PI; }
      if (s[i] === "e") { i++; return () => Math.E; }
      if (s[i] && zm.includes(s[i])) { const v = s[i++]; return (E) => E[v]; }
      return blad();
    };
    const f = expr(); if (i < s.length) blad();
    return (a, b) => f({ [zm[0]]: a, [zm[1] || "_"]: b });
  }
  // Tryby wykresu: sieczna → styczna (pochodna) i osiem trybów z suwakiem do całej Analizy. RUCH = [start, koniec] animacji (0–1).
  const SIECZNA = new Set(["styczna", "stoj", "kroki", "anim"]);
  const RUCH = { anim: [1, 0], punkt: [0, 1], ciag: [0, 1], granica: [1, 0], asymptota: [0, 1], pole: [0, 1], rodzina: [0, 1], przekroj: [0, 1] };
  // Schematy dla przedmiotów bez wzorów (prawo, zarządzanie, OWI, ZZL…): suwak 0–1 prowadzi przypadek przez schemat.
  const SCHEMATY = { proces: [0, 1], porownanie: [0, 1], drzewo: [0, 1], macierz: [0, 1] };
  Object.assign(RUCH, SCHEMATY);
  const TRYBY = new Set([...SIECZNA, ...Object.keys(RUCH), "statyczny"]);
  const zmienne = (g) => (g.tryb === "przekroj" ? "xy" : g.tryb === "ciag" ? "n" : "x");
  const fnOf = (g) => g._f || (g._f = wzor(g.fn, zmienne(g)));
  const pochodna = (f, x) => { const e = 1e-5; return (f(x + e) - f(x - e)) / (2 * e); };
  const druga = (f, x) => { const e = 1e-3; return (f(x + e) - 2 * f(x) + f(x - e)) / (e * e); };
  const calka = (f, a, b, n = 400) => { if (a === b) return 0; const k0 = (b - a) / n; let s = f(a) + f(b); for (let k = 1; k < n; k++) s += f(a + k * k0) * (k % 2 ? 4 : 2); return (s * k0) / 3; };
  const fmtT = (v, d = 3) => { if (!Number.isFinite(v)) return "∞"; const s = String(Math.round(v * 10 ** d) / 10 ** d); return lang() === "pl" ? s.replace(".", ",") : s; };
  const ui = (x) => (x == null ? "" : typeof x === "string" ? x : (P().EN ? x.en : x.pl) ?? x.pl ?? x.en ?? "");

  // ---------- wykres (SVG) ----------
  let UID = 0;
  const NS = "http://www.w3.org/2000/svg";
  const sv = (tag, at = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) if (v != null) e.setAttribute(k, v); return e; };
  const tx = (at, t) => { const e = sv("text", at); e.textContent = t; return e; };
  function wykres(g, opt = {}) {
    if (SCHEMATY[g.tryb]) return schemat(g);
    const F = fnOf(g), zm = zmienne(g), f1 = zm === "x" ? (x) => F(x) : null;
    const W = 340, H = opt.niski ? 172 : 214, pl = 38, pr = 10, pt = 10, pb = 30;
    const [X0, X1] = g.x, [Y0, Y1] = g.y, span = Y1 - Y0;
    const sx = (x) => pl + ((x - X0) / (X1 - X0)) * (W - pl - pr), sy = (y) => H - pb - ((y - Y0) / (Y1 - Y0)) * (H - pt - pb);
    const id = "ppc" + ++UID;
    const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, class: "pp-wyk pp-t-" + g.tryb, role: "img", "aria-label": L(g.opis) });
    const clip = sv("clipPath", { id }); clip.append(sv("rect", { x: pl, y: pt, width: W - pl - pr, height: H - pt - pb }));
    // punkty przycinane z marginesem 8 px: kropka na samej krawędzi okna jest cała, a daleko poza oknem znika
    const clipP = sv("clipPath", { id: id + "p" }); clipP.append(sv("rect", { x: pl - 8, y: pt - 8, width: W - pl - pr + 16, height: H - pt - pb + 16 }));
    const defs = sv("defs"); defs.append(clip, clipP); svg.append(defs);
    for (const x of g.xt || []) svg.append(sv("line", { x1: sx(x), x2: sx(x), y1: pt, y2: H - pb, class: "pp-siatka" }), tx({ x: sx(x), y: H - pb + 16, class: "pp-tick", "text-anchor": "middle" }, fmtT(x)));
    for (const y of g.yt || []) svg.append(sv("line", { x1: pl, x2: W - pr, y1: sy(y), y2: sy(y), class: "pp-siatka" }), tx({ x: pl - 6, y: sy(y) + 4, class: "pp-tick", "text-anchor": "end" }, fmtT(y)));
    if (Y0 < 0 && Y1 > 0) svg.append(sv("line", { x1: pl, x2: W - pr, y1: sy(0), y2: sy(0), class: "pp-zero" }));
    if (X0 < 0 && X1 > 0) svg.append(sv("line", { x1: sx(0), x2: sx(0), y1: pt, y2: H - pb, class: "pp-zero" }));
    svg.append(sv("path", { d: `M${pl} ${pt}V${H - pb}H${W - pr}`, class: "pp-os" }));
    const warstwa = (cls, przytnij = true) => { const e = sv("g", { class: cls, "clip-path": przytnij ? `url(#${id})` : null }); svg.append(e); return e; };
    const tlo = warstwa("pp-w-tlo"), linie = warstwa("pp-w-lin");
    const glowna = sv("path", { class: "pp-krzywa", "clip-path": `url(#${id})` }); svg.append(glowna);
    const nad = warstwa("pp-w-nad"), znaki = warstwa("pp-w-znaki", false);
    const pkty = sv("g", { class: "pp-w-pkty", "clip-path": `url(#${id}p)` }); svg.append(pkty);
    // podpisy osi nad krzywymi (z obwódką tła), żeby krzywa przy osi ich nie przecinała
    svg.append(tx({ x: W - pr, y: H - pb - 6, class: "pp-oslab", "text-anchor": "end" }, L(g.xl) || zm[0]), tx({ x: pl + 6, y: pt + 12, class: "pp-oslab" }, L(g.yl) || "y"));
    // krzywa z przerwą przy asymptocie pionowej i daleko poza zakresem (bez pionowej kreski przez biegun)
    const sciezka = (f, a = X0, b = X1, n = 160) => {
      let d = "", pen = false;
      for (let k = 0; k <= n; k++) {
        const x = a + ((b - a) * k) / n, y = f(x);
        if (!Number.isFinite(y) || y < Y0 - 2 * span || y > Y1 + 2 * span) { pen = false; continue; }
        d += (pen ? "L" : "M") + sx(x).toFixed(1) + " " + sy(y).toFixed(1); pen = true;
      }
      return d;
    };
    if (f1 && g.tryb !== "ciag") glowna.setAttribute("d", sciezka(f1));
    for (const dd of g.dodatkowe || []) linie.append(sv("path", { d: sciezka(wzor(dd.fn)), class: "pp-dod pp-dod-" + (dd.styl || "przerywana") }));
    for (const p of g.punkty || []) {
      znaki.append(sv("circle", { cx: sx(p.x), cy: sy(p.y), r: 5.5, class: "pp-znak" + (p.pusty ? " pusty" : "") }));
      // p.poz: "l" podpis po lewej, "d" pod punktem (gdy dwa punkty są blisko siebie)
      const pl = /l/.test(p.poz || ""), pd = /d/.test(p.poz || "");
      if (p.tekst) znaki.append(tx({ x: sx(p.x) + (pl ? -8 : 8), y: sy(p.y) + (pd ? 18 : -8), class: "pp-lab", "text-anchor": pl ? "end" : null }, L(p.tekst)));
    }
    const prosta = (el, x0, y0, m, a = X0, b = X1) => { el.setAttribute("x1", sx(a)); el.setAttribute("y1", sy(y0 + m * (a - x0))); el.setAttribute("x2", sx(b)); el.setAttribute("y2", sy(y0 + m * (b - x0))); };
    const odc = (el, a, b, c, e) => { el.setAttribute("x1", sx(a)); el.setAttribute("y1", sy(b)); el.setAttribute("x2", sx(c)); el.setAttribute("y2", sy(e)); };
    const show = (el, v) => el.setAttribute("visibility", v ? "visible" : "hidden");
    const pkt = (warstwa = pkty) => { const c = sv("circle", { r: 6, class: "pp-pkt q" }); warstwa.append(c); return c; };
    const na = (c, x, y) => { c.setAttribute("cx", sx(x)); c.setAttribute("cy", sy(y)); };
    const B = (t, cls) => h("b", { class: cls || null, text: t });
    // Nazwa funkcji i zmiennej w odczycie z podpisu osi y („C(q), zł” → C(q) i q); bez niej f(x) i x.
    const fz = String(L(g.yl) || "").match(/^(\p{L}{1,3})\((\p{L}{1,3})\)/u), fN = fz ? fz[0] : "f(x)", xN = fz ? fz[2] : "x";
    const styczna = (el, P1, f, x, dl = (X1 - X0) * 0.16) => { const y = f(x), m = pochodna(f, x); na(P1, x, y); prosta(el, x, y, m, x - dl, x + dl); return m; };
    let set = () => [], ruch = RUCH[g.tryb] ? g.v || RUCH[g.tryb] : null; // g.v: [start, koniec] animacji (0–1), np. zatrzymanie na szczycie
    if (SIECZNA.has(g.tryb)) {
      const x0 = g.x0, y0 = f1(x0), d = g.d ?? Math.round(pochodna(f1, x0) * 1e4) / 1e4, tri = !!g.tri;
      const sieczna = sv("line", { class: "pp-sieczna" }), run = sv("line", { class: "pp-run" }), rise = sv("line", { class: "pp-rise" });
      nad.append(sieczna, run, rise);
      const tRun = tx({ class: "pp-lab pp-lab-run", "text-anchor": "middle" }, "h"), tRise = tx({ class: "pp-lab pp-lab-rise" }, L({ en: "rise", pl: "wzrost" }));
      const pP = sv("circle", { r: 6, class: "pp-pkt" }), pQ = sv("circle", { r: 6, class: "pp-pkt q" });
      const tP = tx({ class: "pp-lab pp-lab-p", "text-anchor": "end", x: sx(x0) - 9, y: sy(y0) - 9 }, "P"), tQ = tx({ class: "pp-lab pp-lab-q" }, "Q");
      const tTan = tx({ class: "pp-lab pp-lab-tan", "text-anchor": "end" }, L({ en: "tangent", pl: "styczna" }));
      znaki.append(tRun, tRise, pP, tP, pQ, tQ, tTan); na(pP, x0, y0);
      set = (hv) => {
        const tan = !(hv > 0.004), m = tan ? d : (f1(x0 + hv) - y0) / hv;
        prosta(sieczna, x0, y0, m); svg.classList.toggle("tan", tan);
        [pQ, tQ].forEach((el) => show(el, !tan)); [run, rise, tRun, tRise].forEach((el) => show(el, !tan && tri)); show(tTan, tan);
        if (!tan) {
          const xq = x0 + hv, yq = f1(xq);
          na(pQ, xq, yq); tQ.setAttribute("x", sx(xq) + 9); tQ.setAttribute("y", sy(yq) + 4);
          odc(run, x0, y0, xq, y0); odc(rise, xq, y0, xq, yq);
          tRun.setAttribute("x", (sx(x0) + sx(xq)) / 2); tRun.setAttribute("y", sy(y0) + 17);
          tRise.setAttribute("x", sx(xq) + 7); tRise.setAttribute("y", (sy(y0) + sy(yq)) / 2 + 4);
          const runPx = Math.abs(sx(xq) - sx(x0)), risePx = Math.abs(sy(yq) - sy(y0));
          show(tRun, tri && runPx > 24); show(tRise, tri && risePx > 26); show(tQ, runPx > 18 || risePx > 18);
          return [h("span", { class: "pp-h" }, "h = " + num(hv)), " → ", L({ en: "secant slope", pl: "nachylenie siecznej" }) + " ", B(num(m))];
        }
        tTan.setAttribute("x", W - pr - 4); tTan.setAttribute("y", Math.max(pt + 14, Math.min(H - pb - 8, sy(y0 + d * (X1 - x0)) + 18)));
        return [B(L({ en: "tangent", pl: "styczna" }), "pp-ok"), ": " + L({ en: "slope", pl: "nachylenie" }) + " ", B(fmtT(d)), ` = f′(${fmtT(x0)})`];
      };
    } else if (g.tryb === "punkt") {
      const [a, b] = g.zakres || [X0, X1], P1 = pkt(), tan = sv("line", { class: "pp-ruch" }); nad.append(tan); show(tan, !!g.styczna);
      const plasko = ((Y1 - Y0) / (X1 - X0)) * 0.04;
      // przybl: x0 przybliżenia (różniczka) – styczna w x0 na stałe i odczyt „styczna daje … · błąd …”
      const px = g.przybl, py = px != null ? f1(px) : 0, pm = px != null ? pochodna(f1, px) : 0;
      if (px != null) { const st = sv("line", { class: "pp-dod pp-dod-akcent" }); prosta(st, px, py, pm); linie.append(st); znaki.append(sv("circle", { cx: sx(px), cy: sy(py), r: 5, class: "pp-znak" })); }
      set = (v) => {
        const x = a + (b - a) * v, y = f1(x); na(P1, x, y);
        const out = [`${xN} = ${numO(x)} · ${fN} = `, B(numO(y))];
        if (g.styczna) {
          const m = styczna(tan, P1, f1, x), k = Math.abs(m) < plasko ? "zero" : m > 0 ? "gora" : "dol";
          tan.setAttribute("class", "pp-ruch " + k);
          out.push(" · " + L({ en: "slope", pl: "nachylenie" }) + " ", B(num(m)), " ", h("span", { class: "pp-znakm " + k, text: k === "zero" ? L({ en: "(flat: extremum?)", pl: "(płasko: ekstremum?)" }) : k === "gora" ? L({ en: "(rising)", pl: "(rośnie)" }) : L({ en: "(falling)", pl: "(maleje)" }) }));
        }
        if (px != null) { const yt = py + pm * (x - px); out.push(" · " + L({ en: "tangent gives", pl: "styczna daje" }) + " ", B(num(yt, 3)), " · " + L({ en: "error", pl: "błąd" }) + " ", B(num(Math.abs(yt - y), 3))); }
        if (g.wypuklosc) { const k2 = druga(f1, x); out.push(" · ", Math.abs(k2) < 0.02 * (Y1 - Y0) / (X1 - X0) ** 2 ? L({ en: "inflection?", pl: "przegięcie?" }) : k2 > 0 ? L({ en: "convex ∪", pl: "wypukła ∪" }) : L({ en: "concave ∩", pl: "wklęsła ∩" })); }
        return out;
      };
    } else if (g.tryb === "ciag") {
      const N = g.N || 12, gr = g.g;
      if (gr != null) {
        if (g.eps) tlo.append(sv("rect", { x: pl, width: W - pl - pr, y: sy(gr + g.eps), height: Math.max(0, sy(gr - g.eps) - sy(gr + g.eps)), class: "pp-pas" }));
        linie.append(sv("line", { x1: pl, x2: W - pr, y1: sy(gr), y2: sy(gr), class: "pp-dod pp-dod-przerywana" }));
        znaki.append(tx({ x: W - pr - 4, y: sy(gr) - 6, class: "pp-lab pp-lab-tan", "text-anchor": "end" }, "g = " + fmtT(gr)));
      }
      const kropki = Array.from({ length: N }, (_, k) => { const c = sv("circle", { r: 4.5, class: "pp-kropka", cx: sx(k + 1), cy: sy(F(k + 1)) }); pkty.append(c); return c; });
      set = (v) => {
        const n = Math.max(1, Math.round(1 + (N - 1) * v)), an = F(n);
        kropki.forEach((c, k) => { show(c, k < n); c.classList.toggle("akt", k === n - 1); });
        const out = [`n = ${n} · a`, h("sub", { text: "n" }), " = ", B(fmtT(an))];
        if (gr != null) out.push(" · " + L({ en: "distance to g", pl: "odległość od g" }) + " ", B(fmtT(Math.abs(an - gr))));
        return out;
      };
    } else if (g.tryb === "granica") {
      const x0 = g.x0, zas = g.zasieg || (X1 - X0) / 3, gr = g.g;
      if (gr != null) linie.append(sv("line", { x1: pl, x2: W - pr, y1: sy(gr), y2: sy(gr), class: "pp-dod pp-dod-przerywana" }));
      if (gr != null && g.dziura !== false) znaki.append(sv("circle", { cx: sx(x0), cy: sy(gr), r: 6, class: "pp-znak pusty" }));
      const pL = pkt(), pR = pkt(), lL = sv("line", { class: "pp-prow" }), lR = sv("line", { class: "pp-prow" }); nad.append(lL, lR);
      set = (v) => {
        const t = Math.max(v, 0.004) * zas, xl = x0 - t, xr = x0 + t, yl = f1(xl), yr = f1(xr);
        na(pL, xl, yl); na(pR, xr, yr); odc(lL, xl, Y0, xl, yl); odc(lR, xr, Y0, xr, yr);
        const out = [L({ en: "from the left", pl: "z lewej" }) + " ", B(fmtT(yl)), " · " + L({ en: "from the right", pl: "z prawej" }) + " ", B(fmtT(yr))];
        if (v < 0.03 && gr != null) out.push(" → ", B(L({ en: "limit ", pl: "granica " }) + fmtT(gr), "pp-ok"));
        return out;
      };
    } else if (g.tryb === "asymptota") {
      const [od, doo] = g.ruch || [X0, X1];
      for (const a of g.linie || []) {
        if (a.pion != null) linie.append(sv("line", { x1: sx(a.pion), x2: sx(a.pion), y1: pt, y2: H - pb, class: "pp-asym" }));
        else linie.append(sv("path", { d: sciezka((x) => a.a * x + a.b), class: "pp-asym" }));
      }
      const skos = (g.linie || []).find((a) => a.pion == null), P1 = pkt(), lp = sv("line", { class: "pp-prow" }); nad.append(lp);
      set = (v) => {
        const x = od + (doo - od) * v, y = f1(x); na(P1, x, y);
        const out = [`${xN} = ${numO(x)} · ${fN} = `, B(numO(y))];
        if (skos) { const ya = skos.a * x + skos.b; odc(lp, x, y, x, ya); out.push(" · " + L({ en: "gap to the asymptote", pl: "odstęp od asymptoty" }) + " ", B(fmtT(Math.abs(y - ya)))); }
        return out;
      };
    } else if (g.tryb === "pole") {
      const [a, b] = g.przedzial || [X0, X1], zero = () => 0;
      const wielokat = (fa, fb, a1, b1, n = 120) => {
        let d = "";
        for (let k = 0; k <= n; k++) { const x = a1 + ((b1 - a1) * k) / n; d += (k ? "L" : "M") + sx(x).toFixed(1) + " " + sy(fa(x)).toFixed(1); }
        for (let k = n; k >= 0; k--) { const x = a1 + ((b1 - a1) * k) / n; d += "L" + sx(x).toFixed(1) + " " + sy(fb(x)).toFixed(1); }
        return d + "Z";
      };
      if (g.linia != null) { // pole między krzywą a poziomą linią (np. nadwyżka konsumenta); bez suwaka
        const cel = g.pole ?? Math.abs(calka((x) => f1(x) - g.linia, a, b));
        tlo.append(sv("path", { d: wielokat(f1, () => g.linia, a, b), class: "pp-pole" }));
        linie.append(sv("line", { x1: pl, x2: W - pr, y1: sy(g.linia), y2: sy(g.linia), class: "pp-dod pp-dod-przerywana" }));
        ruch = null; set = () => [L({ en: "area", pl: "pole" }) + " = ", B(fmtT(cel, 2), "pp-ok")];
      } else if (g.doNieskon) { // całka niewłaściwa: górna granica rośnie, pole zbliża się do całości
        const p = sv("path", { class: "pp-pole" }); tlo.append(p);
        set = (v) => {
          const t = a + (b - a) * Math.max(v, 0.002); p.setAttribute("d", wielokat(f1, zero, a, t));
          const out = [`∫ ${fmtT(a)}…${num(t, 1)} = `, B(num(calka(f1, a, t), 3))];
          if (g.calosc != null) out.push(" → ", B(fmtT(g.calosc), "pp-ok"));
          return out;
        };
      } else { // suma prostokątów → pole pod wykresem
        const n0 = g.n0 || 2, nmax = g.nmax || 32, cel = g.pole ?? calka(f1, a, b), prost = sv("g");
        tlo.append(sv("path", { d: wielokat(f1, zero, a, b), class: "pp-pole slabe" }), prost);
        set = (v) => {
          const n = Math.round(n0 + (nmax - n0) * v), dx = (b - a) / n; let suma = 0; prost.replaceChildren();
          for (let k = 0; k < n; k++) {
            const y = f1(a + (k + 0.5) * dx); suma += y * dx;
            prost.append(sv("rect", { x: sx(a + k * dx), width: Math.max(0.5, sx(a + (k + 1) * dx) - sx(a + k * dx)), y: Math.min(sy(y), sy(0)), height: Math.abs(sy(0) - sy(y)), class: "pp-prost" }));
          }
          return [`n = ${n} · ` + L({ en: "rectangles", pl: "prostokąty" }) + " ≈ ", B(num(suma, 3)), " · " + L({ en: "exact", pl: "dokładnie" }) + " ", B(fmtT(cel), "pp-ok")];
        };
      }
    } else if (g.tryb === "rodzina") {
      const [c0, c1] = g.C || [-2, 2];
      for (let c = Math.ceil(c0); c <= c1; c++) linie.append(sv("path", { d: sciezka((x) => f1(x) + c), class: "pp-duch" }));
      const tan = sv("line", { class: "pp-ruch zero" }), P1 = pkt(); nad.append(tan); show(tan, g.x0 != null); show(P1, g.x0 != null);
      set = (v) => {
        const C = c0 + (c1 - c0) * v, fc = (x) => f1(x) + C; glowna.setAttribute("d", sciezka(fc));
        const out = [`C = ${num(C)}`];
        if (g.x0 != null) { const m = styczna(tan, P1, fc, g.x0); out.push(" · " + L({ en: `slope at x = ${fmtT(g.x0)}:`, pl: `nachylenie w x = ${fmtT(g.x0)}:` }) + " ", B(num(m))); }
        return out;
      };
    } else if (g.tryb === "przekroj") {
      const [y0, y1] = g.yv || [0, 1], tan = sv("line", { class: "pp-ruch zero" }), P1 = pkt(); nad.append(tan); show(tan, g.x0 != null); show(P1, g.x0 != null);
      set = (v) => {
        const yy = y0 + (y1 - y0) * v, fx = (x) => F(x, yy); glowna.setAttribute("d", sciezka(fx));
        const out = [`${g.ynazwa || "y"} = ${num(yy)}`];
        if (g.x0 != null) { const m = styczna(tan, P1, fx, g.x0); out.push(` · ∂f/∂x (x = ${fmtT(g.x0)}) = `, B(num(m))); }
        return out;
      };
    }
    return { el: svg, set, ruch };
  }

  // ---------- schematy (ten sam interfejs co wykres(): { el, set(v 0–1) → odczyt, ruch }) ----------
  // proces: kroki po kolei (uklad: pion | os | piramida), przypadek dostaje wartość w każdym kroku;
  // Długie słowo w wąskiej kolumnie: miękkie łączniki między sylabami, żeby łamało się „Jednoszcze-blowy”, a nie „Jednoszczeblow|y”.
  const SAM = "aeiouyąęó", dziel = (s) => String(s).replace(/([(/])(?=\p{L})/gu, (m) => (m === "/" ? "/\u200b" : "\u200b(")).replace(/[\p{L}\u00ad]{8,}/gu, (w) => {
    if (w.includes("\u00ad")) return w;
    const m = w.toLowerCase(), v = (i) => SAM.includes(m[i]); let o = "", od = 0;
    for (let i = 3; i <= w.length - 3; i++) if (v(i) === false && v(i + 1) && i - od >= 2 && [...m.slice(od, i)].some((z) => SAM.includes(z))) {
      let c = i; while (c > od + 1 && /^(sz|cz|rz|ch|dz|dź|dż|th|sh|ph|st|pr|br|bl|pl|tr|dr|kr|gr|cr|cl|fl|gl|kl|zg|sp)/.test(m.slice(c - 1, c + 1)) && !v(c - 1)) c--;
      if (c - od >= 2 && c >= 3) { o += w.slice(od, c) + "\u00ad"; od = c; }
    }
    return o + w.slice(od);
  });
  // porownanie: wiersz po wierszu, na końcu przypadek trafia do kolumny `cel`;
  // drzewo: pytania tak/nie, przypadek odpowiada (`odpowiedzi`) i dochodzi do wyniku;
  // macierz: 2×2, przypadek idzie `droga` ([x, y] 0–1), świeci ćwiartka, w której jest.
  const TN = { tak: { en: "yes", pl: "tak" }, nie: { en: "no", pl: "nie" } };
  const krok = (v, n) => Math.max(0, Math.min(n, Math.round(v * n)));
  // Gdzie kończy się ścieżka przypadku w drzewie: indeks pytania z wyjściem albo pytania.length (koniec).
  const drzewoKoniec = (g) => { const i = g.pytania.findIndex((q, k) => g.odpowiedzi[k] === q.wyjscie); return i < 0 ? g.pytania.length : i; };
  function schemat(g) {
    const el = h("div", { class: "pp-sch pp-s-" + g.tryb + (g.uklad ? " pp-u-" + g.uklad : ""), role: "img", "aria-label": L(g.opis) });
    const chip = g.przypadek ? h("span", { class: "pp-tok" }, ico("search"), h("span", { text: L(g.przypadek) })) : null;
    let set = () => [];
    if (g.tryb === "proces") {
      const K = g.kroki, n = K.length, pir = g.uklad === "piramida";
      const li = K.map((k, i) => h("li", { class: "pp-krok" + (k.kl ? " pp-k-" + k.kl : ""), style: pir ? `--w:${92 - (i * 42) / Math.max(1, n - 1)}%` : null },
        h("span", { class: "pp-nr", text: k.kiedy ? L(k.kiedy) : String(i + 1) }),
        h("span", { class: "pp-kt" }, h("b", { text: L(k.t) }), k.w ? h("span", { class: "pp-kw", text: L(k.w) }) : null)));
      el.append(...(chip ? [chip] : []), h("ol", { class: "pp-kroki" }, pir ? [...li].reverse() : li));
      set = (v) => {
        const k = krok(v, n);
        li.forEach((x, i) => { x.classList.toggle("on", i < k); x.classList.toggle("teraz", i === k - 1); });
        return k ? [h("span", { class: "pp-h", text: `${k}/${n} ` }), L(K[k - 1].d || K[k - 1].t)] : [h("span", { class: "pp-h", text: `0/${n}` })];
      };
    } else if (g.tryb === "porownanie") {
      // Siatka zamiast tabeli: nazwa wiersza nad komórkami, więc kolumny mają całą szerokość telefonu.
      const C = g.kolumny, R = g.wiersze, n = R.length + (chip ? 1 : 0), kol = `repeat(${C.length}, minmax(0, 1fr))`;
      const wiersz = (cls, kom) => h("div", { class: cls, style: `grid-template-columns:${kol}` }, kom);
      const rz = R.map((r) => h("div", { class: "pp-por-r", role: "row" }, h("span", { class: "pp-por-t", role: "rowheader", text: L(r.t) }), wiersz("pp-por-c", r.w.map((c, j) => h("span", { role: "cell", "data-k": j, text: L(c) })))));
      el.append(h("div", { class: "pp-por", role: "table" }, wiersz("pp-por-h", C.map((c, j) => h("b", { role: "columnheader", "data-k": j, text: dziel(L(c)) }))), rz),
        ...(chip ? [h("div", { class: "pp-cel" }, chip, h("span", { class: "pp-celk" }))] : []));
      set = (v) => {
        const k = krok(v, n), traf = chip && k === n;
        rz.forEach((x, i) => x.classList.toggle("on", i < k));
        el.querySelectorAll("[data-k]").forEach((x) => x.classList.toggle("pp-traf", traf && Number(x.dataset.k) === g.cel));
        if (chip) el.querySelector(".pp-celk").textContent = traf ? "→ " + L(C[g.cel]) : "";
        return traf ? [h("b", { text: L(C[g.cel]) }), g.dlaczego ? " · " + L(g.dlaczego) : ""] : k ? [h("b", { text: L(R[k - 1].t) })] : [];
      };
    } else if (g.tryb === "drzewo") {
      const Q = g.pytania, m = drzewoKoniec(g), n = Math.min(m + 1, Q.length) + 1;
      const wezly = Q.map((q, i) => h("li", { class: "pp-pyt" }, h("span", { class: "pp-q", text: L(q.q) }),
        h("span", { class: "pp-odp" }), h("span", { class: "pp-wyj" }, h("i", { text: L(TN[q.wyjscie]) + " →" }), " " + L(q.wynik))));
      const koniec = h("li", { class: "pp-pyt pp-kon" }, h("span", { class: "pp-wyj" }, h("i", { text: L(TN[Q[Q.length - 1].wyjscie === "tak" ? "nie" : "tak"]) + " →" }), " " + L(g.koniec)));
      el.append(...(chip ? [chip] : []), h("ol", { class: "pp-drzewo" }, wezly, koniec));
      set = (v) => {
        const k = krok(v, n), doszedl = k === n;
        wezly.forEach((x, i) => { const byl = i < k && i <= m && i < Q.length; x.classList.toggle("on", byl); x.querySelector(".pp-odp").textContent = byl ? L(TN[g.odpowiedzi[i]]) : ""; x.classList.toggle("pp-traf", doszedl && i === m); });
        koniec.classList.toggle("pp-traf", doszedl && m === Q.length);
        if (doszedl) return [h("b", { text: "→ " + L(m === Q.length ? g.koniec : Q[m].wynik) })];
        return k ? [L(Q[k - 1].q) + " ", h("b", { text: L(TN[g.odpowiedzi[k - 1]]) })] : [];
      };
    } else if (g.tryb === "macierz") {
      const C = g.cwiartki, D = g.droga, kom = [2, 3, 0, 1].map((q) => h("div", { class: "pp-cw", "data-q": q }, h("b", { text: L(C[q].t) })));
      const tok = h("span", { class: "pp-mtok", "aria-hidden": "true" }), siatka = h("div", { class: "pp-mac" }, kom, tok);
      el.append(...(chip ? [chip] : []), h("div", { class: "pp-macw" }, h("span", { class: "pp-osy", text: L(g.osie.y) + " →" }), siatka, h("span", { class: "pp-osx", text: L(g.osie.x) + " →" })));
      set = (v) => {
        const t = Math.max(0, Math.min(1, v)) * (D.length - 1), i = Math.min(D.length - 2, Math.floor(t)), f = t - i;
        const x = D[i][0] + (D[i + 1][0] - D[i][0]) * f, y = D[i][1] + (D[i + 1][1] - D[i][1]) * f, q = (y >= 0.5 ? 2 : 0) + (x >= 0.5 ? 1 : 0);
        tok.style.left = x * 100 + "%"; tok.style.top = (1 - y) * 100 + "%";
        kom.forEach((c) => c.classList.toggle("on", Number(c.dataset.q) === q));
        return [h("b", { text: L(C[q].t) }), C[q].d ? " · " + L(C[q].d) : ""];
      };
    }
    return { el, set, ruch: g.v || [0, 1] };
  }

  // ---------- walidator formatu „zdawalni-karty-teorii” v1 (Panel AI → „Paczka kart teorii” i scripts/karty-sprawdz.mjs) ----------
  // Rytm (decyzja D4, 4.12.2026): pierwsze zagadnienie lekcji pełne, kolejne krótkie; każda część lekcji w dokładnie jednym zagadnieniu.
  const RYTM = { glowny: ["co", "poco", "jak", "def", "ex", "ex", "zap"], krotki: ["co", "jak", "ex"] };
  const RODZAJE = new Set(["co", "poco", "jak", "def", "ex", "zap"]);
  // Formy zależne od płci w tekście (bez wzorów): -łeś/-łaś/-łbyś i „słowo(a)”; „F(a)” we wzorze to nie forma.
  const PLEC = /\p{L}+(łeś|łaś|łbyś|łabyś|łobyś)(?!\p{L})|\p{L}{2,}\(a\)/iu, ZAKAZ = /wstyd|bez wysiłku|bez nauki|gwarant|nie umiesz|leniw|beznadziejn/i;
  const slowaN = (t) => String(t || "").replace(/\\\([\s\S]*?\\\)/g, " x ").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  function waliduj(doc, lekcja) {
    const e = [];
    if (!doc || doc.format !== "zdawalni-karty-teorii" || doc.v !== 1) return ["format musi być „zdawalni-karty-teorii”, v 1"];
    const JEZ = doc.jezyk === "pl" ? ["pl"] : ["en", "pl"]; // jezyk "pl": karty bez wersji EN
    if (!doc.mid) e.push("brak mid");
    const L0 = lekcja?.content || lekcja, sekcje = L0?.lesson?.sections?.length ?? null;
    const pojecia = new Set((L0?.concepts || []).map((k) => znorm(k.term)));
    const dwa = (x, gdzie, max) => {
      if (!x || typeof x !== "object" || JEZ.some((l) => !String(x[l] || "").trim())) { e.push(`${gdzie}: brak tekstu ${JEZ.join(" albo ")}`); return; }
      for (const l of JEZ) {
        const t = String(x[l]);
        if ((t.match(/\\\(/g) || []).length !== (t.match(/\\\)/g) || []).length) e.push(`${gdzie}.${l}: niezamknięty wzór \\( \\)`);
        if (max && slowaN(t) > max) e.push(`${gdzie}.${l}: ponad ${max} słów (${slowaN(t)})`);
        for (const m of t.matchAll(TERM_RX)) if (pojecia.size && !pojecia.has(znorm(m[2]))) e.push(`${gdzie}.${l}: pojęcia „${m[2]}” nie ma w lekcji (concepts)`);
      }
      if (PLEC.test(String(x.pl).replace(/\\\([\s\S]*?\\\)/g, " "))) e.push(`${gdzie}.pl: forma zależna od płci`);
      if (ZAKAZ.test(x.pl) || ZAKAZ.test(x.en || "")) e.push(`${gdzie}: zakazane słowo`);
    };
    const wykresOk = (g, gdzie, rodzaj, hs) => {
      if (!TRYBY.has(g?.tryb)) { e.push(`${gdzie}: nieznany tryb „${g?.tryb}”`); return; }
      if (SCHEMATY[g.tryb]) { schematOk(g, gdzie, rodzaj, hs); return; }
      let F; try { F = wzor(g.fn, zmienne(g)); } catch (x) { e.push(`${gdzie}: ${x.message}`); return; }
      if (!Array.isArray(g.x) || g.x.length !== 2 || !(g.x[0] < g.x[1]) || !Array.isArray(g.y) || g.y.length !== 2 || !(g.y[0] < g.y[1])) { e.push(`${gdzie}: x i y muszą być [od, do]`); return; }
      if (JEZ.some((l) => !g.opis?.[l])) e.push(`${gdzie}: brak opisu wykresu ${JEZ.join("/")} (dla czytników ekranu)`);
      for (const dd of g.dodatkowe || []) { try { wzor(dd.fn); } catch (x) { e.push(`${gdzie}.dodatkowe: ${x.message}`); } }
      const wOknie = (x, y) => x >= g.x[0] && x <= g.x[1] && y >= g.y[0] && y <= g.y[1];
      if (zmienne(g) === "x") {
        let w = 0, n = 0;
        for (let k = 0; k <= 60; k++) { const x = g.x[0] + ((g.x[1] - g.x[0]) * k) / 60, y = F(x); if (Number.isFinite(y)) { n++; if (y >= g.y[0] && y <= g.y[1]) w++; } }
        if (!n || w / n < 0.5) e.push(`${gdzie}: krzywa jest w większości poza oknem y (w oknie ${w} z ${n} punktów)`);
      }
      if (SIECZNA.has(g.tryb)) {
        if (!Number.isFinite(g.x0)) e.push(`${gdzie}: brak x0`);
        else {
          const d = pochodna(F, g.x0);
          if (g.d != null && Math.abs(d - g.d) > 0.01 * Math.max(1, Math.abs(d))) e.push(`${gdzie}: d = ${g.d}, a ze wzoru wychodzi ${fmtT(d)}`);
          if (!wOknie(g.x0, F(g.x0))) e.push(`${gdzie}: punkt P poza oknem`);
          if (g.tryb === "anim" && !(g.h0 > 0 && wOknie(g.x0 + g.h0, F(g.x0 + g.h0)))) e.push(`${gdzie}: h0 musi być > 0, a punkt Q na starcie w oknie`);
          if (g.tryb === "stoj" && !(g.h > 0 && wOknie(g.x0 + g.h, F(g.x0 + g.h)))) e.push(`${gdzie}: h musi być > 0, a punkt Q w oknie`);
        }
      }
      if (g.v != null && !(Array.isArray(g.v) && g.v.length === 2 && g.v.every((x) => x >= 0 && x <= 1))) e.push(`${gdzie}: v musi być [start, koniec] z liczbami od 0 do 1`);
      if (g.tryb === "ciag" && !(g.N >= 2)) e.push(`${gdzie}: brak N (liczby wyrazów)`);
      if (g.tryb === "granica" && !Number.isFinite(g.x0)) e.push(`${gdzie}: brak x0`);
      if (g.tryb === "asymptota" && !(g.linie || []).length) e.push(`${gdzie}: brak asymptot (linie)`);
      if (g.tryb === "pole" && g.linia == null && !g.doNieskon && g.y[0] > 0) e.push(`${gdzie}: pole pod wykresem wymaga osi y od 0 (y[0] ≤ 0)`);
      if (g.tryb === "przekroj" && !(Array.isArray(g.yv) && g.yv.length === 2)) e.push(`${gdzie}: brak yv [od, do]`);
      if (g.tryb === "rodzina" && !(Array.isArray(g.C) && g.C.length === 2)) e.push(`${gdzie}: brak C [od, do]`);
      if (rodzaj === "jak" && !(RUCH[g.tryb] && !(g.tryb === "pole" && g.linia != null))) e.push(`${gdzie}: na „Jak to działa?” wykres musi mieć suwak (tryb: ${Object.keys(RUCH).join(", ")}, pole bez linia)`);
      if (rodzaj === "ex") {
        if (!Array.isArray(hs)) e.push(`${gdzie}: przykład z wykresem musi mieć hs (wartość na każdy krok)`);
        else if (!SIECZNA.has(g.tryb) && hs.some((v) => !(v >= 0 && v <= 1))) e.push(`${gdzie}: hs w trybie „${g.tryb}” to liczby od 0 do 1`);
        if (SIECZNA.has(g.tryb) && g.tryb !== "kroki") e.push(`${gdzie}: w przykładzie sieczna ma tryb „kroki”`);
      }
    };
    // Schematy: krótkie napisy (mieszczą się na telefonie), przypadek prowadzony do końca, w przykładzie hs 0–1.
    const schematOk = (g, gdzie, rodzaj, hs) => {
      if (JEZ.some((l) => !g.opis?.[l])) e.push(`${gdzie}: brak opisu schematu ${JEZ.join("/")} (dla czytników ekranu)`);
      if (g.przypadek) dwa(g.przypadek, `${gdzie}.przypadek`, 12);
      const lista = (a, od, doo, co) => { if (!Array.isArray(a) || a.length < od || a.length > doo) { e.push(`${gdzie}: ${co} musi mieć ${od}–${doo} pozycji`); return false; } return true; };
      if (g.tryb === "proces" && lista(g.kroki, 2, 6, "kroki")) {
        if (g.uklad && !["pion", "os", "piramida"].includes(g.uklad)) e.push(`${gdzie}: uklad to pion, os albo piramida`);
        g.kroki.forEach((k, i) => { if (k.kl && !["rise", "run", "lim"].includes(k.kl)) e.push(`${gdzie}.krok ${i + 1}: kl to rise, run albo lim`); dwa(k.t, `${gdzie}.krok ${i + 1}.t`, 6); if (k.w) dwa(k.w, `${gdzie}.krok ${i + 1}.w`, 10); if (k.d) dwa(k.d, `${gdzie}.krok ${i + 1}.d`, 16); if (k.kiedy) dwa(k.kiedy, `${gdzie}.krok ${i + 1}.kiedy`, 2); if (g.uklad === "os" && !k.kiedy) e.push(`${gdzie}.krok ${i + 1}: oś czasu wymaga kiedy`); });
      }
      if (g.tryb === "porownanie" && lista(g.kolumny, 2, 3, "kolumny") && lista(g.wiersze, 2, 5, "wiersze")) {
        g.kolumny.forEach((c, j) => dwa(c, `${gdzie}.kolumna ${j + 1}`, 4));
        g.wiersze.forEach((r, i) => { dwa(r.t, `${gdzie}.wiersz ${i + 1}.t`, 4); if (!Array.isArray(r.w) || r.w.length !== g.kolumny.length) e.push(`${gdzie}.wiersz ${i + 1}: w musi mieć tyle pól, ile kolumn`); else r.w.forEach((c, j) => dwa(c, `${gdzie}.wiersz ${i + 1}.w ${j + 1}`, 8)); });
        if (g.przypadek && !(Number.isInteger(g.cel) && g.cel >= 0 && g.cel < g.kolumny.length)) e.push(`${gdzie}: przypadek wymaga cel (numer kolumny od 0)`);
        if (g.dlaczego) dwa(g.dlaczego, `${gdzie}.dlaczego`, 14);
      }
      if (g.tryb === "drzewo" && lista(g.pytania, 1, 4, "pytania")) {
        g.pytania.forEach((q, i) => { dwa(q.q, `${gdzie}.pytanie ${i + 1}.q`, 10); dwa(q.wynik, `${gdzie}.pytanie ${i + 1}.wynik`, 6); if (!TN[q.wyjscie]) e.push(`${gdzie}.pytanie ${i + 1}: wyjscie to "tak" albo "nie"`); });
        dwa(g.koniec, `${gdzie}.koniec`, 6);
        if (!g.przypadek || !Array.isArray(g.odpowiedzi) || g.odpowiedzi.some((o) => !TN[o])) e.push(`${gdzie}: drzewo wymaga przypadek i odpowiedzi ("tak"/"nie")`);
        else if (g.odpowiedzi.length !== Math.min(drzewoKoniec(g) + 1, g.pytania.length)) e.push(`${gdzie}: odpowiedzi muszą prowadzić dokładnie do wyniku (bez nadmiarowych)`);
      }
      if (g.tryb === "macierz") {
        if (!g.osie?.x || !g.osie?.y) e.push(`${gdzie}: brak osie {x, y}`); else { dwa(g.osie.x, `${gdzie}.osie.x`, 4); dwa(g.osie.y, `${gdzie}.osie.y`, 4); }
        if (lista(g.cwiartki, 4, 4, "cwiartki")) g.cwiartki.forEach((c, i) => { dwa(c.t, `${gdzie}.cwiartka ${i + 1}.t`, 4); if (c.d) dwa(c.d, `${gdzie}.cwiartka ${i + 1}.d`, 10); });
        if (!Array.isArray(g.droga) || g.droga.length < 2 || g.droga.some((p) => !Array.isArray(p) || p.length !== 2 || p.some((x) => !(x >= 0 && x <= 1)))) e.push(`${gdzie}: droga to co najmniej 2 punkty [x, y] z liczbami 0–1`);
      }
      if (g.v != null && !(Array.isArray(g.v) && g.v.length === 2 && g.v.every((x) => x >= 0 && x <= 1))) e.push(`${gdzie}: v musi być [start, koniec] z liczbami od 0 do 1`);
      if (rodzaj === "ex" && (!Array.isArray(hs) || hs.some((v) => !(v >= 0 && v <= 1)))) e.push(`${gdzie}: przykład ze schematem musi mieć hs (liczby 0–1 na każdy krok)`);
    };
    // Znak sterujący w tekście = zepsuty wzór: w JSON pojedynczy „\\f”, „\\t”, „\\n”, „\\b”, „\\r” (\\frac, \\times, \\neq, \\beta, \\right) staje się znakiem.
    const sterujace = (v, gdzie) => { if (typeof v === "string") { if (/[\u0000-\u001f]/.test(v)) e.push(`${gdzie}: znak sterujący w tekście (zepsuty \\frac, \\times, \\neq, \\right…?)`); } else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) sterujace(x, gdzie + "." + k); };
    sterujace(doc.zagadnienia, "zagadnienia");
    const zag = Array.isArray(doc.zagadnienia) ? doc.zagadnienia : [];
    if (!zag.length) e.push("brak zagadnień");
    const zajete = new Map();
    zag.forEach((z, zi) => {
      const gz = `zagadnienie ${zi + 1}`;
      if (!z?.id) e.push(`${gz}: brak id`);
      dwa(z?.tytul, `${gz}.tytul`, 8);
      const zs = Array.isArray(z?.zastepuje) ? z.zastepuje : [];
      if (!zs.length) e.push(`${gz}: zastepuje musi wskazać co najmniej jedną część lekcji`);
      for (const k of zs) {
        if (!Number.isInteger(k) || k < 0 || (sekcje != null && k >= sekcje)) e.push(`${gz}: nie ma części lekcji ${k}`);
        else if (zajete.has(k)) e.push(`${gz}: część ${k} jest już w ${zajete.get(k)}`);
        else zajete.set(k, gz);
      }
      const karty = Array.isArray(z?.karty) ? z.karty : [], wzorzec = (zi === 0 ? RYTM.glowny : RYTM.krotki).join(", ");
      if (karty.map((k) => k?.k).join(", ") !== wzorzec) e.push(`${gz}: karty muszą iść w rytmie ${wzorzec} (jest: ${karty.map((k) => k?.k).join(", ") || "nic"})`);
      karty.forEach((k, ki) => {
        const gk = `${gz}.karta ${ki + 1} (${k?.k})`;
        if (!RODZAJE.has(k?.k)) { e.push(`${gk}: nieznany rodzaj karty`); return; }
        dwa(k.t, `${gk}.t`, 10);
        if (k.ico && !ICO[k.ico]) e.push(`${gk}: nieznana ikona „${k.ico}”`);
        if (["co", "poco", "jak"].includes(k.k)) dwa(k.p, `${gk}.p`, 60);
        if (k.k === "poco" || k.k === "zap") {
          if (!Array.isArray(k.lista) || k.lista.length < 2 || k.lista.length > 4) e.push(`${gk}: lista musi mieć 2–4 punkty`);
          (k.lista || []).forEach((it, i) => { dwa(it, `${gk}.lista ${i + 1}`, 35); if (it?.ico && !ICO[it.ico]) e.push(`${gk}.lista ${i + 1}: nieznana ikona „${it.ico}”`); });
        }
        if (k.k === "zap") { if (k.blad) dwa(k.blad, `${gk}.blad`, 40); else e.push(`${gk}: brak typowego błędu (blad)`); }
        if (k.k === "def") {
          if (Array.isArray(k.regula)) { if (!k.regula.length) e.push(`${gk}: pusta regula`); k.regula.forEach((r, i) => { dwa(r, `${gk}.regula ${i + 1}`, 20); if (r?.kl && !["rise", "run", "lim"].includes(r.kl)) e.push(`${gk}.regula ${i + 1}: kl to rise, run albo lim`); }); }
          else if (!/\\\(/.test(k.wzor || "")) e.push(`${gk}: brak wzoru \\( \\) albo reguły słownej (regula)`);
          if (!Array.isArray(k.legenda) || !k.legenda.length || k.legenda.length > 4) e.push(`${gk}: legenda musi mieć 1–4 pozycje`);
          (k.legenda || []).forEach((it, i) => dwa(it, `${gk}.legenda ${i + 1}`, 30));
          dwa(k.dlaczego, `${gk}.dlaczego`, 60);
        }
        if (k.k === "ex") {
          if (!Array.isArray(k.kroki) || k.kroki.length < 2 || k.kroki.length > 5) e.push(`${gk}: przykład musi mieć 2–5 kroków`);
          (k.kroki || []).forEach((it, i) => dwa(it, `${gk}.krok ${i + 1}`, 30));
          dwa(k.wynik, `${gk}.wynik`, 45);
          if (k.zad) dwa(k.zad, `${gk}.zad`, 60);
          if (k.g && Array.isArray(k.hs) && k.hs.length !== (k.kroki || []).length) e.push(`${gk}: hs musi mieć tyle wartości, ile kroków`);
        }
        if (k.k === "jak" && !k.g) e.push(`${gk}: „Jak to działa?” musi mieć wykres`);
        if (k.k === "co" && zi === 0 && !k.g) e.push(`${gk}: „Co to jest?” w głównym zagadnieniu musi mieć wykres`);
        if (k.g) wykresOk(k.g, `${gk}.g`, k.k, k.hs);
      });
      const q = z?.sprawdz;
      if (!q) e.push(`${gz}: brak pytania „Sprawdź się”`);
      else {
        dwa(q.q, `${gz}.sprawdz.q`, 45);
        if (!Array.isArray(q.options) || q.options.length !== 3 || q.options.some((o) => !(typeof o === "string" ? o.trim() : JEZ.every((l) => o?.[l]?.trim())))) e.push(`${gz}.sprawdz: dokładnie 3 odpowiedzi (tekst albo { en, pl })`);
        if (q.correct !== 0) e.push(`${gz}.sprawdz: poprawna odpowiedź na pozycji 0`);
        // „dlug” (jak w narz/sprawdz.py): poprawna nie może wyróżniać się długością
        else if (Array.isArray(q.options) && q.options.length === 3) for (const l of JEZ) {
          const dl = q.options.map((o) => String(typeof o === "string" ? o : o?.[l] || "").replace(/\\\(|\\\)/g, "").length), mx = Math.max(dl[1], dl[2]);
          if (dl[0] >= 1.5 * mx && dl[0] - mx >= 15) e.push(`${gz}.sprawdz.${l}: poprawna odpowiedź wyraźnie dłuższa od złych (dlug)`);
        }
        if (!Array.isArray(q.not) || q.not.length !== 3 || q.not[0]) e.push(`${gz}.sprawdz: not = [null, wyjaśnienie, wyjaśnienie]`);
        else q.not.slice(1).forEach((x, i) => dwa(x, `${gz}.sprawdz.not ${i + 2}`, 40));
        dwa(q.why, `${gz}.sprawdz.why`, 45);
      }
    });
    if (sekcje != null) for (let k = 0; k < sekcje; k++) if (!zajete.has(k)) e.push(`część lekcji ${k} nie ma swojego zagadnienia (każda część w dokładnie jednym)`);
    return e;
  }

  // ---------- renderer karty „tk” w odtwarzaczu lekcji (LPR.tk) ----------
  const glowa = (card) => h("h2", { class: "pp-kh", lang: lang() }, L(card.d.t));
  const ETYK = { anim: { en: "Move point Q", pl: "Przesuwaj punkt Q" }, punkt: { en: "Move the point", pl: "Przesuwaj punkt" }, ciag: { en: "Number of terms n", pl: "Liczba wyrazów n" },
    granica: { en: "Bring x closer to x₀", pl: "Zbliżaj x do x₀" }, asymptota: { en: "Move the point", pl: "Przesuwaj punkt" }, pole: { en: "Number of rectangles", pl: "Liczba prostokątów" },
    poleDo: { en: "Upper limit", pl: "Górna granica" }, rodzina: { en: "Constant C", pl: "Stała C" }, przekroj: { en: "Value of y", pl: "Wartość y" },
    proces: { en: "Step by step", pl: "Krok po kroku" }, porownanie: { en: "Row by row", pl: "Wiersz po wierszu" }, drzewo: { en: "Question by question", pl: "Pytanie po pytaniu" }, macierz: { en: "Move the case", pl: "Przesuwaj przypadek" } };
  const etykieta = (g) => (g.tryb === "przekroj" && g.ynazwa ? { en: "Value of " + g.ynazwa, pl: "Wartość " + g.ynazwa } : g.tryb === "pole" && g.doNieskon ? ETYK.poleDo : ETYK[g.tryb]);
  const parametr = (g, v) => (SIECZNA.has(g.tryb) ? (g.h0 || 2) * v : v);
  // Karta „Jak to działa?”: wykres z suwakiem i przyciskiem „Odtwórz”; sam rusza raz po wejściu (przy ograniczonych animacjach bez ruchu, a schemat od razu w całości).
  function wykresSterowany(g, ctx) {
    const w = wykres(g), box = h("div", { class: "pp-wykbox" }, w.el), odczyt = h("p", { class: "pp-odczyt", "aria-live": "polite" });
    if (!w.ruch) { odczyt.replaceChildren(...w.set(SIECZNA.has(g.tryb) ? (g.tryb === "stoj" ? g.h : 0) : 1)); return [box, odczyt.childNodes.length ? odczyt : null]; }
    const [od, doo] = w.ruch, etyk = L(etykieta(g));
    const suwak = h("input", { type: "range", min: "0", max: "100", step: "1", class: "pp-suwak", "aria-label": etyk });
    let raf = 0;
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
    const pokaz = (v) => { odczyt.replaceChildren(...w.set(parametr(g, v))); suwak.value = String(Math.round(v * 100)); };
    suwak.oninput = () => { stop(); pokaz(Number(suwak.value) / 100); };
    const graj = () => {
      stop();
      if (P().lpReduced?.()) { let k = 0; const krok = () => { pokaz(od + ((doo - od) * k) / 4); if (++k <= 4) raf = requestAnimationFrame(() => setTimeout(krok, 650)); }; krok(); return; }
      const t0 = performance.now(), T = 2600;
      const klatka = (t) => { const p = Math.min(1, (t - t0) / T), e = 1 - Math.pow(1 - p, 3); pokaz(od + (doo - od) * e); if (p < 1 && w.el.isConnected) raf = requestAnimationFrame(klatka); else raf = 0; };
      raf = requestAnimationFrame(klatka);
    };
    pokaz(P().lpReduced?.() && SCHEMATY[g.tryb] ? doo : od);
    if (ctx.fresh && !P().lpReduced?.()) setTimeout(() => { if (w.el.isConnected) graj(); }, 450);
    return [box, odczyt, h("div", { class: "pp-ster" },
      h("button", { type: "button", class: "btn small pp-graj", onclick: graj }, ico("replay"), L({ en: "Play again", pl: "Odtwórz" })),
      h("label", { class: "pp-suwlab" }, h("span", { text: etyk }), suwak))];
  }
  // Karty „Co to jest?” i „Definicja”: stan końcowy bez suwaka (na „Co to jest?” krzywa może się narysować).
  function wykresStaly(g, ctx) {
    const w = wykres(g), box = h("div", { class: "pp-wykbox" }, w.el);
    const out = w.set(SIECZNA.has(g.tryb) ? (g.tryb === "stoj" ? g.h : 0) : w.ruch ? w.ruch[1] : 1);
    if (g.rysuj && ctx.fresh && !P().lpReduced?.()) w.el.classList.add("pp-rysuj");
    return [box, g.tryb === "pole" && g.linia != null && out.length ? h("p", { class: "pp-odczyt" }, ...out) : null];
  }
  // Przykłady: wykres idzie za krokami (hs: h dla siecznej, 0–1 dla innych trybów).
  function wykresKroki(g, r, hs) {
    const w = wykres(g, { niski: true }), box = h("div", { class: "pp-wykbox" }, w.el);
    const v = r ? hs[Math.min(r, hs.length) - 1] : SIECZNA.has(g.tryb) ? (hs[0] || 1) * 2 : w.ruch ? w.ruch[0] : 1;
    const out = w.set(v);
    return [box, !SIECZNA.has(g.tryb) && out.length ? h("p", { class: "pp-odczyt" }, ...out) : null];
  }
  function kartaEx(card, ctx) {
    const d = card.d, n = d.kroki.length, r = Math.min(ctx.rev, n), all = r >= n;
    const tab = all && d.tabela ? h("table", { class: "pp-tab" },
      h("thead", {}, h("tr", {}, h("th", { scope: "row", text: "h" }), L(d.tabela.h).map((x) => h("td", { text: x })))),
      h("tbody", {}, h("tr", {}, h("th", { scope: "row", text: L(d.tabela.nazwa || { en: "secant slope", pl: "nachylenie" }) }), L(d.tabela.w).map((x) => h("td", { text: x }))))) : null;
    return {
      el: [d.zad ? h("p", { class: "pp-zad" }, ...txt(L(d.zad), ctx)) : null,
        d.g ? h("div", { class: "pp-fig" }, wykresKroki(d.g, r, d.hs || [])) : null,
        r ? h("ol", { class: "lp-steps pp-kroki" }, d.kroki.slice(0, r).map((s, i) => h("li", { class: i === ctx.fx.newStep ? "lp-new" : null }, h("span", {}, ...txt(L(s), ctx))))) : null,
        all ? h("div", { class: "lp-ans lp-new pp-wynik" }, ...txt(L(d.wynik), ctx)) : null, tab],
      cta: all ? null : { label: r === 0 ? L({ en: "Show the first step", pl: "Pokaż pierwszy krok" }) : r === n - 1 ? L({ en: "Last step and the result", pl: "Ostatni krok i wynik" }) : L({ en: `Next step (${r + 1}/${n})`, pl: `Następny krok (${r + 1}/${n})` }),
        fn: () => ctx.setRev(r + 1, { newStep: r }) },
    };
  }
  function tk(card, ctx) {
    const d = card.d, head = glowa(card), fig = (x) => h("div", { class: "pp-fig" }, x);
    if (d.k === "jak") return { el: [head, h("p", { class: "lp-big pp-p" }, ...txt(L(d.p), ctx)), d.g ? fig(wykresSterowany(d.g, ctx)) : null] };
    if (d.k === "ex") { const x = kartaEx(card, ctx); return { el: [head, ...x.el], cta: x.cta }; }
    if (d.k === "poco") return { el: [head, h("ul", { class: "pp-uzycia" }, d.lista.map((it) => h("li", {}, h("span", { class: "pp-uico" }, ico(it.ico)), h("span", {}, ...txt(L(it), ctx))))), h("p", { class: "pp-p" }, ...txt(L(d.p), ctx))] };
    if (d.k === "def") {
      return { el: [head, d.regula ? h("p", { class: "pp-regula" }, d.regula.map((r) => h("span", { class: r.kl ? "pp-r-" + r.kl : null, text: L(r) + " " }))) : h("div", { class: "pp-wzor" }, d.wzor), d.g ? fig(wykresStaly(d.g, ctx)) : null,
        h("ul", { class: "pp-leg" }, d.legenda.map((it) => h("li", { class: "pp-leg-" + it.kl }, h("i", { "aria-hidden": "true" }), h("span", {}, ...txt(L(it), ctx))))),
        h("h3", { class: "pp-why", text: L({ en: "Why like this?", pl: "Dlaczego tak?" }) }), h("p", { class: "pp-p" }, ...txt(L(d.dlaczego), ctx))] };
    }
    if (d.k === "zap") return { el: [head, h("ul", { class: "pp-zap" }, d.lista.map((it) => h("li", {}, ico("check"), h("span", {}, ...txt(L(it), ctx))))),
      d.blad ? h("p", { class: "pp-blad" }, ico("warn"), h("span", {}, ...txt(L(d.blad), ctx))) : null,
      h("p", { class: "pp-zapisane" }, ico("book"), L({ en: "Saved in your cheat sheet", pl: "Zapisane w Twojej Ściądze" }))] };
    return { el: [head, h("p", { class: "lp-big pp-p" }, ...txt(L(d.p), ctx)), d.g ? fig(wykresStaly(d.g, ctx)) : null] };
  }

  // ---------- talia lekcji: najpierw teoria, bez rozgrzewki i zagadki przed nią ----------
  const STATE_K = (id) => "bm-lp-pp:" + id, TEORIA_K = (id) => "bm-lp-th:" + id;
  function taliaPelna(m, c) {
    const base = P().lpBuildDeck(m, c.lesson, c), K = karty(m.id), zag = K?.zagadnienia || [], bites = [];
    tylkoPL = K?.jezyk === "pl";
    const zast = new Set(zag.flatMap((z) => z.zastepuje || []));
    zag.forEach((z, zi) => {
      const q = z.sprawdz;
      bites.push({ id: "tk" + (zi + 1), kind: "sec", theory: true, zag: z, title: L(z.tytul), cards: [
        ...(z.karty || []).map((d, i) => ({ id: `tk${zi + 1}-${i}`, type: "tk", d, sec: z.zastepuje?.[0] })),
        ...(q ? [P().lpMc({ q: L(q.q), options: q.options.map((o) => L(o)), correct: q.correct, not: (q.not || []).map((x) => L(x)), why: L(q.why) }, `tk${zi + 1}-c`, L({ en: "Check yourself", pl: "Sprawdź się" }), { retry: true, check: true, sec: z.zastepuje?.[0] })] : []),
      ] });
    });
    // Rozgrzewka i zagadka (decyzja D2): nie przed teorią, tylko po niej, na początku ćwiczeń jako krótka powtórka.
    const powt = base.bites.flatMap((b) => b.cards.filter((x) => x.type !== "title" && (b.kind === "warm" || /^w-/.test(x.id))))
      .map((x) => ({ ...x, label: x.type === "hook" ? L({ en: "🧩 Puzzle", pl: "🧩 Zagadka" }) : "🔁 " + L({ en: "Review", pl: "Powtórka" }) }));
    const zagadka = powt.some((x) => x.type === "hook");
    for (const b of base.bites) {
      if (b.kind === "warm" || (b.kind === "sec" && zast.has(b.sec))) continue;
      const cards = b.cards.filter((x) => x.type !== "title" && !/^w-/.test(x.id) && (zagadka || x.id !== "f-hk"));
      if (cards.length) bites.push({ ...b, cards });
    }
    if (powt.length) {
      const cw = bites.find((b) => b.kind === "practice" && !b.optional);
      if (cw) cw.cards.unshift(...powt);
      else bites.splice(Math.max(0, bites.findIndex((b) => b.kind === "final")) || bites.length, 0, { id: "powt", kind: "practice", title: L({ en: "Review", pl: "Powtórka" }), cards: powt });
    }
    bites.forEach((b, i) => {
      b.no = i + 1; if (b.kind === "sec") b.icon = String(b.no);
      b.cards.unshift({ id: b.id + "-t", type: "title", bite: i });
      b.min = b.theory ? Math.max(1, Math.round(b.cards.length * 0.45)) : b.min || 3;
    });
    return { sig: "pp1:" + base.sig + ":" + (K ? JSON.stringify(K).length : 0), bites, parts: bites.length, simple: base.simple };
  }
  // Dwie ścieżki (29.12.2026, decyzja Bartka): „od zera” to teoria, a lekcja przedmiotu, który ma taki kurs, to ćwiczenia i minimum teorii.
  // Przedmioty bez kursu „od zera” zostają przy lekcji z pełną teorią (inaczej nie byłoby jej gdzie przeczytać).
  const cwiczy = (m) => !!window.ZD_KURS?.dzis?.(m.subjectId) && (karty(m.id)?.zagadnienia || []).some((z) => (z.karty || []).some((d) => d.k === "zap"));
  // Lekcja „już wiesz”: jedna karta „Zapamiętaj”, potem pytania do każdego zagadnienia (z kart i z sekcji lekcji), zadania i bilet.
  function taliaCwiczen(m, c, d) {
    const bez = (b) => b.cards.filter((x) => x.type !== "title"), teoria = d.bites.filter((b) => b.theory), zadania = d.bites.filter((b) => b.kind === "practice");
    const zap = teoria.flatMap((b) => bez(b).filter((x) => x.type === "tk" && x.d.k === "zap")), pyt = L({ en: "Question", pl: "Pytanie" });
    const szybkie = teoria.flatMap((b) => bez(b).filter((x) => x.type === "mc")).map((x) => ({ ...x, label: pyt }));
    const sytuacje = (c.lesson?.sections || []).map((x, k) => (x.check?.q ? P().lpMc(x.check, `cw-s${k}`, "Question", { sec: k, retry: true, check: true }) : null)).filter(Boolean);
    const czesc = (id, kind, title, cards, min, o) => (cards.length ? [{ id, kind, title, cards, min, ...o }] : []);
    // Pierwszy zestaw trudniejszych zadań jest częścią lekcji, reszta zostaje dla chętnych.
    let i = 0; const reszta = zadania.map((b) => ({ ...b, cards: bez(b), optional: b.optional && i++ > 0 ? true : undefined }));
    const mc = (n) => Math.max(1, Math.round(n * 0.45));
    const bites = [...czesc("przyp", "sec", L({ en: "Remember", pl: "Przypomnij" }), zap, 1, { theory: true, dwujez: true }),
      ...czesc("cw1", "practice", L({ en: "Quick questions", pl: "Szybkie pytania" }), szybkie, mc(szybkie.length), { dwujez: true }),
      ...reszta.filter((b) => !b.optional).slice(0, 1), ...czesc("cw2", "practice", "Questions", sytuacje, mc(sytuacje.length)),
      ...reszta.filter((b) => !b.optional).slice(1), ...reszta.filter((b) => b.optional), ...d.bites.filter((b) => b.kind === "final").map((b) => ({ ...b, cards: bez(b) }))];
    bites.forEach((b, j) => { b.no = j + 1; b.cards = [{ id: b.id + "-t", type: "title", bite: j }, ...b.cards]; });
    return { sig: "cw1:" + d.sig, cw: true, bites, parts: bites.length, simple: d.simple };
  }
  const talia = (m, c) => { const d = taliaPelna(m, c); return cwiczy(m) ? taliaCwiczen(m, c, d) : d; };
  // Sama teoria tej lekcji (bez pytań): dla kogoś, kto trafił na ćwiczenia, a tematu jeszcze nie zna.
  function taliaTeorii(m, c) {
    const d = taliaPelna(m, c), bites = d.bites.filter((b) => b.theory).map((b, i) => ({ ...b, no: i + 1, icon: String(i + 1), dwujez: true, cards: b.cards.filter((x) => x.type !== "mc").map((x) => (x.type === "title" ? { ...x, bite: i } : x)) }));
    bites.forEach((b) => { b.min = Math.max(1, Math.round(b.cards.length * 0.45)); });
    return { sig: "th1:" + d.sig, bites, parts: bites.length, simple: d.simple };
  }
  // Ta sama talia do liczenia czasu i postępu (Dziś, listy lekcji): składana raz na treść, karty i język.
  const PAM = new Map();
  function taliaPam(m, c) {
    const K = karty(m.id), j = lang(), x = PAM.get(m.id);
    if (x && x.c === c && x.K === K && x.j === j) return x.d;
    const d = talia(m, c); PAM.set(m.id, { c, K, j, d }); return d;
  }
  // Minuty do końca wymaganych części i czy lekcja jest zaczęta.
  function postep(m, c) {
    const d = taliaPam(m, c), st = stan(m, d), suma = (xs) => xs.reduce((a, b) => a + (b.min || 0), 0), req = d.bites.filter((b) => !b.optional);
    const zostalo = suma(req.filter((b) => !st?.done?.[b.id]));
    return { zaczeta: !!st && !st.finished && zostalo > 0 && (Object.keys(st.done || {}).length > 0 || Object.keys(st.ans || {}).length > 0), zostalo: zostalo || suma(req) };
  }
  // Poprawka tekstu w lekcji zmienia sig: zrobione części zostają, dopóki lekcja ma tyle samo części (tak samo robi lpLoad).
  function stan(m, deck) {
    let s = null; try { s = JSON.parse(localStorage.getItem(STATE_K(m.id)) || "null"); } catch {}
    if (s && s.sig !== deck.sig && s.n !== deck.bites.length) s = null;
    return zKonta(m, deck, s);
  }
  // Miejsce w lekcji na koncie (29.12.2026): progress.lp[id].p = { n: części w talii, d: [zrobione części], b: część, i: karta, at: czas },
  // żeby na innym urządzeniu lekcja zaczynała się tam, gdzie ktoś skończył. Zrobione części się sumują, miejsce bierzemy nowsze.
  // Lekcja zaczęta przed tą zmianą ma na koncie tylko liczbę części (lp[id].b): przyjmujemy, że to pierwsze części po kolei.
  function zKonta(m, deck, s) {
    const lp = A().S.progress?.lp?.[m.id], ids = deck.bites.map((b) => b.id), req = deck.bites.filter((b) => !b.optional).map((b) => b.id);
    if (!lp || window.skrot?.podglad || P().lessonDone(m)) return s;
    const p = lp.p?.n === ids.length ? lp.p : null, mam = s?.done || {};
    let d = [], gdzie = null;
    if (p) { d = (p.d || []).filter((x) => ids.includes(x)); if ((p.at || 0) > (s?.at || 0) && ids.includes(p.b)) gdzie = [ids.indexOf(p.b), p.i || 0, p.at]; }
    else if (!lp.p && lp.b?.[1] === req.length && lp.b[0] > req.filter((x) => mam[x]).length) { d = req.slice(0, lp.b[0]); gdzie = [Math.max(0, ids.indexOf(req[lp.b[0]])), 0, s?.at || 0]; }
    const nowe = d.filter((x) => !mam[x]);
    if (!nowe.length && !gdzie) return s;
    const w = s && s.sig === deck.sig ? s : { sig: deck.sig, n: ids.length, bite: 0, idx: 0, ans: {}, rev: {}, extra: {}, done: { ...mam }, xp: 0, combo: 0, best: 0, bs: {}, checks: {}, paid: {} };
    for (const x of nowe) w.done[x] = p?.at || Date.now();
    if (gdzie) {
      const [bi, i, at] = gdzie, b = deck.bites[bi];
      // Pytania końcowe zawsze od początku: odpowiedzi są tylko na tamtym urządzeniu, a liczą się do wyniku.
      if (bi !== w.bite || i !== w.idx) { w.bite = bi; w.idx = b.kind === "final" ? 0 : Math.min(i, b.cards.length - 1); w.extra = { ...w.extra, [bi]: [] }; delete w.bs?.[bi]; }
      w.at = at;
    }
    try { localStorage.setItem(STATE_K(m.id), JSON.stringify(w)); } catch {}
    return w;
  }
  // Zapis miejsca na koncie: przy przejściu do kolejnej części, przy zamknięciu lekcji i gdy strona znika z ekranu (od razu).
  function naKonto(m, odRazu) {
    const LP = A().LP, st = LP.st, wszystkie = A().S.progress?.lp || {}, lp = wszystkie[m.id];
    if (!st || LP.m?.id !== m.id) return;
    const zapisz = (x) => A()[odRazu ? "saveProgress" : "progSoon"]({ lp: { ...wszystkie, [m.id]: x } });
    if (P().lessonDone(m)) { if (lp?.p) { const { p, ...reszta } = lp; zapisz(reszta); } return; } // zrobiona lekcja: miejsce już niepotrzebne
    const d = Object.keys(st.done), b = LP.deck.bites[st.bite].id, i = st.idx;
    if (!d.length && i < 2 && !Object.keys(st.ans).length) return; // samo otwarcie to jeszcze nie początek
    if (lp?.p && lp.p.b === b && lp.p.i === i && (lp.p.d || []).length === d.length) return;
    st.at = Date.now();
    zapisz({ ...(lp || {}), p: { n: LP.deck.bites.length, d, b, i, at: st.at } });
  }
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { const LP = window.ZD_APP?.LP; if (document.visibilityState === "hidden" && LP?.open && LP.src?.prosto && LP.src.kind === "lesson") naKonto(LP.m, true); });
  // Obrazki kroków (jak ikony kursów „od zera”): książka z pomysłem, kartka z ołówkiem, tarcza ze strzałą.
  const OBRAZ = {
    sec: '<rect x="4" y="4" width="72" height="72" rx="20" fill="#E3F0FD"/><path d="M40 34c-7-5-15-6-25-5v32c10-1 18 0 25 5 7-5 15-6 25-5V29c-10-1-18 0-25 5z" fill="#1C6FB8"/><path d="M40 36c-6-4-13-5-21-4v25c8-1 15 0 21 4 6-4 13-5 21-4V32c-8-1-15 0-21 4z" fill="#fff"/><path d="M40 36v25M24 40c4 0 7 0 11 2M24 48c4 0 7 0 11 2M56 40c-4 0-7 0-11 2M56 48c-4 0-7 0-11 2" fill="none" stroke="#9CC4E8" stroke-width="2.500" stroke-linecap="round"/><circle cx="40" cy="19" r="8" fill="#FFD45E"/><path d="M37 27h6v4h-6z" fill="#8A6239"/><path d="M26 19h-4M58 19h-4M29 10l-3-2M51 10l3-2" stroke="#F0A81C" stroke-width="3" stroke-linecap="round"/>',
    practice: '<rect x="4" y="4" width="72" height="72" rx="20" fill="#FFE8CC"/><rect x="18" y="15" width="36" height="50" rx="5" fill="#fff"/><path d="M25 27l3 3 6-6M25 41l3 3 6-6" fill="none" stroke="#1A7F45" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M39 28h9M39 42h7M25 55h10" stroke="#D9B98A" stroke-width="3.500" stroke-linecap="round"/><path d="M60 28l8 5-17 28-9 5 1-10z" fill="#F08A24"/><path d="M60 28l8 5-3 5-8-5z" fill="#C8412F"/><path d="M43 56l8 5-9 5z" fill="#F9E3B4"/><path d="M42.500 62.500l3 1.700-3.500 1.800z" fill="#26382E"/>',
    final: '<rect x="4" y="4" width="72" height="72" rx="20" fill="#DDF3D0"/><circle cx="37" cy="43" r="24" fill="#C8412F"/><circle cx="37" cy="43" r="17" fill="#fff"/><circle cx="37" cy="43" r="10" fill="#C8412F"/><circle cx="37" cy="43" r="3.500" fill="#fff"/><path d="M37 43l24-24" stroke="#26382E" stroke-width="4" stroke-linecap="round"/><path d="M56 24l1-9 8-7 1 6 6 1-7 8z" fill="#FFD45E" stroke="#B07A00" stroke-width="2" stroke-linejoin="round"/>',
  };
  const obraz = (k) => { const s = h("span", { class: "ps-obraz", "aria-hidden": "true" }); s.innerHTML = `<svg viewBox="0 0 80 80">${OBRAZ[k]}</svg>`; return s; };
  // Trzy kroki lekcji: tak samo nazwane na ekranie lekcji i nad kartami. co = czego jest w kroku, rob = co teraz zrobić.
  const KROK = {
    sec: { t: "Zrozum", mina: "hi", powie: "Zacznij tutaj. Wyjaśnię po kolei.", co: "Wyjaśnienia i przykłady", rob: "Czytaj po kolei i patrz na przykłady." },
    practice: { t: "Poćwicz", mina: "think", powie: "Temat już znasz. Teraz poćwicz.", co: "Zadania z tego tematu", rob: "Rozwiąż zadania. Możesz się mylić." },
    final: { t: "Sprawdź się", mina: "ok", powie: "Już prawie koniec. Sprawdź, ile pamiętasz.", co: "Kilka pytań na koniec", rob: "Przypomnij sobie najważniejsze i odpowiedz na pytania." },
  };
  const KROK_CW = { ...KROK,
    sec: { t: "Przypomnij", mina: "hi", powie: "Krótkie przypomnienie i ćwiczymy.", co: "Samo najważniejsze", rob: "Przeczytaj to, co najważniejsze." },
    practice: { ...KROK.practice, powie: "Teraz ćwiczenia. Możesz się mylić.", co: "Pytania i zadania" },
  };
  // Kroki, które ta lekcja naprawdę ma: [{ k, t, co, rob, czesci: [[część, numer w talii]] }]. Zadania dla chętnych nie są krokiem.
  const kroki = (deck) => Object.keys(KROK).map((k) => ({ k, ...(deck.cw ? KROK_CW : KROK)[k], czesci: deck.bites.map((b, i) => [b, i]).filter(([b]) => !b.optional && b.kind === k) })).filter((x) => x.czesci.length);
  const DOL = { "Dalej": "Next", "Sprawdź": "Check", "Rozumiem": "Got it", "Nie rozumiem": "I don’t get it", "Ściąga": "Cheat sheet" };
  function otworz(m, c, bi) { return P().playerOpen(zrodlo(m, c), bi); }
  function zrodlo(m, c, teoria) {
    const base = P().lpLessonSource(m, c);
    // Jeden link języka w nagłówku: karty teorii i pytania do nich po angielsku albo po polsku (dalsze części są tylko po angielsku).
    const LP = A().LP, jez = h("button", { type: "button", class: "link pp-jez", hidden: true, onclick: () => { setLang(lang() === "pl" ? "en" : "pl"); LP.deck = LP.src.build(); P().lpRefresh(); } });
    // Pasek pod górą odtwarzacza: który to krok i co w nim zrobić.
    const gdzie = h("div", { class: "ps-krok" });
    const pokazKrok = () => {
      const b = LP.deck.bites[LP.st.bite], ks = kroki(LP.deck), i = ks.findIndex((x) => x.k === b.kind);
      if (!gdzie.isConnected) LP.el.head.append(gdzie);
      gdzie.hidden = !!LP.el.stage.querySelector(".lp-koniec");
      const nowy = b.optional ? "chetni" : b.kind; if (gdzie.dataset.k === nowy) return; gdzie.dataset.k = nowy;
      const buzia = P().stas?.(b.optional || i < 0 ? "think" : ks[i].mina); buzia?.classList.add("ps-buzia");
      gdzie.replaceChildren(buzia || "", h("span", { class: "ps-kt" }, teoria ? [h("b", { text: "Teoria" }), h("span", { text: KROK.sec.rob })] : b.optional || i < 0 ? [h("b", { text: "Dla chętnych" }), h("span", { text: "Trudniejsze zadania." })]
        : [h("b", {}, h("span", { text: P().EN ? `Step ${i + 1} of ${ks.length}` : `Krok ${i + 1} z ${ks.length}` }), ": ", h("span", { text: ks[i].t })), h("span", { text: ks[i].rob })]));
    };
    // Teoria: osobny stan w tej przeglądarce, bez wpływu na postęp lekcji. Przeczytana w całości otwiera się od początku, już bez punktów.
    let czytana = false;
    if (teoria) { try { const s = JSON.parse(localStorage.getItem(TEORIA_K(m.id)) || "null"); czytana = !!s && taliaTeorii(m, c).bites.every((b) => s.done?.[b.id]); if (czytana) localStorage.removeItem(TEORIA_K(m.id)); } catch {} }
    else stan(m, talia(m, c)); // najpierw miejsce z konta (inne urządzenie)
    let czesc = null;
    return { ...base, prosto: true, ...(teoria ? { kind: "teoria", label: "Teoria: " + krotko(m), closeLabel: "Zamknij", xp: czytana ? { bite: 0 } : null, onFinish: null, cwicz: () => zrodlo(m, c) } : { teoria: talia(m, c).cw ? () => zrodlo(m, c, true) : null }),
      stateKey: (teoria ? TEORIA_K : STATE_K)(m.id), build: () => (teoria ? taliaTeorii : talia)(m, c), sciaga: () => sciagaLekcji(m, c),
      decorTop: (el) => el.head.append(jez),
      onClose: () => { if (!teoria) naKonto(m); },
      onShow: () => { pokazKrok(); LP.st.at = Date.now(); if (!teoria && czesc !== null && czesc !== LP.st.bite) naKonto(m); czesc = LP.st.bite; { const b = LP.deck.bites[LP.st.bite]; jez.hidden = tylkoPL || !(b?.theory || b?.dwujez); } const pl = lang() === "pl"; jez.textContent = pl ? "English" : "Po polsku"; jez.lang = pl ? "en" : "pl";
        // Karta po angielsku ma też angielskie przyciski na dole (na polskiej stronie; angielską tłumaczy i18n.js).
        if (!jez.hidden && !pl) for (const b of [LP.el.cta, LP.el.help]) if (DOL[b.textContent]) b.textContent = DOL[b.textContent]; } };
  }

  // ---------- Ściąga w lekcji (okno): ta lekcja + co trzeba pamiętać z wcześniejszych ----------
  // Ściąga prościej (9.12.2026): pojęcie i szybkie tłumaczenie w jednym wierszu, definicja po dotknięciu (przy szukaniu od razu otwarta).
  const pojWiersz = (k, open) => h("details", { class: "pp-poj", open: open ? true : null },
    h("summary", {}, h("b", { lang: "en", text: k.term }), h("span", { class: "pp-poj-pl", lang: "pl", translate: "no", text: k.pl || "" }), ico("chev", "pp-chev")),
    h("div", { class: "pp-poj-def" }, ...P().inline(k.definition || "")));
  function pojeciaLista(c, q) {
    const nq = znorm(q || "");
    return (c?.concepts || []).filter((k) => !nq || znorm(k.term + " " + (k.pl || "") + " " + (k.definition || "")).includes(nq)).map((k) => pojWiersz(k, !!nq));
  }
  function sciagaLekcji(m, c) {
    const S = A().S, prz = P(), pre = (c.lesson?.prereq || []).map((x) => x.link).filter((id, i, a) => id && a.indexOf(id) === i).map((id) => prz.materialById(id)).filter(Boolean);
    pre.forEach((x) => { if (S.content[x.id] === undefined) prz.getContent(x.id).catch(() => {}); });
    A().modal((close) => {
      const lista = h("div", { class: "pp-dl" }, pojeciaLista(c));
      const wzory = (c.lesson?.formulas || []).length ? h("ul", { class: "pp-wzory" }, c.lesson.formulas.map((f) => h("li", {}, ...prz.inline(f)))) : null;
      const szukaj = h("input", { type: "search", class: "input pp-szukaj", placeholder: "Szukaj w tej lekcji", "aria-label": "Szukaj pojęcia w tej lekcji",
        oninput: (e) => { lista.replaceChildren(...pojeciaLista(c, e.target.value)); prz.typeset(lista); } });
      return [
        h("h2", { text: "Ściąga · " + krotko(m) }),
        pre.length ? h("section", { class: "pp-ctx" }, h("h3", { text: "Przyda się z wcześniejszych lekcji" }),
          h("ul", {}, pre.map((x) => { const k = (S.content[x.id]?.concepts || [])[0]; return h("li", {},
            h("button", { type: "button", class: "pp-ctxbtn", onclick: () => { close(); A().go({ view: "material", id: x.id }); } }, h("b", { text: krotko(x) }), h("span", { class: "muted", text: ` · lekcja ${prz.lessonNo(x)}` })),
            k ? h("p", { class: "pp-ctxdef" }, h("span", { lang: "en", text: k.term + ": " }), ...prz.inline(k.definition || "")) : null); }))) : null,
        h("label", { class: "searchbox pp-sbox" }, ico("search"), szukaj),
        h("h3", { text: "Pojęcia z tej lekcji" }), lista,
        wzory ? h("h3", { text: "Wzory" }) : null, wzory,
      ];
    }, "tsheet pp-sheet pp-sciaga");
  }

  // ---------- pas na górze przedmiotu i lekcji (22.12.2026, etap 3): powrót, nazwa, jedno zdanie, jeden zielony przycisk ----------
  // znak: obrazek przedmiotu obok nazwy (tylko ekran przedmiotu).
  const pas = (sid, dokad, powrot, tytul, pod, btn, znak) => h("section", { class: "ps-pas" + (znak ? " prz-pas" : ""), style: `--pc:${P().subjPc(sid)}` },
    h("button", { type: "button", class: "ps-wstecz", "aria-label": powrot, onclick: () => A().go(dokad) }, ico("chev")),
    znak || null, h("h1", { class: "ps-h1", text: tytul }), h("div", { class: "ps-pod" }, pod), btn);
  const przycisk = (tekst, fn, o = {}) => h("button", { type: "button", class: "btn primary ps-btn", disabled: o.czeka ? true : null, "aria-busy": o.czeka ? "true" : null, onclick: fn }, o.klodka ? ico("lock") : null, h("span", { text: tekst }));
  const wierszL = (o) => h("li", { class: o.kl || null },
    h("button", { type: "button", class: "ps-l", "aria-current": o.kl === "teraz" ? "step" : null, onclick: o.fn },
      h("span", { class: "ps-nr num", "aria-hidden": "true" }, o.ikona ? ico(o.ikona) : o.nr),
      h("span", { class: "ps-wt" }, h("b", { text: o.tytul }), o.pod ? h("small", {}, o.pod) : null, o.stan ? h("span", { class: "vh", text: ", " + o.stan }) : null), o.obraz || null));
  const zamekKonta = () => { const trial = A().canTrial?.(); return { trial, fn: () => (trial ? window.skrot?.startTrial?.() : window.skrot?.buy?.()) }; };

  // Fiszki, quiz i cała lekcja tekstem: ten sam pas co na ekranie lekcji, tylko z nazwą kroku zamiast przycisku.
  const KROKI = { fiszki: ["Fiszki", "Flashcards"], quiz: ["Quiz", "Quiz"], zadania: ["Rozwiązane zadania", "Solved problems"], czytaj: ["Cała lekcja tekstem", "Full lesson text"] };
  const nrLekcji = (m) => { const n = P().lessonsOf(m.subjectId).length; return P().EN ? `Lesson ${P().lessonNo(m)} of ${n}` : `Lekcja ${P().lessonNo(m)} z ${n}`; };
  const pasKroku = (m, krok) => pas(m.subjectId, { view: "material", id: m.id }, "Wróć do lekcji", krotko(m), h("p", {}, h("b", { text: (KROKI[krok] || KROKI.czytaj)[P().EN ? 1 : 0] }), h("span", { text: " · " + nrLekcji(m) })));
  // Zamknięta lekcja: co w niej jest i jeden zielony przycisk (o.spis dochodzi z bazy).
  const zamknieta = (m, o) => h("div", { class: "ps" },
    pas(m.subjectId, doLekcji(m.subjectId), "Wróć do przedmiotu", krotko(m), h("p", {}, h("span", { text: nrLekcji(m) }), m.minutes ? [", ", h("span", { text: `${m.minutes} min` })] : null), przycisk(o.tekst, o.fn)),
    h("div", { class: "ps-tresc uxw-paywall" },
      h("div", {}, h("p", { class: "uxw-spis-h", id: "uxw-spis-h", text: "W tej lekcji:" }), o.spis),
      h("p", { class: "ps-pusto" }, [[m.quizCount, "pytanie", "pytania", "pytań"], [m.flashcardCount, "fiszka", "fiszki", "fiszek"], [m.conceptCount, "pojęcie", "pojęcia", "pojęć"]].filter(([k]) => k).map(([k, a, b, c]) => `${k} ${P().plural(k, a, b, c)}`).join(" · ")),
      o.login ? h("button", { type: "button", class: "btn", onclick: o.login }, "Mam już dostęp, zaloguj się") : null));

  // ---------- ekran lekcji (29.12.2026): jeden przycisk, trzy kroki, reszta zwinięta w „Dodatkach” ----------
  // Wybór lekcji z listy: od razu karty, bez ekranu po drodze (ten czeka pod spodem, po zamknięciu kart). Zrobiona lekcja zostaje na swoim ekranie.
  let START = null;
  function wejdz(l) { START = P().locked(l) ? null : l.id; A().go({ view: "material", id: l.id }); }
  function lekcja(m, c, back) {
    kartyWant(m.id);
    if (START && START !== m.id) START = null;
    if (m.karty && KC()[m.id] === "loading") return [back, h("p", { class: "muted", text: "Ładuję lekcję…" })];
    const prz = P(), deck = talia(m, c), st = stan(m, deck) || { done: {}, bite: 0, idx: 0 };
    const zrob = ([b]) => !!st.done?.[b.id], doneN = deck.bites.filter((b) => st.done?.[b.id]).length, req = deck.bites.filter((b) => !b.optional);
    const cur = deck.bites.findIndex((b) => !st.done?.[b.id] && !b.optional), wszystko = req.every((b) => st.done?.[b.id]);
    const all = wszystko || (!doneN && prz.lessonDone(m)); // zrobiona dawniej (bez postępu kart) też jest zrobiona
    const pre = (c.lesson?.prereq || []).map((x) => x.link).filter((id, i, a) => id && a.indexOf(id) === i).map((id) => prz.materialById(id)).filter(Boolean);
    const n = prz.lessonsOf(m.subjectId).length, min = req.reduce((a, b) => a + (b.min || 0), 0), idz = (route) => () => A().go({ view: "material", id: m.id, ...route });
    const otw = (i) => () => otworz(m, c, i), gra = otw(cur >= 0 ? cur : 0);
    if (START === m.id) {
      START = null;
      if (!all) setTimeout(() => { const r = A().S.route; if (!A().LP.open && r.view === "material" && r.id === m.id) gra(); }, 0);
    }
    const ks = kroki(deck), curK = ks.findIndex((k) => !k.czesci.every(zrob));
    const wiersze = ks.map((k, i) => { const ok = all || k.czesci.every(zrob), ile = k.czesci.reduce((a, [b]) => a + (b.min || 0), 0);
      return wierszL({ kl: ok ? "ok" : i === curK ? "teraz" : "", nr: String(i + 1), ikona: ok ? "check" : null, obraz: obraz(k.k), tytul: k.t, pod: [h("span", { text: k.co }), ile ? [", ", h("span", { text: `${ile} min` })] : null], stan: ok ? "zrobione" : null,
        fn: otw((k.czesci.find((x) => !zrob(x)) || k.czesci[0])[1]) }); });
    const opcj = deck.bites.map((b, i) => [b, i]).filter(([b]) => b.optional), nast = all ? prz.nextLesson(m.subjectId)?.m : null, dalej = nast && nast.id !== m.id ? nast : null;
    const w = (tytul, fn) => h("button", { type: "button", class: "ps-w", onclick: fn }, h("span", { class: "ps-wt" }, h("b", { text: tytul })), ico("chev", "ps-dalej"));
    return [h("div", { class: "ps" },
      pas(m.subjectId, doLekcji(m.subjectId), "Wróć do przedmiotu", krotko(m),
        [h("p", {}, h("span", { text: nrLekcji(m) }), all ? [", ", h("span", { text: "zrobiona" })] : min ? [", ", h("span", { text: `${min} min` })] : null),
          // Staś mówi, co teraz: ta sama scenka co na Dziś. W trakcie lekcji droga do celu, po lekcji biurko.
          prz.scena?.(all ? "biurko" : "droga", all ? "ok" : ks[curK]?.mina || "hi", all ? (dalej ? "Brawo! Możesz iść dalej." : "Brawo! To już wszystko.") : ks[curK]?.powie || null)],
        dalej ? przycisk("Następna lekcja", () => wejdz(dalej)) : przycisk(all ? "Powtórz lekcję" : doneN ? "Wróć do lekcji" : "Zacznij lekcję", gra)),
      h("div", { class: "ps-tresc" },
        h("ol", { class: "ps-lek ps-kroki", "aria-label": "Kroki lekcji" }, wiersze),
        deck.cw && !all ? h("button", { type: "button", class: "ps-teoria", onclick: () => prz.playerOpen(zrodlo(m, c, true)) }, obraz("sec"),
          h("span", { class: "kz-op" }, h("span", { class: "kz-kiedy", text: "Nie znasz tematu?" }), h("b", { text: "Najpierw teoria" }), h("small", {}, h("span", { text: "Same wyjaśnienia i przykłady" }), ", ", h("span", { text: `${taliaTeorii(m, c).bites.reduce((a, b) => a + b.min, 0)} min` }))), h("span", { class: "kz-ikona", "aria-hidden": "true" }, prz.icon("dalej"))) : null,
        // Zrobiona lekcja: przyszło się tu powtarzać, więc sposoby powtórki są od razu widoczne.
        h("details", { class: "ps-dz ps-dod", open: all ? true : null }, h("summary", {}, h("b", { text: all ? "Powtórz po swojemu" : "Dodatki" }), all ? null : h("span", { class: "ps-ile", text: "ściąga, fiszki, quiz" }), ico("chev", "ps-chev")),
          h("nav", { class: "ps-lista", "aria-label": "Inne sposoby nauki tej lekcji" },
            all && dalej ? w("Cała lekcja jeszcze raz", otw(0)) : null,
            all && deck.cw ? w("Teoria z tej lekcji", () => prz.playerOpen(zrodlo(m, c, true))) : null,
            w("Ściąga z tej lekcji", () => sciagaLekcji(m, c)), w("Fiszki", idz({ tab: "fiszki" })), w("Quiz", idz({ tab: "quiz" })),
            opcj.length ? w("Trudniejsze zadania", otw((opcj.find((x) => !zrob(x)) || opcj[0])[1])) : null,
            w("Cała lekcja tekstem", () => { A().S.route = { ...A().S.route, lpText: true }; A().render(); }),
            m.teoria ? w("Mapa teorii do druku", () => A().go({ view: "teoria", id: m.id, th: 1 })) : null),
          pre.length ? h("section", { class: "ps-pre" }, h("h2", { text: "Przyda się z wcześniejszych lekcji" }),
            h("div", { class: "ps-linki" }, pre.map((x) => h("button", { type: "button", class: "link", onclick: () => A().go({ view: "material", id: x.id }) }, krotko(x))))) : null)))];
  }

  // ---------- ekran przedmiotu ----------
  const OPEN = {}; // rozwinięte działy (w pamięci strony; render() nie zwija tego, co ktoś otworzył)
  const TABS = [["kurs", "Nauka"], ["sciaga", "Ściąga"], ["zal", "Zaliczenie"]], STARE_TABS = { cwicz: "zal", zaliczenie: "zal" }; // Ćwicz jest w Zaliczeniu
  const TAB_ICO = { kurs: "book", sciaga: "kartka", zal: "cel" };
  // Przedmiot z kursem „od zera” (2.01.2027, decyzja Bartka): najpierw dwa duże przyciski, lista ćwiczeń ma osobny ekran (#/subject/<id>/cwiczenia).
  const CW = "cwiczenia", maWybor = (sid) => !!window.ZD_KURS?.dzis?.(sid);
  const doLekcji = (sid) => ({ view: "subject", id: sid, ...(maWybor(sid) ? { tab: CW } : {}) }); // powrót z lekcji: lista, z której się przyszło
  function przedmiot(s, opts) {
    const prz = P(), S = A().S, units = dzialy(s.id), next = prz.nextLesson(s.id)?.m || null;
    const sp = { units, n: units.reduce((a, u) => a + u.rows.length, 0), doneN: units.reduce((a, u) => a + u.rows.filter((r) => prz.lessonDone(r.l)).length, 0) };
    const chce = STARE_TABS[S.route.tab] || S.route.tab, tab = TABS.some(([k]) => k === chce) ? chce : "kurs";
    const wyb = tab === "kurs" && maWybor(s.id), cw = wyb && chce === CW && sp.n > 0;
    const setTab = (k) => { if (cw) A().go({ view: "subject", id: s.id, tab: k }); else { S.route = { ...S.route, tab: k }; A().render(); } document.getElementById("ps-t-" + k)?.focus({ preventScroll: true }); };
    const strzalki = (e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); setTab(TABS[(TABS.findIndex(([k]) => k === tab) + d + TABS.length) % TABS.length][0]); } };
    const tabs = h("div", { class: "ps-tabs prz-tabs", role: "tablist", "aria-label": "Części przedmiotu", onkeydown: strzalki },
      TABS.map(([k, l]) => h("button", { type: "button", id: "ps-t-" + k, role: "tab", "aria-selected": String(k === tab), "aria-controls": "ps-panel", tabindex: k === tab ? null : "-1", onclick: () => setTab(k) }, ico(TAB_ICO[k]), h("span", { text: l }))));
    return [h("div", { class: "ps prz-przed" },
      pas(s.id, cw ? { view: "subject", id: s.id } : { view: "materials" }, cw ? "Wróć do wyboru" : "Wróć do przedmiotów", prz.EN ? s.en || s.pl : s.pl,
        [h("p", { text: prz.dtPelny(s.id) }), prz.needGroup() ? h("button", { type: "button", class: "link", onclick: prz.openGroupPicker }, "Wybierz grupę") : null, wyb && !cw ? null : prz.pasek?.(sp.doneN, sp.n)],
        (wyb && !cw) || tab === "zal" || (tab === "sciaga" && window.ZD_SCIAGA?.jest(s.id)) ? null : glowny(s, sp, next), prz.znak?.(s.id)), // w Zaliczeniu jedyny zielony przycisk to próbny test, w Ściądze A4 „Drukuj”
      h("div", { class: "ps-tresc" }, tabs,
        h("div", { id: "ps-panel", role: "tabpanel", "aria-labelledby": "ps-t-" + tab }, tab === "sciaga" ? sciaga(s, sp) : tab === "zal" ? opts.zal(opts) : wyb && !cw ? wybor(s, sp) : cw ? trasa(s, sp, next) : kurs(s, sp, next))))];
  }
  // Te same dwa przyciski co na Dziś. Zielony jest „od zera”, dopóki są w nim lekcje do zrobienia.
  function wybor(s, sp) {
    const prz = P(), k = window.ZD_KURS.dzis(s.id), { n, doneN: d } = sp;
    return [h("div", { class: "dt-wybory prz-wybory", role: "group", "aria-label": "Jak chcesz się uczyć?" },
      prz.wybor({ kl: "dt-zero", glowny: !k.koniec || !n, scena: "droga", mina: "oops", kiedy: prz.kiedy(false), t: "Lekcje od zera", opis: "Teoria od podstaw, na obrazkach.", ile: k.ile, znak: k.wolna, pod: h("span", { text: k.pod }), fn: k.otworz }),
      n ? prz.wybor({ kl: "dt-start", glowny: k.koniec, scena: "biurko", mina: "ok", kiedy: prz.kiedy(true), t: "Ćwiczenia z przedmiotu", opis: "Dużo zadań, minimum teorii.", ile: d / n,
        pod: h("span", { text: d >= n ? "Wszystkie lekcje zrobione" : d ? (prz.EN ? `${d} of ${n} done` : `Zrobione ${d} z ${n}`) : ileLekcji(n) }), fn: () => A().go({ view: "subject", id: s.id, tab: CW }) }) : null),
      n ? null : materialy(s)];
  }
  function glowny(s, sp, next) {
    if (!sp.n) return null;
    if (sp.doneN >= sp.n) return przycisk("Próbny test", () => P().probnyTest(s.id, P().nextExam?.(s.id)?.part));
    if (!next) { const z = zamekKonta(); return przycisk(z.trial ? "Zacznij 3 dni za darmo" : "Odblokuj wszystkie lekcje", z.fn, { klodka: !z.trial }); }
    const prz = P(), c = A().S.content[next.id], nr = prz.lessonNo(next);
    kartyWant(next.id);
    if (c === undefined) prz.getContent(next.id).then(() => A().render()).catch(() => {});
    const zaczeta = c?.lesson && wczytane(next.id) && postep(next, c).zaczeta;
    return przycisk(prz.dtBusy() ? "Ładuję…" : zaczeta ? `Wróć do lekcji ${nr}` : `Zacznij lekcję ${nr}`, () => prz.dtStart(next), { czeka: !!prz.dtBusy() });
  }
  const ileLekcji = (n) => `${n} ${P().plural(n, "lekcja", "lekcje", "lekcji")}`;
  function kurs(s, sp, next) {
    const prz = P(), curU = next ? sp.units.findIndex((u) => u.rows.some((r) => r.l.id === next.id)) : -1;
    if (!sp.n) return [h("p", { class: "ps-pusto", text: "Lekcje z tego przedmiotu są w przygotowaniu." }), materialy(s)];
    const otwarte = OPEN[s.id] ||= new Set([curU >= 0 ? curU : Math.max(0, sp.units.findIndex((u) => u.rows.some((r) => !prz.lessonDone(r.l))))]);
    return h("div", { class: "ps-kurs" },
      sp.units.map((u, di) => {
      const n = u.rows.length, done = u.rows.filter((r) => prz.lessonDone(r.l)).length;
      return h("details", { class: "ps-dz", open: otwarte.has(di) ? true : null, ontoggle: (e) => { if (e.currentTarget.open) otwarte.add(di); else otwarte.delete(di); } },
        h("summary", {}, h("b", { text: dzial(u) }), h("span", { class: "ps-ile num", text: done === n ? "zrobione" : done ? (prz.EN ? `${done} of ${n}` : `${done} z ${n}`) : ileLekcji(n) }), ico("chev", "ps-chev")),
        h("ol", { class: "ps-lek", "aria-label": dzial(u) }, u.rows.map((r) => wezel(r, next))));
    }), materialy(s));
  }
  // Materiały spoza kursu (prezentacje prowadzących, przegląd z sylabusa): zwinięte pod działami.
  function materialy(s) {
    const prz = P(), all = prz.filesOf?.(s.id) || [], mapy = all.filter((m) => prz.isMap?.(m)), pliki = all.filter((m) => !prz.isMap?.(m));
    const sek = (tytul, lista) => lista.length ? h("details", { class: "ps-dz ps-mat" }, h("summary", {}, h("b", { text: tytul }), h("span", { class: "ps-ile num", text: String(lista.length) }), ico("chev", "ps-chev")), prz.materialList(lista)) : null;
    return [sek("Materiały z prezentacji", pliki), sek("Przegląd przedmiotu", mapy)];
  }
  // ---------- lista ćwiczeń (2.01.2027, prośba Bartka): droga jak w kursach „od zera” – znaki z numerami, auto przy bieżącej lekcji, pobocze i meta ----------
  const AUTO = '<svg viewBox="0 0 120 76"><ellipse cx="60" cy="68" rx="58" ry="4.500" fill="#10231a" opacity=".22"/><path d="M5 47c0-11 6-15 17-17l13-18c3-5 7-7 13-7h27c6 0 10 2 14 7l13 17c10 1.500 14 6 14 15v7c0 3-2 5-5 5H10c-3 0-5-2-5-5z" fill="#F9C52F"/><path d="M5 45h111v6c0 3-2 5-5 5H10c-3 0-5-2-5-5z" fill="#E5A414"/><path d="M41 14.500c1.500-2.500 3.500-3.500 7-3.500h12v18H31z" fill="#DDF1FA"/><path d="M65 11h9c4 0 6 1 8 4l10.500 14H65z" fill="#DDF1FA"/><g><circle cx="74" cy="20.500" r="5.600" fill="#F3C7A2"/><path d="M68 19.500c0-4.500 3-6.500 6.200-6.500 3.600 0 6 2.200 5.800 5-3 .6-5-.6-6-1.500-1 1.800-3 3-6 3z" fill="#6B3F25"/><path d="M66 29c0-2.500 3.500-4 8-4s7.500 1.500 8 4z" fill="#1A7F45"/></g><path d="M74 11l-9 18M55 11L43 29" stroke="#fff" stroke-width="2.500" opacity=".55"/><rect x="68" y="35" width="9" height="2.800" rx="1.400" fill="#B97F08"/><path d="M62.500 30v24" stroke="#E5A414" stroke-width="1.600"/><path d="M109 33.500c4 .8 6 3 6.500 7h-6c-2 0-3-1.500-3-3.500 0-1.800 1-3 2.500-3.500z" fill="#FFF6D0"/><rect x="5" y="37" width="6" height="7" rx="2" fill="#D9482F"/><g transform="translate(31 55.500)"><circle r="12.500" fill="#22302A"/><g class="kr"><circle r="7.200" fill="#E8EDEA"/><path d="M0-6V6M-6 0H6" stroke="#8FA097" stroke-width="2.200" stroke-linecap="round"/><circle r="2" fill="#22302A"/></g></g><g transform="translate(91 55.500)"><circle r="12.500" fill="#22302A"/><g class="kr"><circle r="7.200" fill="#E8EDEA"/><path d="M0-6V6M-6 0H6" stroke="#8FA097" stroke-width="2.200" stroke-linecap="round"/><circle r="2" fill="#22302A"/></g></g></svg>';
  const DRZEWO = (a, b) => `<rect x="29.500" y="44" width="5" height="16" rx="2" fill="#8A6239"/><circle cx="32" cy="30" r="17" fill="${a}"/><circle cx="22" cy="38" r="11" fill="${a}"/><circle cx="42" cy="38" r="11" fill="${b}"/>`;
  const POBOCZE = [DRZEWO("#63AC5C", "#4F9A56"),
    '<path d="M10 60c-5-10 6-17 13-12 4-9 17-9 20 0 9-4 16 5 11 12z" fill="#4F9A56"/><g fill="#FFD45E"><circle cx="21" cy="53" r="2.500"/><circle cx="33" cy="48" r="2.500"/><circle cx="45" cy="54" r="2.500"/></g>',
    '<path d="M14 32h36v28H14z" fill="#FFF4DA"/><path d="M8 34L32 13l24 21z" fill="#D9482F"/><rect x="27" y="44" width="10" height="16" rx="2" fill="#8A6239"/><rect x="18" y="38" width="7" height="7" rx="1.500" fill="#8CC2F5"/><rect x="39" y="38" width="7" height="7" rx="1.500" fill="#8CC2F5"/>',
    '<rect x="29.500" y="44" width="5" height="16" rx="2" fill="#8A6239"/><path d="M32 8c9 10 15 21 15 28 0 8-7 12-15 12s-15-4-15-12c0-7 6-18 15-28z" fill="#4F9A56"/><path d="M32 8c9 10 15 21 15 28 0 8-7 12-15 12 7-9 8-26 0-40z" fill="#3E8547"/>',
    '<path d="M28 30h8l4 30H24z" fill="#F7F3E8" stroke="#C9BFA6" stroke-width="1.500"/><g fill="#F08A24"><path d="M30.500 24L10 14l5-7zM33.500 24L54 14l-5-7zM30.500 29L10 40l5 7zM33.500 29L54 40l-5 7z"/></g><circle cx="32" cy="26.500" r="4.500" fill="#26382E"/>'];
  const META = '<svg viewBox="0 0 64 64"><path d="M14 8v52" stroke="#8A6239" stroke-width="5" stroke-linecap="round"/><rect x="16" y="9" width="40" height="28" fill="#fff"/><path d="M16 9h10v9.300H16zM36 9h10v9.300H36zM26 18.300h10v9.400H26zM46 18.300h10v9.400H46zM16 27.700h10V37H16zM36 27.700h10V37H36z" fill="#26382E"/><rect x="16" y="9" width="40" height="28" fill="none" stroke="#26382E" stroke-width="2"/></svg>';
  const rys = (kl, svg) => { const e = h("span", { class: kl, "aria-hidden": "true" }); e.innerHTML = svg; return e; };
  function trasa(s, sp, next) {
    const prz = P(), all = sp.doneN >= sp.n; let i = 0;
    const wiersz = (r) => {
      const l = r.l, ok = prz.lessonDone(l), lock = !ok && prz.locked(l), teraz = next && next.id === l.id, slabo = ok && prz.topicScore?.(l)?.state === "weak";
      return h("li", { class: ok ? "ok" : teraz ? "teraz" : lock ? "zamk" : null }, h("button", { type: "button", class: "cwt-l", "aria-current": teraz ? "step" : null, onclick: () => wejdz(l) },
        teraz ? rys("cwt-znak", AUTO) : h("span", { class: "cwt-znak num", "aria-hidden": "true" }, ok ? ico("check") : lock ? ico("lock") : String(prz.lessonNo(l))),
        h("span", { class: "cwt-op" }, h("b", { text: krotko(l) }), slabo || ok || teraz || r.state === "doing" ? h("small", { text: slabo ? "Warto powtórzyć" : ok ? "Zrobione" : teraz ? "Teraz" : "Zaczęta" }) : null, lock ? h("span", { class: "vh", text: ", w pełnym dostępie" }) : null),
        rys("cwt-pob", `<svg viewBox="0 0 64 64">${POBOCZE[i++ % POBOCZE.length]}</svg>`)));
    };
    return h("div", { class: "ps-kurs cwt" },
      h("section", { class: "ps-juz" }, prz.scena?.("droga", "ok", all ? "Meta! Wszystkie lekcje zrobione." : sp.doneN ? "Dobrze Ci idzie, jedziemy dalej!" : "Wsiadaj, ruszamy z ćwiczeniami!"),
        h("div", {}, h("h2", { text: "Ćwiczenia z przedmiotu" }), h("p", { text: "Dużo zadań, minimum teorii." }))),
      sp.units.map((u, di) => { const n = u.rows.length, d = u.rows.filter((r) => prz.lessonDone(r.l)).length, ost = di === sp.units.length - 1;
        return h("section", { class: "cwt-dz" }, h("h3", {}, h("span", { text: dzial(u) }), h("small", { class: "num", text: d === n ? "zrobione" : d ? (prz.EN ? `${d} of ${n}` : `${d} z ${n}`) : ileLekcji(n) })),
          h("ol", { class: "cwt-trasa", "aria-label": dzial(u) }, u.rows.map(wiersz),
            ost ? h("li", { class: "meta" }, h("button", { type: "button", class: "cwt-l", onclick: () => A().go({ view: "subject", id: s.id, tab: "zal" }) }, rys("cwt-znak", META),
              h("span", { class: "cwt-op" }, h("b", { text: "Próbny test" }), h("small", { text: "Na koniec sprawdź, ile umiesz." })))) : null)); }),
      materialy(s));
  }
  // Wiersz lekcji od razu otwiera karty (zrobiona i zamknięta lekcja: jej ekran).
  function wezel(r, next) {
    const prz = P(), l = r.l, ok = prz.lessonDone(l), lock = prz.locked(l), teraz = next && next.id === l.id, slabo = ok && prz.topicScore?.(l)?.state === "weak";
    return wierszL({ kl: ok ? "ok" : teraz ? "teraz" : lock ? "zamk" : "", nr: String(prz.lessonNo(l)), ikona: ok ? "check" : lock ? "lock" : null, tytul: krotko(l),
      pod: slabo ? "Warto powtórzyć" : !ok && r.state === "doing" ? "Zaczęta" : teraz ? "Teraz" : null, stan: ok ? "zrobione" : lock ? "w pełnym dostępie" : null, fn: () => wejdz(l) });
  }

  // ---------- Ściąga przedmiotu: wszystkie pojęcia i wzory, działami, szukanie PL/EN ----------
  const SC = { q: "" };
  // Przedmiot ze ściągą A4 (sciaga-a4.js): najpierw kartki z „Drukuj” i „Pobierz”, a szukanie po wszystkich pojęciach zwinięte pod nimi.
  function sciaga(s, sp) {
    const Z = window.ZD_SCIAGA, a4 = A().PAID?.() ? Z?.stan(s.id) : null;
    if (a4 === "loading") return h("p", { class: "ps-pusto", text: "Ładuję ściągę…" });
    if (!a4) return sciagaPrzedmiotu(s, sp);
    const lista = h("div", {}), wypelnij = () => { if (!lista.childElementCount) lista.append(sciagaPrzedmiotu(s, sp, true)); }, otw = SC.lista === s.id;
    if (otw) wypelnij();
    return [Z.widok(s), h("details", { class: "ps-dz sa4-lista", open: otw ? true : null, ontoggle: (e) => { if (e.target !== e.currentTarget) return; SC.lista = e.currentTarget.open ? s.id : null; if (e.currentTarget.open) wypelnij(); } },
      h("summary", {}, h("b", { text: "Szukaj wśród wszystkich pojęć" }), ico("chev", "ps-chev")), lista)];
  }
  function sciagaPrzedmiotu(s, sp, bezDruku) {
    const prz = P(), S = A().S;
    // Zielony przycisk jest już w pasie u góry, tu wystarczy zdanie.
    if (!A().PAID?.()) return h("p", { class: "ps-pusto", text: "Ściąga ze wszystkimi pojęciami i wzorami przedmiotu jest w pełnym dostępie." });
    const brak = sp.units.flatMap((u) => u.rows.map((r) => r.l)).filter((l) => S.content[l.id] === undefined);
    if (brak.length) Promise.all(brak.map((l) => prz.getContent(l.id).catch(() => null))).then(() => { if (S.route.view === "subject" && S.route.tab === "sciaga") A().render(); });
    const wynik = h("div", { class: "pp-sc-wynik" });
    const next = prz.nextLesson(s.id)?.m, curU = next ? sp.units.findIndex((u) => u.rows.some((r) => r.l.id === next.id)) : 0;
    const rysuj = () => {
      const nq = znorm(SC.q.trim()), byly = new Set();
      const sekcje = sp.units.map((u, di) => {
        let n = 0;
        const lekcje = u.rows.map((r) => r.l).map((l) => {
          const c = S.content[l.id]; if (!c) return null;
          const poj = (c.concepts || []).filter((k) => { const kl = znorm(k.term); if (byly.has(kl)) return false; byly.add(kl); return !nq || znorm(k.term + " " + (k.pl || "") + " " + (k.definition || "")).includes(nq); });
          const wz = nq ? [] : (c.lesson?.formulas || []).slice(0, 3);
          if (!poj.length && !wz.length) return null;
          n += poj.length;
          return h("section", { class: "pp-sc-l" },
            h("div", { class: "pp-sc-lh" }, h("h4", { text: krotko(l) })),
            poj.length ? h("div", { class: "pp-dl" }, poj.map((k) => pojWiersz(k, !!nq))) : null,
            wz.length ? h("div", { class: "pp-wz" }, h("b", { text: "Wzory" }), h("ul", { class: "pp-wzory" }, wz.map((f) => h("li", {}, ...prz.inline(f))))) : null);
        }).filter(Boolean);
        // render() strony przywraca otwarte <details> według kolejności, więc bez szukania działy są zawsze wszystkie (stałe miejsca).
        const laduje = u.rows.some((r) => S.content[r.l.id] === undefined);
        if (!lekcje.length && (nq || !laduje)) return null;
        if (!lekcje.length) lekcje.push(h("p", { class: "muted", text: "Ładuję…" }));
        const otw = nq ? true : SC.open?.[s.id]?.has(di) ?? di === curU;
        return h("details", { class: "ps-dz pp-sc-u", open: otw ? true : null, ontoggle: (e) => { if (nq) return; const o = (SC.open ||= {})[s.id] ||= new Set([curU]); if (e.currentTarget.open) o.add(di); else o.delete(di); } },
          h("summary", {}, h("b", { text: dzial(u) }), h("span", { class: "ps-ile num", text: `${n} ${prz.plural(n, "pojęcie", "pojęcia", "pojęć")}` }), ico("chev", "ps-chev")),
          lekcje);
      }).filter(Boolean);
      wynik.replaceChildren(...(sekcje.length ? sekcje : [h("p", { class: "muted", text: brak.length ? "Ładuję Ściągę…" : "Nic nie pasuje. Spróbuj krótszego słowa albo po angielsku." })]));
      prz.typeset(wynik);
    };
    rysuj();
    const input = h("input", { type: "search", id: "ps-szukaj", class: "input search", placeholder: "Szukaj po polsku albo angielsku", "aria-label": "Szukaj pojęcia albo wzoru w tym przedmiocie", value: SC.q, autocomplete: "off",
      oninput: (e) => { SC.q = e.target.value; rysuj(); } });
    const druk = h("button", { type: "button", class: "link pp-sc-druk", disabled: brak.length ? true : null, onclick: () => drukujSciage(s, wynik) },
      brak.length ? "Ładuję ściągę…" : "Drukuj ściągę");
    return h("div", { class: "pp-sc" }, h("label", { class: "searchbox" }, ico("search"), input), wynik,
      bezDruku ? null : h("div", { class: "ps-linki" }, druk, h("button", { type: "button", class: "link", onclick: () => A().go({ view: "cheat", sid: s.id }) }, "Ściągawka na jedną stronę")));
  }
  // Druk: działy rozwinięte, a na papierze tylko ściąga. Element przenosimy (nie kopiujemy), żeby wzory MathJax zostały złożone;
  // po wydruku wraca na swoje miejsce z tymi samymi działami otwartymi co przedtem.
  function drukujSciage(s, el) {
    const gdzie = [el.parentNode, el.nextSibling], det = [...el.querySelectorAll("details")].map((d) => [d, d.open]);
    det.forEach(([d]) => { d.open = true; });
    const box = h("div", { class: "pp-druk-box" }, h("h1", { text: "Ściąga · " + s.pl }), el,
      h("p", { class: "pp-druk-stopka", text: `zdawalni.pl · ${new Date().toLocaleDateString("pl-PL")}` }));
    document.body.append(box);
    document.documentElement.classList.add("pp-druk");
    addEventListener("afterprint", () => {
      document.documentElement.classList.remove("pp-druk");
      gdzie[0].insertBefore(el, gdzie[1]); box.remove();
      det.forEach(([d, o]) => { d.open = o; });
    }, { once: true });
    window.print();
  }

  // ---------- Panel AI → „Paczka kart teorii” (tylko admin) ----------
  // Plik z zdawalni-tresci/paczki: { format: "zdawalni-paczka-kart", v: 1, rocznik, nazwy?: { <id lekcji>: { pl, en, dzial: { nr, pl, en } } },
  // karty?: { <id lekcji>: dokument „zdawalni-karty-teorii” } }. Karty → materialSimple/<id>~karty, a przy lekcji: karty (czas wgrania),
  // krotko { pl, en } i dzial { nr, pl, en }. Każdy dokument przechodzi waliduj() na treści lekcji z bazy.
  const PK = { data: null, err: "", busy: false, done: "", bad: [] };
  // en nieobowiązkowe (kierunki polskojęzyczne mają tylko nazwy PL)
  const krotkiTekst = (x, max) => x && typeof x === "object" && typeof x.pl === "string" && x.pl.trim() && x.pl.length <= max && (x.en == null || (typeof x.en === "string" && x.en.length <= max));
  async function paczkaWybierz(files) {
    const S = A().S, prz = P(), rok = window.SKROT_ROCZNIK?.id;
    Object.assign(PK, { err: "", done: "", data: null, bad: [] });
    const out = { nazwy: {}, karty: {} };
    for (const f of files) {
      let d;
      try { d = JSON.parse(await f.text()); } catch { PK.err = `${f.name}: to nie jest poprawny plik JSON.`; break; }
      if (d?.format !== "zdawalni-paczka-kart" || d.v !== 1) { PK.err = `${f.name}: to nie jest paczka kart teorii (format „zdawalni-paczka-kart”, v 1).`; break; }
      if (d.rocznik && d.rocznik !== rok) { PK.err = `${f.name}: paczka jest dla rocznika „${d.rocznik}”, a wczytany jest „${rok}”.`; break; }
      for (const [id, n] of Object.entries(d.nazwy || {})) {
        const m = S.materials.find((x) => x.id === id);
        const ok = m && krotkiTekst(n, 40) && (!n.dzial || (Number.isInteger(n.dzial.nr) && n.dzial.nr > 0 && krotkiTekst(n.dzial, 48)));
        if (!ok) PK.bad.push(`${m ? m.title : id}: ${m ? "zła nazwa albo dział" : "nie ma takiej lekcji w tym roczniku"}`); else out.nazwy[id] = { krotko: { pl: n.pl.trim(), en: (n.en || "").trim() }, ...(n.dzial ? { dzial: { nr: n.dzial.nr, pl: n.dzial.pl.trim(), en: (n.dzial.en || "").trim() } } : {}) };
      }
      for (const [id, doc] of Object.entries(d.karty || {})) {
        const m = S.materials.find((x) => x.id === id);
        let e = !m ? ["nie ma takiej lekcji w tym roczniku"] : doc?.mid !== id ? ["mid nie zgadza się z id"] : null;
        if (!e) { const c = S.content[id] !== undefined ? S.content[id] : await prz.getContent(id).catch(() => null); e = waliduj(doc, c); }
        if (e.length) PK.bad.push(`${m ? m.title : id}: ${e.slice(0, 3).join("; ")}`); else out.karty[id] = doc;
      }
    }
    if (!PK.err && (Object.keys(out.nazwy).length || Object.keys(out.karty).length)) PK.data = out;
    else if (!PK.err && !PK.bad.length) PK.err = "Paczka nie ma ani kart, ani nazw.";
    A().render();
  }
  async function paczkaWgraj() {
    const d = PK.data, S = A().S; if (!d || PK.busy) return;
    PK.busy = true; A().render();
    try {
      const ids = Object.keys(d.karty);
      for (let i = 0; i < ids.length; i += 20) await window.skrot.putMany(ids.slice(i, i + 20).map((id) => ({ collection: "materialSimple", id: id + "~karty", data: d.karty[id] })));
      const at = Date.now(), wszystkie = new Set([...ids, ...Object.keys(d.nazwy)]);
      for (const id of wszystkie) {
        const zm = { ...(d.nazwy[id] || {}), ...(d.karty[id] ? { karty: at } : {}) };
        await S.db.doc("materials/" + id).update(zm);
        const m = S.materials.find((x) => x.id === id); if (m) Object.assign(m, zm);
        if (S.karty) delete S.karty[id];
      }
      PK.done = `Wgrano: ${ids.length} ${P().plural(ids.length, "lekcja", "lekcje", "lekcji")} z kartami teorii, ${Object.keys(d.nazwy).length} ${P().plural(Object.keys(d.nazwy).length, "nazwa", "nazwy", "nazw")} i działów.`;
      PK.data = null;
    } catch (e) { PK.err = "Nie udało się zapisać w bazie: " + (e?.message || e); }
    PK.busy = false; A().render();
  }
  function paczkaSekcja() {
    if (!window.skrot?.admin) return null;
    const S = A().S, file = h("input", { type: "file", accept: ".json,application/json", multiple: true, hidden: true, onchange: (e) => { const f = [...e.target.files]; e.target.value = ""; if (f.length) paczkaWybierz(f); } });
    const d = PK.data, ile = (o) => Object.keys(o || {}).length;
    const wg = new Map();
    for (const id of new Set([...Object.keys(d?.karty || {}), ...Object.keys(d?.nazwy || {})])) { const sid = S.materials.find((x) => x.id === id)?.subjectId; const r = wg.get(sid) || { k: 0, n: 0 }; if (d.karty[id]) r.k++; if (d.nazwy[id]) r.n++; wg.set(sid, r); }
    return h("section", { class: "panel" }, h("h2", { text: "Paczka kart teorii" }),
      h("p", { class: "muted", style: "font-size:var(--fs-s);max-width:64ch", text: "Karty teorii na początek lekcji oraz krótkie nazwy lekcji i działy dla nowego wyglądu przedmiotu. Zapisują się przy lekcjach rocznika, który jest teraz wczytany; karty lekcji, która już je ma, zostają podmienione." }),
      h("div", { class: "row" }, h("button", { type: "button", class: "btn", disabled: PK.busy ? true : null, onclick: () => file.click() }, "Wybierz paczki kart (JSON, można kilka)"), file),
      PK.err ? h("p", { class: "notice err", role: "alert", text: PK.err }) : null,
      PK.done ? h("p", { class: "notice", role: "status", text: PK.done }) : null,
      PK.bad.length ? h("div", { class: "notice err", role: "alert" }, h("p", { style: "margin:0 0 6px", text: `Pominięte (${PK.bad.length}):` }), h("ul", { style: "margin:0;padding-left:18px" }, PK.bad.slice(0, 12).map((t) => h("li", { text: t })))) : null,
      d ? h("div", { class: "stack" },
        h("ul", { style: "margin:0;padding-left:18px" }, [...wg].map(([sid, r]) => h("li", { text: `${A().subjectById?.(sid)?.pl || sid}: karty ${r.k}, nazwy ${r.n}` }))),
        h("button", { type: "button", class: "btn primary", disabled: PK.busy ? true : null, onclick: paczkaWgraj }, PK.busy ? "Wgrywam…" : `Wgraj (${ile(d.karty)} kart, ${ile(d.nazwy)} nazw)`)) : null);
  }

  // ---------- rejestracja karty „tk” w odtwarzaczu ----------
  function rejestruj() { const R = P().LPR; if (R && !R.tk) R.tk = tk; return !!R; }
  if (!rejestruj() && typeof addEventListener === "function") addEventListener("DOMContentLoaded", rejestruj);
  window.ZD_PROSTO = { on, przedmiot, lekcja, glowa: pasKroku, zamknieta, otworz, talia, taliaPam, postep, gotowe, wczytane, krotko, wzor, waliduj, schemat, TRYBY: [...TRYBY], RYTM, rejestruj, paczkaSekcja };
  try { const Z = window.ZD_APP; if (Z?.render && (Z.S?.route?.view === "home" || on(Z.S?.route?.sid || Z.S?.route?.id))) Z.render(); } catch {}
})();
