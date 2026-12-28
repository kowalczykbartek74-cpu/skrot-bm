/* Ściąga A4 (29.12.2026, wzór zatwierdzony przez Bartka): cały przedmiot na dwóch kartkach, „Drukuj” i „Pobierz”.
   Treść jest płatna, więc mieszka tylko w bazie (nigdy w tym repo): materialSimple/sciaga~<przedmiot> = { format: "zdawalni-sciaga",
   v: 1, kartek, html, pdf: liczba części } i materialSimple/sciaga~<przedmiot>~pdf<n> = { b64 }. Regułą bazy jest pełny dostęp.
   Bez dokumentu przedmiot ma dotychczasową Ściągę (przedmiot-prosto.js). Wgrywanie: Panel AI → „Ściągi A4”. */
(() => {
  "use strict";
  const A = () => window.ZD_APP || {};
  const h = (...a) => A().h(...a);
  const VER = "20261229-2", STYLE = ["fonts/katex/katex.css?v=" + VER, "sciaga-a4.css?v=" + VER];
  const DOK = {}; // id przedmiotu → "loading" | dokument | null
  const ID = (sid) => "sciaga~" + sid;

  function chce(sid) {
    const db = A().S?.db; if (sid in DOK || !db || !A().PAID?.()) return;
    DOK[sid] = "loading";
    db.doc("materialSimple/" + ID(sid)).get().then((s) => { const d = s.exists ? s.data() : null; DOK[sid] = d?.format === "zdawalni-sciaga" && d.html ? d : null; })
      .catch(() => { delete DOK[sid]; return "blad"; })
      .then((e) => { if (e !== "blad" && ["subject", "cheat"].includes(A().S.route.view)) A().render(); });
  }
  const stan = (sid) => { chce(sid); return DOK[sid]; };
  const jest = (sid) => { const d = stan(sid); return !!d && typeof d === "object"; };

  // Dokument pisze tylko administrator; mimo to usuwamy wszystko, co mogłoby się uruchomić.
  function czysty(html) {
    const d = new DOMParser().parseFromString(html, "text/html");
    d.querySelectorAll("script, style, link, meta, base, iframe, object, embed, form, input, button, a, img, foreignObject, animate, set, use").forEach((x) => x.remove());
    d.querySelectorAll("*").forEach((x) => [...x.attributes].forEach((a) => { if (/^on|href$|^src/i.test(a.name)) x.removeAttribute(a.name); }));
    return [...d.body.childNodes];
  }
  const A4 = 794; // 210 mm w pikselach CSS
  const KARTKI = {}; // id przedmiotu → { host, wnetrze, gotowe }; ten sam element przeżywa render() strony
  function kartki(sid) {
    const dok = DOK[sid];
    if (KARTKI[sid]?.dok === dok) return KARTKI[sid];
    // Czcionki działają tylko z arkusza całego dokumentu, reszta stylów z wnętrza.
    if (!document.querySelector("link[data-sciaga]")) document.head.append(h("link", { rel: "stylesheet", href: STYLE[0], "data-sciaga": "1" }));
    const host = h("div", { class: "sa4-kartki", lang: "pl", translate: "no" }), root = host.attachShadow({ mode: "open" });
    const wnetrze = h("div", {}), style = STYLE.map((href) => h("link", { rel: "stylesheet", href }));
    const gotowe = Promise.all(style.map((l) => new Promise((ok) => { l.onload = l.onerror = ok; }))).then(() => document.fonts?.ready);
    wnetrze.append(...czysty(dok.html)); root.append(...style, wnetrze);
    const k = { dok, host, wnetrze, gotowe };
    k.dopasuj = () => {
      const w = host.clientWidth; if (!w || host.closest(".pp-druk-box")) return;
      const waski = w < 640;
      wnetrze.className = waski ? "waski" : "szeroki"; wnetrze.style.zoom = waski ? "" : String(Math.min(1.2, w / A4));
    };
    new ResizeObserver(k.dopasuj).observe(host);
    return (KARTKI[sid] = k);
  }

  async function drukuj(s) {
    const k = kartki(s.id);
    await k.gotowe;
    if (k.miejsce) return;
    // Gdy strona przerysuje się w trakcie druku, widok() wstawi nowy znacznik zamiast kartek, więc nie wyjmie ich z wydruku.
    k.miejsce = document.createComment("sciaga"); k.host.replaceWith(k.miejsce);
    k.wnetrze.className = ""; k.wnetrze.style.zoom = "";
    // Bez marginesów, bo kartka ma swoje; nazwa strony trafia do nazwy pliku przy „Zapisz jako PDF”.
    const strona = h("style", { text: "@page { size: A4; margin: 0 !important } @media print { html.pp-druk, html.pp-druk body { margin: 0 !important; padding: 0 !important; min-height: 0 !important; background: #fff !important } }" });
    const box = h("div", { class: "pp-druk-box" }, k.host), tytul = document.title;
    document.body.append(box, strona); document.documentElement.classList.add("pp-druk");
    document.title = "Ściąga: " + s.pl;
    addEventListener("afterprint", () => {
      document.documentElement.classList.remove("pp-druk"); document.title = tytul; strona.remove();
      const m = k.miejsce; k.miejsce = null; if (m.isConnected) m.replaceWith(k.host);
      box.remove(); k.dopasuj();
    }, { once: true });
    await document.fonts?.ready;
    window.print();
  }

  const PDF = {}; // id przedmiotu → obietnica Blob
  const pdf = (sid) => (PDF[sid] ||= Promise.all(Array.from({ length: DOK[sid].pdf }, (_, i) => A().S.db.doc(`materialSimple/${ID(sid)}~pdf${i + 1}`).get()))
    .then((cz) => { if (cz.some((c) => !c.exists)) throw new Error("brak części pliku"); return new Blob([Uint8Array.from(atob(cz.map((c) => c.data().b64).join("")), (z) => z.charCodeAt(0))], { type: "application/pdf" }); })
    .catch((e) => { delete PDF[sid]; throw e; }));
  async function pobierz(s, btn, info) {
    const napis = btn.lastChild; btn.disabled = true; napis.textContent = "Pobieram…"; info.textContent = "";
    try {
      const url = URL.createObjectURL(await pdf(s.id));
      const a = h("a", { href: url, download: "sciaga-" + s.id + ".pdf" }); document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      info.textContent = "Plik PDF jest w pobranych.";
    } catch { info.textContent = "Nie udało się pobrać. Sprawdź internet i spróbuj jeszcze raz."; }
    btn.disabled = false; napis.textContent = "Pobierz";
  }

  const RYS = { druk: "M7 9V3h10v6M7 18H4v-8h16v8h-3M7 14h10v7H7z", plik: "M12 3v12M7 10l5 5 5-5M4 20h16" };
  const ikona = (k) => { const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    for (const [a, v] of Object.entries({ viewBox: "0 0 24 24", class: "pp-ico", fill: "none", stroke: "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" })) s.setAttribute(a, v);
    p.setAttribute("d", RYS[k]); s.append(p); return s; };
  function widok(s) {
    const d = DOK[s.id], k = kartki(s.id), EN = A().pp?.EN;
    const info = h("p", { class: "sa4-info", role: "status" });
    const guzik = (tekst, ik, kl, fn) => { const b = h("button", { type: "button", class: "btn ps-btn" + kl, onclick: () => fn(b) }, ikona(ik), h("span", { text: tekst })); return b; };
    requestAnimationFrame(k.dopasuj);
    return h("section", { class: "sa4" },
      h("h2", { class: "sa4-h", text: EN ? `Cheat sheet: ${s.en || s.pl}` : `Ściąga: ${s.pl}` }),
      h("p", { class: "sa4-pod", text: d.kartek === 1 ? "Cały przedmiot na 1 kartce A4." : EN ? `The whole subject on ${d.kartek} A4 pages.` : `Cały przedmiot na ${d.kartek} kartkach A4.` }),
      h("div", { class: "sa4-btn" }, guzik("Drukuj", "druk", " primary", () => drukuj(s)), d.pdf ? guzik("Pobierz", "plik", "", (b) => pobierz(s, b, info)) : null),
      info, k.miejsce ? (k.miejsce = document.createComment("sciaga")) : k.host);
  }

  // ---------- Panel AI → „Ściągi A4” (tylko admin) ----------
  // Plik: { format: "zdawalni-paczka-sciag", v: 1, rocznik, sciagi: { <przedmiot>: { kartek, html, pdf (base64) } } }.
  const CZESC = 240000, PK = { data: null, err: "", done: "", busy: false };
  function rozloz(sid, x) {
    const cz = []; for (let i = 0; i < x.pdf.length; i += CZESC) cz.push(x.pdf.slice(i, i + CZESC));
    return [...cz.map((b64, i) => ({ collection: "materialSimple", id: `${ID(sid)}~pdf${i + 1}`, data: { b64 } })),
      { collection: "materialSimple", id: ID(sid), data: { format: "zdawalni-sciaga", v: 1, kartek: x.kartek, html: x.html, pdf: cz.length, at: Date.now() } }];
  }
  function sprawdz(d, rok, znany) {
    if (d?.format !== "zdawalni-paczka-sciag" || d.v !== 1) return "to nie jest plik ze ściągami.";
    if (d.rocznik !== rok) return `plik jest dla rocznika „${d.rocznik}”, a wczytany jest „${rok}”.`;
    const w = Object.entries(d.sciagi || {}); if (!w.length) return "w pliku nie ma ściąg.";
    for (const [sid, x] of w) {
      if (!znany(sid)) return `przedmiotu „${sid}” nie ma w tym roczniku.`;
      if (!Number.isInteger(x?.kartek) || x.kartek < 1 || typeof x.html !== "string" || !x.html.includes('class="a4') || typeof x.pdf !== "string" || !x.pdf.startsWith("JVBER")) return `ściąga „${sid}” jest niepełna.`;
      if (new Blob([JSON.stringify(x.html)]).size > 290000) return `ściąga „${sid}” jest za duża.`;
    }
    return "";
  }
  async function wybierz(files) {
    Object.assign(PK, { data: null, err: "", done: "" }); const out = {};
    for (const f of files) {
      let d; try { d = JSON.parse(await f.text()); } catch { PK.err = `${f.name}: to nie jest poprawny plik JSON.`; break; }
      const e = sprawdz(d, window.SKROT_ROCZNIK?.id, (sid) => A().subjectById?.(sid)); if (e) { PK.err = `${f.name}: ${e}`; break; }
      Object.assign(out, d.sciagi);
    }
    if (!PK.err) PK.data = out;
    A().render();
  }
  async function wgraj() {
    if (!PK.data || PK.busy) return; PK.busy = true; A().render();
    try {
      const ids = Object.keys(PK.data);
      for (const sid of ids) { for (const w of rozloz(sid, PK.data[sid])) await window.skrot.putMany([w]); delete DOK[sid]; delete PDF[sid]; }
      PK.done = "Wgrano: " + ids.map((x) => A().subjectById?.(x)?.pl || x).join(", ") + "."; PK.data = null;
    } catch (e) { PK.err = "Nie udało się zapisać w bazie: " + (e?.message || e); }
    PK.busy = false; A().render();
  }
  function sekcja() {
    if (!window.skrot?.admin) return null;
    const file = h("input", { type: "file", accept: ".json,application/json", multiple: true, hidden: true, onchange: (e) => { const f = [...e.target.files]; e.target.value = ""; if (f.length) wybierz(f); } });
    return h("section", { class: "panel", id: "sciagi-a4" }, h("h2", { text: "Ściągi A4" }),
      h("p", { class: "muted", style: "font-size:var(--fs-s);max-width:64ch", text: "Ściąga pojawia się w przedmiocie, w zakładce Ściąga, z przyciskami Drukuj i Pobierz. Ponowne wgranie podmienia poprzednią." }),
      h("div", { class: "row" }, h("button", { type: "button", class: "btn", disabled: PK.busy ? true : null, onclick: () => file.click() }, "Wybierz plik ze ściągą"), file),
      PK.err ? h("p", { class: "notice err", role: "alert", text: PK.err }) : null,
      PK.done ? h("p", { class: "notice", role: "status", text: PK.done }) : null,
      PK.data ? h("div", { class: "stack" }, h("ul", { style: "margin:0;padding-left:18px" }, Object.keys(PK.data).map((x) => h("li", { text: A().subjectById?.(x)?.pl || x }))),
        h("button", { type: "button", class: "btn primary", disabled: PK.busy ? true : null, onclick: wgraj }, PK.busy ? "Wgrywam…" : "Wgraj na stronę")) : null);
  }
  window.ZD_SCIAGA = { stan, jest, widok, sekcja, sprawdz, rozloz, czysty };
})();
