/* Kursy „od zera” (28.12.2026): krótkie lekcje na obrazkach, otwierane ze strony przedmiotu (#/kurs/an, #/kurs/k1).
   - Tu jest tylko okno kursu. Silnik i wygląd: kurs/silnik.js i kurs/kurs.css (bez lekcji, budowane skryptem z prywatnego folderu).
   - Lekcje są płatne: leżą w bazie jako materialContent/kurs~<skrót> i baza wydaje je tylko osobom z dostępem.
   - Pierwsza lekcja każdego kursu jest darmowa po zalogowaniu: osobny dokument kurs~<skrót>~0 (reguła: supabase/skrot-v65-darmowa-lekcja.sql).
   - Kurs działa w ramce sandbox bez dostępu do strony, konta i pamięci przeglądarki. Rozmawiają krótkimi komunikatami:
     ramka → strona: adres (gdzie jest uczeń), gotowe (id zrobionej lekcji), wyjdz, zamek (zamknięta lekcja → ekran zakupu); strona → ramka: idz (przycisk „wstecz”).
   - Zrobione lekcje: progress.kurs = { an: ["k1", …] }. Bez punktów i monet (te liczy wyłącznie baza).
   Nowy przedmiot: paczka do bazy (buduj.py --apka) i jeden wiersz w KURSY. */
(() => {
  "use strict";
  const A = () => window.ZD_APP || {}, P = () => A().pp || {}, h = (...a) => A().h(...a);
  const WERSJA = "20261228-4"; // podbij przy zmianie kurs/silnik.js albo kurs/kurs.css
  const KURSY = {
    "analiza-matematyczna": { id: "an", t: "Analiza od zera", en: "Calculus from scratch", n: 25,
      ikona: '<rect x="6" y="6" width="68" height="68" rx="18" fill="#E3F0FD"/><path d="M16 62V16M16 62h50" stroke="#26382E" stroke-width="4" stroke-linecap="round"/><path d="M18 58C34 56 48 46 60 20" fill="none" stroke="#1C6FB8" stroke-width="6" stroke-linecap="round"/><path d="M36 56L64 26" stroke="#F08A24" stroke-width="5" stroke-linecap="round"/>' },
    "ekonomia-biznesu": { id: "eb", t: "Ekonomia biznesu od zera", en: "Business economics from scratch", n: 11,
      ikona: '<rect x="6" y="6" width="68" height="68" rx="18" fill="#E3F0FD"/><path d="M14 34l5-16h42l5 16z" fill="#A3261E"/><path d="M27 18h9l-1 16H24zM45 18h9l3 16H46z" fill="#fff"/><path d="M18 34h44v30H18z" fill="#F9E3B4"/><path d="M14 34a6.500 6.500 0 0 0 13 0 6.500 6.500 0 0 0 13 0 6.500 6.500 0 0 0 13 0 6.500 6.500 0 0 0 13 0z" fill="#F08A24"/><path d="M24 48h32v16H24z" fill="#8A5A2B"/><circle cx="40" cy="51" r="8" fill="#F9C52F" stroke="#B07A00" stroke-width="2"/>' },
    "narzedzia-it-w-zarzadzaniu": { id: "it", t: "Narzędzia IT od zera", en: "IT tools from scratch", n: 10,
      ikona: '<rect x="6" y="6" width="68" height="68" rx="18" fill="#DDF3D0"/><rect x="14" y="17" width="52" height="38" rx="6" fill="#26382E"/><rect x="19" y="22" width="42" height="28" rx="2" fill="#fff"/><path d="M19 31h42M19 40h42M33 22v28M47 22v28" stroke="#A8905A" stroke-width="2"/><rect x="34" y="32" width="12" height="7" fill="#F08A24"/><rect x="48" y="41" width="12" height="8" fill="#1A7F45"/><path d="M30 64h20l-3-9H33z" fill="#26382E"/>' },
    logistyka: { id: "lg", t: "Logistyka od zera", en: "Logistics from scratch", n: 9,
      ikona: '<rect x="6" y="6" width="68" height="68" rx="18" fill="#F3E3FA"/><rect x="12" y="26" width="34" height="28" rx="4" fill="#7A3A9A"/><path d="M46 34h12l10 11v9H46z" fill="#F08A24"/><path d="M51 39h6l5 6H51z" fill="#E3F0FD"/><path d="M12 54h56" stroke="#26382E" stroke-width="4" stroke-linecap="round"/><circle cx="25" cy="57" r="7" fill="#26382E"/><circle cx="56" cy="57" r="7" fill="#26382E"/><circle cx="25" cy="57" r="2.500" fill="#fff"/><circle cx="56" cy="57" r="2.500" fill="#fff"/>' },
    "ochrona-wlasnosci-intelektualnej": { id: "owi", t: "Własność intelektualna od zera", en: "Intellectual property from scratch", n: 8,
      ikona: '<rect x="6" y="6" width="68" height="68" rx="18" fill="#D8F1EC"/><path d="M54 32h5c12 0 12 24 0 24h-5" fill="none" stroke="#1A9A8A" stroke-width="6"/><path d="M18 24h38v32c0 7-4 10-9 10H27c-5 0-9-3-9-10z" fill="#FFF7E6"/><path d="M16 24h42" stroke="#1A9A8A" stroke-width="6" stroke-linecap="round"/><path d="M26 42l-2-11 8 4c3-1 7-1 10 0l8-4-2 11c2 11-3 15-11 15s-13-4-11-15z" fill="#3B4650"/><circle cx="32" cy="44" r="4" fill="#FFE27A"/><circle cx="43" cy="44" r="3" fill="#FFE27A"/><circle cx="33" cy="44.500" r="1.700" fill="#10231A"/><circle cx="42.500" cy="43.500" r="1.400" fill="#10231A"/><path d="M34 50c1.500 1.500 3 1 4-.5 1 1.500 3 2 4.500.5" fill="none" stroke="#F4E9D8" stroke-width="1.500" stroke-linecap="round"/>' },
    "zarzadzanie-zasobami-ludzkimi": { id: "zzl", t: "Zarządzanie ludźmi od zera", en: "HR management from scratch", n: 10,
      ikona: '<rect x="6" y="6" width="68" height="68" rx="18" fill="#CFEAF7"/><path d="M6 54q9-5 17 0t17 0 17 0 17 0v2a18 18 0 0 1-18 18H24A18 18 0 0 1 6 56z" fill="#5DB2EE"/><g transform="translate(40 34) scale(1.02)"><path d="M-17-5c-3 11-3 17 0 21h34c3-4 3-10 0-21z" fill="#7A2E1C"/><path d="M-23 38c0-15 9-22 23-22s23 7 23 22z" fill="#17808C"/><path d="M-5.500 9h11v8c0 6-11 6-11 0z" fill="#DBB391"/><path d="M-8 16.500L0 31l8-14.500c-4 3.500-12 3.500-16 0z" fill="#fff"/><rect x="8" y="26" width="11" height="7" rx="1.800" fill="#FFD85A" stroke="#B97F08"/><circle r="14" fill="#F6CFAE"/><circle cx="-5" cy="1.500" r="1.800" fill="#22302A"/><circle cx="5" cy="1.500" r="1.800" fill="#22302A"/><path d="M-4 6.500c2.300 2.400 5.700 2.400 8 0" fill="none" stroke="#22302A" stroke-width="1.700" stroke-linecap="round"/><path d="M-16 7C-20-10-11-18 0-18s20 8 16 25C15 0 13-5 9-8.500 3-4-7-3-12-5.500-14.500-2-15.500 2-16 7z" fill="#8F3A24"/></g>' },
    prawo: { id: "pr", t: "Prawo od zera", en: "Law from scratch", n: 11,
      ikona: '<rect x="6" y="6" width="68" height="68" rx="18" fill="#F1E6FA"/><g stroke="#8A6239" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M40 20v31" stroke-width="4"/><path d="M20 27h40" stroke-width="3.600"/><path d="M20 27l-7 14h14zM60 27l-7 14h14z" stroke-width="1.800"/></g><path d="M11 41h18c-1 5-5 6.500-9 6.500S12 46 11 41zM51 41h18c-1 5-5 6.500-9 6.500S52 46 51 41z" fill="#6E3AA0"/><circle cx="40" cy="20" r="4" fill="#FFD85A" stroke="#8A6239" stroke-width="1.600"/><g transform="translate(40 57) scale(.62)"><path d="M-29 2h10l-2 6h-6z" fill="#8FA0A8"/><circle cx="-24" cy="11" r="6" fill="#F4F1E8" stroke="#C9BFA6" stroke-width="1.50"/><circle cx="-24" cy="11" r="2" fill="#5B6B73"/><path d="M19 2h10l-2 6h-6z" fill="#8FA0A8"/><circle cx="24" cy="11" r="6" fill="#F4F1E8" stroke="#C9BFA6" stroke-width="1.50"/><circle cx="24" cy="11" r="2" fill="#5B6B73"/><path d="M-45-9.50c4 5 8 7.50 14 7.50h62c6 0 10-2.50 14-7.50l4 4C45 1 39 4.50 31 4.50h-62C-39 4.50-45 1-49-5.50z" fill="#1FA79A"/><path d="M-46-9c4 5 9 7 15 7h62c6 0 11-2 15-7" fill="none" stroke="#26382E" stroke-width="2.60" stroke-linecap="round"/></g>' },
    "podstawy-zarzadzania": { id: "pz", t: "Zarządzanie od zera", en: "Management from scratch", n: 10,
      ikona: '<rect x="6" y="6" width="68" height="68" rx="18" fill="#FFE8CC"/><circle cx="40" cy="42" r="25" fill="#fff"/><circle cx="40" cy="42" r="22" fill="#C98545"/><circle cx="40" cy="42" r="19" fill="#F9D266"/><g fill="#C8412F"><circle cx="33" cy="35" r="3.600"/><circle cx="48" cy="38" r="3.600"/><circle cx="36" cy="50" r="3.600"/><circle cx="48" cy="51" r="2.800"/></g><path d="M40 42L30 17a27 27 0 0 1 20 0z" fill="#FFE8CC"/><g transform="translate(3 -9)"><path d="M37 45L27 20a27 27 0 0 1 20 0z" fill="#F9D266"/><path d="M27 20a27 27 0 0 1 20 0l-1.600 4a23 23 0 0 0-16.800 0z" fill="#C98545"/><circle cx="37" cy="29" r="3.200" fill="#C8412F"/></g>' },
    "podstawy-finansow": { id: "fn", t: "Finanse od zera", en: "Finance from scratch", n: 9,
      ikona: '<rect x="6" y="6" width="68" height="68" rx="18" fill="#FFE8CC"/><path d="M34 60V38" stroke="#1A7F45" stroke-width="5" stroke-linecap="round"/><path d="M34 44C22 44 17 36 17 26c12 0 18 7 17 18zM35 38c0-12 7-19 19-20 1 13-6 21-19 20z" fill="#1A7F45"/><ellipse cx="34" cy="64" rx="17" ry="5" fill="#B07A00"/><ellipse cx="34" cy="60" rx="17" ry="5" fill="#F9C52F"/><circle cx="58" cy="54" r="11" fill="#F9C52F" stroke="#B07A00" stroke-width="3"/><path d="M58 49v10" stroke="#B07A00" stroke-width="3" stroke-linecap="round"/>' },
    makroekonomia: { id: "mk", t: "Makroekonomia od zera", en: "Macroeconomics from scratch", n: 10,
      ikona: '<rect x="6" y="6" width="68" height="68" rx="18" fill="#CFE9FA"/><path d="M12 54c10-6 46-6 56 0v8a12 12 0 0 1-12 12H24a12 12 0 0 1-12-12z" fill="#6BB2DE"/><path d="M18 54c4-14 40-14 44 0z" fill="#F3D9A0"/><path d="M42 44c1-10 0-16-3-22" fill="none" stroke="#8A5A2B" stroke-width="4" stroke-linecap="round"/><path d="M39 22c-8-6-15-3-17 3 7-2 12-1 17-3zM39 22c8-6 15-3 17 3-7-2-12-1-17-3z" fill="#1A7F45"/>' },
  };
  // Treść kursów ma tylko pierwszy rok BM (inne kierunki mają przedmioty o tych samych nazwach, ale bez kursu).
  const BM = () => !window.SKROT_ROCZNIK || window.SKROT_ROCZNIK.id === "wefiz-bm-1-st-2026";
  const opisy = (sid) => (BM() ? KURSY[sid] : null) || null;
  const sidZ = (id) => Object.keys(KURSY).find((s) => KURSY[s].id === id) || null;
  // „k1-5” → kurs „an” (lekcje analizy mają jednoliterowe skróty), „mk3” → „mk”, „an” → „an”
  const kursZ = (a) => { if (!/^[a-z]+(\d+(-\d+)?)?$/.test(a)) return null; const p = a.replace(/\d.*$/, ""); return p.length === 1 ? "an" : p; };
  const bezEkranu = (a) => a.replace(/-\d+$/, "");
  const WOLNA = (id) => (id === "an" ? "r1" : id + "1"); // darmowa lekcja (pierwsza na liście kursu, pilnuje tego buduj.py)
  const pelny = () => !!A().PAID?.(), klucz = (id) => id + (pelny() ? "" : "~0"); // z dostępem cały kurs, bez dostępu paczka z jedną lekcją
  const zamknieta = (id, a) => !pelny() && a !== id && bezEkranu(a) !== WOLNA(id);
  const nazwa = (k) => (P().EN ? k.en : k.t);
  const zrobione = (id) => { const x = A().S?.progress?.kurs?.[id]; return Array.isArray(x) ? x.filter((v) => typeof v === "string") : []; };

  // ---------- wejście: jedna karta nad działami przedmiotu ----------
  function stan(sid) {
    const k = opisy(sid); if (!k) return null;
    const z = Math.min(k.n, zrobione(k.id).length), en = P().EN, wolna = !pelny() && !z;
    const pod = wolna ? (en ? "First lesson free, in Polish" : "Pierwsza lekcja za darmo") : z ? (en ? `${z} of ${k.n} done` : `Zrobione ${z} z ${k.n}`) : en ? `${k.n} picture lessons, in Polish` : `${k.n} ${P().plural(k.n, "lekcja", "lekcje", "lekcji")} na obrazkach`;
    return { k, pod, wolna, ile: z / k.n, koniec: z >= k.n, otworz: () => A().go({ view: "kurs", id: k.id }) };
  }
  function karta(sid) {
    const o = stan(sid); if (!o) return null;
    return h("button", { type: "button", class: "kz-karta", onclick: o.otworz }, P().stas?.("hi") || null,
      h("span", { class: "kz-op" }, h("span", { class: "kz-kiedy", text: o.koniec ? "Kurs skończony" : "Nie znasz tematu?" }), h("b", { text: nazwa(o.k) }), h("small", { text: o.pod })),
      h("span", { class: "kz-ikona", "aria-hidden": "true" }, P().icon("dalej")));
  }
  // Duży przycisk „Lekcje od zera” na Dziś: krótki stan, część zrobiona (0–1) i wejście na listę lekcji.
  const dzis = (sid) => { const o = stan(sid); return o && { pod: o.pod, wolna: o.wolna, ile: o.ile, koniec: o.koniec, otworz: o.otworz }; };

  // ---------- treść: silnik ze strony, lekcje z bazy ----------
  const STAN = {}; // klucz(id) → "laduje" | "blad" | "brak" | { css, kod, lekcje }
  let silnik = null;
  const plik = async (n) => { const r = await fetch(`kurs/${n}?v=${WERSJA}`); if (!r.ok) throw new Error(n + " " + r.status); return r.text(); };
  // Dokument w bazie ma limit 300 000 bajtów, więc duży kurs leży w częściach: kurs~an, kurs~an~2, … (ta sama wersja we wszystkich).
  async function tresc(id) { // „an” = cały kurs, „an~0” = darmowa lekcja
    const czytaj = async (n) => { const s = await A().S.db.doc("materialContent/kurs~" + id + (n > 1 ? "~" + n : "")).get(); return s.exists ? s.data() : null; };
    const d = await czytaj(1);
    if (!d || !(d.czesci > 1)) return d;
    const reszta = await Promise.all(Array.from({ length: d.czesci - 1 }, (_, i) => czytaj(i + 2)));
    if (reszta.some((x) => !x || x.wersja !== d.wersja)) throw new Error("części kursu mają różne wersje");
    return { ...d, kod: d.kod + reszta.map((x) => x.kod).join("") };
  }
  function wczytaj(kl) {
    if (STAN[kl] && STAN[kl] !== "blad") return;
    STAN[kl] = "laduje";
    silnik ||= Promise.all([plik("silnik.js"), plik("kurs.css")]);
    Promise.all([silnik, tresc(kl)]).then(([[js, css], d]) => {
      STAN[kl] = d && typeof d.kod === "string" && Array.isArray(d.lekcje) ? { js, css: css + (d.css || ""), kod: d.kod, lekcje: d.lekcje, wolne: Array.isArray(d.wolne) ? d.wolne : null } : "brak";
    }).catch((e) => { console.warn("[Zdawalni] kurs", kl, e); silnik = null; STAN[kl] = "blad"; }).then(() => { if (A().S.route.view === "kurs") A().render(); });
  }

  // ---------- okno kursu nad stroną ----------
  let okno = null, ramka = null, otwarty = null, dane = null, gdzie = "";
  const wSkrypcie = (t) => t.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");
  function otworz(id, a) {
    const d = dane = STAN[klucz(id)], k = KURSY[sidZ(id)], start = JSON.stringify({ gotowe: zrobione(id), h: a, wolne: d.wolne }).replace(/</g, "\\u003c");
    ramka = document.createElement("iframe");
    ramka.title = nazwa(k);
    ramka.setAttribute("sandbox", "allow-scripts allow-popups allow-popups-to-escape-sandbox");
    ramka.srcdoc = `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Od zera</title><style>${d.css.replace(/<\/style/gi, "")}</style></head><body><script>window.KURS_W_APCE=${start};\n${wSkrypcie(d.js)}\n${wSkrypcie(d.kod)}\nzHasha();</` + "script></body></html>";
    ramka.addEventListener("load", () => ramka?.focus(), { once: true });
    okno = document.createElement("div");
    okno.className = "kz-okno"; okno.append(ramka);
    document.body.append(okno);
    document.documentElement.classList.add("kz-otwarte");
    otwarty = id; gdzie = a;
  }
  function zamknij() {
    if (!okno) return;
    okno.remove(); okno = ramka = dane = null; otwarty = null; gdzie = "";
    document.documentElement.classList.remove("kz-otwarte");
  }
  addEventListener("message", (e) => {
    if (!ramka || e.source !== ramka.contentWindow || !e.data || typeof e.data !== "object") return;
    const { kurs: co, v } = e.data, S = A().S, id = otwarty;
    if (co === "wyjdz") return A().go({ view: "subject", id: sidZ(id) });
    if (co === "zamek") return void window.skrot?.openPaywall?.();
    if (co === "gotowe" && (dane.wolne || dane.lekcje).includes(v) && !zrobione(id).includes(v)) return void A().saveProgress({ kurs: { ...(S.progress.kurs || {}), [id]: [...zrobione(id), v] } });
    if (co !== "adres" || typeof v !== "string" || kursZ(v) !== id || v === gdzie) return;
    // Nowa lekcja to nowy wpis w historii („wstecz” do niej wraca), kolejny ekran tej samej lekcji tylko zmienia adres.
    const nowa = bezEkranu(v) !== bezEkranu(gdzie); gdzie = v; S.route = { view: "kurs", id: v };
    try { history[nowa ? "pushState" : "replaceState"]({ view: "kurs", id: v }, "", "#/kurs/" + v); } catch {}
  });

  // Woła index.html na początku każdego render(): otwiera, przestawia albo zamyka okno. Zły adres prowadzi do Przedmiotów.
  function trasa() {
    const S = A().S, r = S?.route; if (!r) return;
    if (r.view !== "kurs") return zamknij();
    const a = String(r.id || ""), id = kursZ(a), sid = id && sidZ(id);
    if (!sid || !BM()) { zamknij(); S.route = { view: "materials" }; try { history.replaceState({ view: "materials" }, "", "#/materials"); } catch {} return; }
    // Otwarte okno zostaje, chyba że to inny kurs, świeżo kupiony dostęp (trzeba dołożyć resztę lekcji) albo adres zamkniętej lekcji.
    if (okno && (otwarty !== id || (dane.wolne && (pelny() || zamknieta(id, a))))) zamknij();
    if (okno) { if (a !== gdzie) { gdzie = a; ramka.contentWindow.postMessage({ idz: a }, "*"); } return; }
    if (!S.db || zamknieta(id, a) || (!pelny() && window.skrot?.state !== "in")) return;
    if (typeof STAN[klucz(id)] === "object") otworz(id, a); else wczytaj(klucz(id));
  }
  // To, co widać pod oknem: ładowanie, logowanie do darmowej lekcji, brak dostępu albo błąd.
  function widok(o) {
    const S = A().S, id = kursZ(String(S.route.id || "")), sid = sidZ(id), k = KURSY[sid], wroc = o.wroc({ view: "subject", id: sid });
    const st = STAN[klucz(id)], sk = window.skrot || {}, laduje = h("p", { class: "muted", role: "status", text: "Ładuję kurs…" });
    if (!pelny()) {
      if (!(S.ready || S.noDb) || sk.state === "loading") return [wroc, laduje];
      if (zamknieta(id, String(S.route.id)) || st === "brak" || !["in", "out"].includes(sk.state)) return [wroc, o.zamek(nazwa(k)) || laduje];
      if (sk.state === "out") return [wroc, h("section", { class: "stack" }, h("h1", { text: nazwa(k) }), h("p", { text: "Pierwsza lekcja jest za darmo. Zaloguj się, żeby ją otworzyć." }),
        h("div", { class: "row" }, h("button", { type: "button", class: "btn primary", onclick: () => sk.openLogin?.() }, "Zaloguj się"), h("button", { type: "button", class: "btn", onclick: () => sk.openPaywall?.() }, "Zobacz pełny dostęp")))];
    }
    if (st === "blad" || st === "brak") return [wroc, h("div", { class: "notice err" }, "Nie udało się otworzyć kursu. Sprawdź internet i spróbuj jeszcze raz."),
      h("div", {}, h("button", { type: "button", class: "btn primary", onclick: () => { delete STAN[klucz(id)]; A().render(); } }, "Spróbuj jeszcze raz"))];
    return [wroc, laduje];
  }

  const lista = () => (BM() ? Object.values(KURSY) : []); // do wyszukiwarki funkcji w Koncie
  // Rysunek przedmiotu bez własnego tła (ikony-przedmiotow.js): pierwszy prostokąt i jego kolor zamienia się w pastel przedmiotu.
  function rysunek(sid) {
    const m = /^<rect [^>]*fill="(#[0-9A-F]{6})"\/>/i.exec(KURSY[sid]?.ikona || "");
    return m ? KURSY[sid].ikona.slice(m[0].length).split(m[1]).join("var(--ik-t)") : null;
  }
  window.ZD_KURS = { rysunek, karta, dzis, trasa, widok, lista, kursZ, tresc };
  // Przy wolnym internecie strona rysuje się, zanim ten plik dojdzie: bez tego nie byłoby karty ani okna aż do następnego kliknięcia.
  try { if (["home", "subject", "kurs"].includes(A()?.S?.route?.view || "home")) A().render(); } catch {}
})();
