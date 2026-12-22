// Atrapa supabase-js do testów gier i rankingu (Playwright). Podmienia window.supabase.createClient:
// sesja, tabela nauka_docs w pamięci i funkcje RPC (v13 i v15) bez sieci. Nigdy nie trafia na stronę.
// Ustawienia przez localStorage przed załadowaniem strony:
//   mock-docs  = JSON { kolekcja: { id: dane } } dokładany do bazy w pamięci
//   mock-konto = "platne" | "darmowe" | "starosta" | "brak" (niezalogowany)
//   mock-v13   = "1" (SQL v13 uruchomiony) | "0" (funkcji nie ma → PGRST202)
//   mock-v31   = "1" (rocznik w profilu, v31) | domyślnie "0"; mock-rocznik = JSON { id, wybrany }
//   mock-v15   = "1" (SQL v15 uruchomiony, domyślnie) | "0" (funkcji v15 nie ma → not_enabled); bez v13 nie ma też v15
//   v15 (docs/gry/SPEC-2.md, sekcja 3): mock-rok = "malo" (za_malo) · mock-haslo-slowo (domyślnie "Revenue"; "" = no_words)
//     · mock-haslo-seria · mock-haslo-stat = "1" · mock-boss = "trwa" (domyślnie) | "pokonany" | "malo" (pokonany, 4 moje ciosy)
//     | "uciekl" | "dwa" (trwa + pokonany) | "brak" | "slaby" (trwa, < 25% życia); dobra odpowiedź z przedmiotu bossa = cios (moje/zadane rosną); stan Hasła dnia przeżywa przeładowanie (localStorage mock-haslo-stan)
//     · Drabina (etap 8): mock-trud = "liniowo" (proc 95 → 20 w kolejności kluczy, bez braków) · mock-pf = "1" (pytania m2 mają 2 opcje)
//   v14 (monety, Zadania dnia, Sklep): mock-v14 = "1" (domyślnie) | "0" (brak funkcji → no_sql) · mock-saldo (monety na start, domyślnie 0)
//     · mock-misje = "odp10,gra1,haslo1" (dzienne, po przecinku) · mock-misja-tydz = "tyd_d5" · monety z nauki = suma pkt dnia / 10 (jak trigger)
//   v24 (przedmioty kosmetyczne): mock-v24 = "1" (domyślnie "0") · mock-wyglad = JSON wyglądu innych osób z rankingu · mock-sezony
//   v22 (pkt dnia w stanie sklepu): mock-v22 = "1" (domyślnie, nauka_sklep_stan zwraca dzis_pkt) | "0" (bez dzis_pkt, jak przed v22)
//   v16 (okres próbny): mock-konto = "proba" (trwa, pełny dostęp) | "proba-koniec" (minął) · "darmowe" może go włączyć (nauka_proba_start
//     przełącza mock-konto na "proba") · mock-proba-do (ISO, koniec trwającego) · mock-proba-blad = "wykorzystany" | "urzadzenie"
//   v22 (Profil nauki): mock-v22 = "1" (domyślnie) | "0" (brak funkcji → not_enabled) · stan profilu w localStorage mock-profil
//   v44 (rocznik przy treściach): mock-v44 = "1" (domyślnie: kolumna rocznik_id, filtr .or()) | "0" (brak kolumny → błąd 42703)
//     · mock-docs-rok = JSON { kolekcja: { id: rocznik } } (domyślnie treści rocznika = BM, osobiste i meta/en = null) · zapisy w window.__zapisy
//   ux-6: mock-v63 = "1" (domyślnie, nauka_ranking_grupy) | "0" (brak funkcji) · mock-grupy = "malo" (każda grupa < 3 aktywnych osób)
//     · verifyOtp loguje gościa („brak” → „darmowe”) · update podbija updated_at, select honoruje order(updated_at) i limit
// Wywołania RPC lądują w window.__rpc (nazwa + argumenty + odpowiedź).
(() => {
  const ls = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
  const KONTO = ls("mock-konto", "platne"), V13 = ls("mock-v13", "1") === "1", V15 = V13 && ls("mock-v15", "1") === "1", V14 = V13 && ls("mock-v14", "1") === "1";
  const UID = "00000000-0000-4000-8000-000000000001", EMAIL = KONTO === "starosta" ? "starosta@x.pl" : "student@x.pl";
  const now = Date.now();
  const quiz = (n, tag) => Array.from({ length: n }, (_, i) => ({
    q: `${tag}: pytanie ${i + 1} – co jest prawdą?`, options: ["Odpowiedź A" + i, "Odpowiedź B" + i, "Odpowiedź C" + i, "Odpowiedź D" + i], correct: i % 4,
    explanation: `Bo odpowiedź ${"ABCD"[i % 4]} jest poprawna. Drugie zdanie.` }));
  const cards = (n, tag) => Array.from({ length: n }, (_, i) => ({ q: `${tag}: pojęcie ${i + 1}`, a: `Definicja ${i + 1}` }));
  const DOCS = {
    materials: {
      m1: { subjectId: "makroekonomia", title: "PKB i inflacja", quizCount: 14, flashcardCount: 8, workedCount: 1, createdAt: now - 5e6, v: 2, source: "sylabus" },
      m2: { subjectId: "makroekonomia", title: "Polityka pieniężna", quizCount: 12, flashcardCount: 6, createdAt: now - 4e6, v: 2, source: "sylabus" },
      m3: { subjectId: "prawo", title: "Źródła prawa", quizCount: 6, flashcardCount: 4, createdAt: now - 3e6, v: 2, source: "sylabus" },
    },
    materialContent: {
      m1: { v: 2, summary: "PKB to wartość dóbr finalnych.", tldr: "PKB mierzy wartość dóbr i usług finalnych wytworzonych w kraju. Drugie zdanie streszczenia.", quiz: quiz(14, "PKB"), flashcards: cards(8, "PKB"),
        worked: [{ id: "w1", title: "Inflacja", similar: [{ task: "Ceny wzrosły ze 100 do 105. Ile % wynosi inflacja?", result: 5, unit: "%" }, { task: "PKB realny: 200 przy deflatorze 1,25. Ile wynosi PKB nominalny?", result: 250 }] }] },
      m2: { v: 2, summary: "Bank centralny ustala stopy.", quiz: quiz(12, "NBP"), flashcards: cards(6, "NBP") },
      m3: { v: 2, summary: "Konstytucja jest najwyższym prawem.", quiz: quiz(6, "Prawo"), flashcards: cards(4, "Prawo") },
    },
    deadlines: {}, tasks: {}, announcements: {}, meta: {}, reports: {}, progress: {}, quizWhy: {}, materialSimple: {}, materialSources: {}, exams: {}, examBank: {}, glossary: {},
    myMaterials: { my1: { subjectId: "makroekonomia", title: "Moje notatki", createdAt: now - 1e6, created_by: UID } },
    myContent: { my1: { v: 2, summary: "Moje.", quiz: quiz(5, "Moje"), flashcards: cards(3, "Moje") } },
  };
  // mock-docs = JSON { kolekcja: { id: dane } }: dodatkowe dokumenty (np. materiały do testu „Dorób pytania”)
  try { const x = JSON.parse(ls("mock-docs", "null")); if (x) for (const [k, v] of Object.entries(x)) Object.assign((DOCS[k] ||= {}), v); } catch {}
  if (ls("mock-pf", "") === "1") DOCS.materialContent.m2.quiz.forEach((q, i) => { q.options = ["Prawda", "Fałsz"]; q.correct = i % 2; });
  // postęp przeżywa przeładowanie strony (jak w prawdziwej bazie)
  try { DOCS.progress = JSON.parse(localStorage.getItem("mock-progress") || "{}"); } catch {}
  const saveProg = () => { try { localStorage.setItem("mock-progress", JSON.stringify(DOCS.progress)); } catch {} };
  // ---------- stan v13 (uproszczona baza punktów) ----------
  const RP = { pkt: {}, rows: [], runs: {}, profil: { nick: ls("mock-nick", null), w_rankingu: ls("mock-vis", "0") === "1" }, adminNicks: [{ user_id: "u1", nick: "Łoś Ania", w_rankingu: true, email: "a@x.pl" }, { user_id: "u2", nick: "Brzydki", w_rankingu: true, email: "b@x.pl" }] };
  const dzis = () => new Date().toISOString().slice(0, 10);
  const daj = (klucz, n, pula) => { const k = dzis() + "|" + klucz; if (RP.pkt[k] != null) return 0; const lim = { gry: 150, quiz: 300, powtorki: 20, lekcje: 150 }[pula] ?? 1e9;
    const used = RP.rows.filter((r) => r.d === dzis() && r.pula === pula).reduce((a, r) => a + r.n, 0); const dam = Math.max(0, Math.min(n, lim - used)); if (!dam) return 0;
    RP.pkt[k] = dam; RP.rows.push({ d: dzis(), pula, n: dam, klucz }); saveRp(); return dam; };
  // mock-rp-trwale = "1": punkty dnia przeżywają przeładowanie (monety i Zadania dnia liczą się z nich)
  const TRWALE = ls("mock-rp-trwale", "0") === "1";
  const saveRp = () => { if (TRWALE) try { localStorage.setItem("mock-rp", JSON.stringify({ pkt: RP.pkt, rows: RP.rows })); } catch {} };
  if (TRWALE) try { const o = JSON.parse(localStorage.getItem("mock-rp") || "null"); if (o) { RP.pkt = o.pkt || {}; RP.rows = (o.rows || []).filter((r) => r.d === dzis()); } } catch {}
  const PROBA = KONTO === "proba", paid = KONTO === "platne" || KONTO === "starosta" || PROBA;
  const V13FN = {
    nauka_profil_moj: () => ({ ok: true, ...RP.profil, kierunek: "BM", rocznik: 2026, grupa: "C111", nick_zmiana_od: RP.profil.zm || null }),
    nauka_profil_ustaw: (a) => {
      if (a.p_nick != null) { const n = a.p_nick.trim(); if (n.length < 3 || n.length > 20) return { ok: false, code: "nick_dlugosc" }; if (/zaj/i.test(n)) return { ok: false, code: "nick_zajety" }; if (/admin|kurw/i.test(n)) return { ok: false, code: "nick_zastrzezony" }; RP.profil.nick = n; }
      if (a.p_w_rankingu != null) { if (a.p_w_rankingu && !RP.profil.nick) return { ok: false, code: "nick_brak" }; RP.profil.w_rankingu = a.p_w_rankingu; }
      return V13FN.nauka_profil_moj(); },
    nauka_gra_start: (a) => { if (!paid) return { ok: false, code: "no_access" }; const run = crypto.randomUUID(); RP.runs[run] = { gra: a.p_gra, t: Date.now(), q: 0, done: false }; return { ok: true, run, seed: +ls("mock-seed", "12345") }; },
    nauka_rp_odpowiedz: (a) => {
      if (!paid) return { ok: false, code: "no_access" };
      const q = DOCS.materialContent[a.p_mid]?.quiz?.[a.p_idx]; if (!q) return { ok: false, code: "no_question" };
      if (a.p_zrodlo === "gra") { const r = RP.runs[a.p_run]; if (!r || r.done || r.q >= 12) return { ok: false, code: "bad_run" }; r.q++; }
      const ok = a.p_wybor === q.correct;
      if (ok) bossCios(DOCS.materials[a.p_mid]?.subjectId, 1);
      return { ok: true, poprawna: ok, correct: q.correct, pkt: ok ? daj("q:" + a.p_mid + ":" + a.p_idx, 10, a.p_zrodlo === "gra" ? "gry" : "quiz") : 0 };
    },
    nauka_rp_zadanie: (a) => {
      if (!paid) return { ok: false, code: "no_access" };
      const s = DOCS.materialContent[a.p_mid]?.worked?.find((w) => String(w.id) === a.p_wid)?.similar?.[a.p_j]; if (!s) return { ok: false, code: "no_task" };
      if (a.p_zrodlo === "gra") { const r = RP.runs[a.p_run]; if (!r || r.done || r.q >= 12) return { ok: false, code: "bad_run" }; r.q++; }
      const ok = a.p_wynik != null && Math.abs(a.p_wynik - s.result) <= (s.tol ?? Math.max(0.01, Math.abs(s.result) * 0.005));
      return { ok: true, poprawna: ok, wynik: s.result, pkt: ok ? daj("z:" + a.p_mid + ":" + a.p_wid + ":" + a.p_j, 20, a.p_zrodlo === "gra" ? "gry" : "quiz") : 0 };
    },
    nauka_rp_powtorka: (a) => (paid ? { ok: true, pkt: daj("p:" + a.p_klucz, 1, "powtorki") } : { ok: false, code: "no_access" }),
    nauka_rp_lekcja: (a) => (paid ? { ok: true, pkt: daj("l:" + a.p_lid, 30, "lekcje") } : { ok: false, code: "no_access" }),
    // v28: Po zajęciach („Sprawdź się”) i Staś, jak pytanie w quizie (pierwsza odpowiedź dnia, 10 pkt, pula quizu)
    nauka_rp_po: (a) => {
      if (!paid) return { ok: false, code: "no_access" };
      const q = DOCS.meta["po~" + a.p_id]?.quiz?.[a.p_idx]; if (!q) return { ok: false, code: "no_question" };
      const k = "po~" + a.p_id + ":" + a.p_idx; RP.odp ||= {}; const first = !RP.odp[k]; RP.odp[k] = 1; (window.__rpPo ||= []).push(a);
      const ok = a.p_wybor === q.correct;
      return { ok: true, poprawna: ok, correct: q.correct, pkt: ok && first ? daj("q:" + k, 10, "quiz") : 0 };
    },
    nauka_rp_stas: (a) => {
      if (!paid) return { ok: false, code: "no_access" };
      const ss = DOCS.meta["stas~" + a.p_id]?.sentences; if (!ss) return { ok: false, code: "no_question" };
      let dobre = 0, zle = 0, pkt = 0; (window.__rpStas ||= []).push(a);
      for (const i of [...new Set(a.p_zdania)]) { if (!ss[i]) continue; if (ss[i].isWrong) { dobre++; pkt += daj("q:stas~" + a.p_id + ":" + i, 10, "quiz"); } else zle++; }
      return { ok: true, dobre, zle, pkt };
    },
    nauka_gra_koniec: (a) => {
      const r = RP.runs[a.p_run]; if (!r) return { ok: false, code: "bad_run" }; if (r.done) return { ok: false, code: "already_finished" };
      r.done = true; const s = (Date.now() - r.t) / 1000; const max = r.gra === "frun" ? Math.ceil(s * 1.1) + 3 : r.gra === "przejdz" ? Math.ceil(s * 5) + 5 : r.gra === "drabina" ? 12 : 10;
      const status = a.p_wynik > max ? "podejrzana" : "ok"; const raw = r.gra === "frun" ? Math.floor(a.p_wynik / 2) : r.gra === "przejdz" ? Math.floor(a.p_wynik / 5) : r.gra === "drabina" ? [0, 5, 10, 20][[0, 4, 8, 12].filter((x) => a.p_wynik >= x).length - 1] : 2 * a.p_wynik;
      const pkt = status === "ok" ? daj("r:" + a.p_run, Math.min(20, raw), "gry") : 0;
      const rek = Math.max(0, ...Object.values(RP.runs).filter((x) => x !== r && x.gra === r.gra && x.ok).map((x) => x.wynik));
      r.ok = status === "ok"; r.wynik = a.p_wynik;
      return { ok: true, status, pkt, rekord: Math.max(rek, r.ok ? a.p_wynik : 0), nowy_rekord: r.ok && a.p_wynik > rek, pkt_runda: pkt };
    },
    // Scenariusze rankingu: localStorage mock-rank = "top" (domyślnie, 3 osoby) | "daleko" (41 osób, ja #14, remis na #4) | "pusto".
    nauka_ranking: (a) => {
      if (!paid) return { ok: false, code: "no_access" };
      const sc = ls("mock-rank", "top"), vis = RP.profil.w_rankingu, nick = RP.profil.nick || "?";
      // ux-6: tydzień liczony od dzisiejszej daty strony (było na sztywno 26.10–01.11, czyli „zeszły tydzień” przy zegarze testów)
      const pn = new Date(); pn.setDate(pn.getDate() - ((pn.getDay() + 6) % 7)); const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
      const od = iso(pn), base = { ok: true, zakres: a.p_zakres || "tydzien", od: a.p_zakres === "semestr" ? "2026-10-01" : od, do: a.p_zakres === "semestr" ? dzis() : iso(new Date(pn.getTime() + 6 * 864e5)), grupa: a.p_grupa, sid: a.p_sid };
      if (a.p_grupa && a.p_grupa !== "C111") return { ...base, n: 2, top: [{ miejsce: 1, nick: "Kuba_Z", pkt: 300, ja: false }, { miejsce: 2, nick: "Ola.B", pkt: 120, ja: false }], sasiedzi: [], ja: { pkt: 90, widoczny: vis, w_grupie: false, miejsce: null, z: null } };
      if (sc === "pusto") return { ...base, n: 0, top: [], sasiedzi: [], ja: { pkt: 0, widoczny: vis, w_grupie: true, miejsce: null, z: 0 } };
      if (sc === "daleko") {
        const ludzie = Array.from({ length: 41 }, (_, i) => ({ nick: "Osoba " + (i + 1), pkt: 610 - i * 20 }));
        ludzie[4].pkt = ludzie[3].pkt; // remis
        const J = +ls("mock-ja", "13"); ludzie[J] = { nick, pkt: ludzie[J].pkt, ja: true };
        const lista = ludzie.filter((x) => vis || !x.ja);
        let m = 0; const z = lista.map((x, i) => ({ miejsce: i && x.pkt === lista[i - 1].pkt ? m : (m = i + 1), nick: x.nick, pkt: x.pkt, ja: !!x.ja }));
        const me = vis ? z.find((x) => x.ja) : null, lp = me ? z.indexOf(me) : -1;
        return { ...base, n: z.length, top: z.slice(0, 10), sasiedzi: lp > 9 ? z.slice(lp - 2, lp + 3) : [], ja: { pkt: ludzie[J].pkt, widoczny: vis, w_grupie: true, miejsce: vis ? me.miejsce : J + 1, z: vis ? z.length : z.length + 1 } };
      }
      const top = [{ miejsce: 1, nick: "Łoś Ania", pkt: 240, ja: false }, { miejsce: 2, nick: "Cela", pkt: 180, ja: false }];
      if (vis) top.push({ miejsce: 3, nick, pkt: 90, ja: true });
      return { ...base, n: top.length, top, sasiedzi: [], ja: { pkt: 90, widoczny: vis, w_grupie: true, miejsce: 3, z: vis ? 3 : 3 } };
    },
    nauka_rekordy: (a) => ({ ok: true, gra: a.p_gra, top: [{ nick: "Łoś Ania", wynik: 40, ja: false }, { nick: "Cela", wynik: 31, ja: false }], moj_tydzien: 27, moj_rekord: 31 }),
    nauka_kierunek_stat: () => (ls("mock-stat", "0") === "1"
      ? { ok: true, tydzien: "2026-10-26", aktywni: 37, przedmioty: [{ sid: "prawo", proc: 72, proc_poprz: 65, osob: 12, odp: 300, moj_proc: 80, lepiej_niz: 61 }, { sid: "makroekonomia", proc: 54, proc_poprz: null, osob: 9, odp: 200, moj_proc: 48, lepiej_niz: null }], trudne: [{ mid: "m1", sid: "makroekonomia", proc: 41, odp: 40 }, { mid: "nie-ma", sid: "prawo", proc: 30, odp: 25 }] }
      : { ok: true, tydzien: "2026-10-26", aktywni: 3, przedmioty: [], trudne: [] }),
    nauka_admin_gry: () => (KONTO === "starosta" ? { ok: true, aktywni_tydzien: 12, widoczni: 5, rundy_tydzien: { frun: 30 },
      podejrzane: [{ run: "r1", email: "x@x.pl", nick: "Cwaniak", gra: "frun", wynik: 500, czas_s: 1, powod: "wynik 500 > możliwe 5 w 1s", start: new Date().toISOString() }],
      pseudonimy: RP.adminNicks } : { ok: false, code: "not_admin" }),
    nauka_admin_nick_usun: (a) => { RP.adminNicks = RP.adminNicks.filter((x) => x.user_id !== a.p_user); return { ok: true }; },
  };
  // ---------- v15: Drabina, Hasło dnia, Boss (kształty odpowiedzi z docs/gry/SPEC-2.md, sekcja 3) ----------
  const hash = (t) => Math.imul([...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), 2654435761) >>> 0;
  const plusDni = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  const wzor = (slowo, proba) => { // 2 = dobre miejsce, 1 = gdzie indziej, 0 = brak (jak nauka_haslo_wzor)
    const w = Array(slowo.length).fill(0), zost = [];
    for (let i = 0; i < slowo.length; i++) { if (proba[i] === slowo[i]) w[i] = 2; else zost.push(slowo[i]); }
    for (let i = 0; i < slowo.length; i++) if (!w[i]) { const j = zost.indexOf(proba[i]); if (j >= 0) { w[i] = 1; zost.splice(j, 1); } }
    return w.join(""); };
  const HASLO = { term: ls("mock-haslo-slowo", "Revenue"), pl: "przychód", def: "Revenue is the total income a firm earns from sales.", mid: "m1", sid: "makroekonomia" };
  const hasloStan = () => { let g = null; try { g = JSON.parse(localStorage.getItem("mock-haslo-stan") || "null"); } catch {} return g && g.dzien === dzis() ? g : { dzien: dzis(), proby: [], wzory: [], wynik: null, pkt: 0 }; };
  const hasloZapisz = (g) => { try { localStorage.setItem("mock-haslo-stan", JSON.stringify(g)); } catch {} };
  const bossBaza = () => {
    const sc = ls("mock-boss", "trwa"), top = (moje) => [{ nick: "Łoś Ania", ciosy: 38, ja: false }, { nick: "Cela", ciosy: 25, ja: false }, ...(RP.profil.nick && moje ? [{ nick: RP.profil.nick, ciosy: moje, ja: true }] : [])];
    const trwa = { id: "d-kol-makro", sid: "makroekonomia", typ: "kolokwium", tytul: "Kolokwium 1", termin: plusDni(5), start: plusDni(-2), grupy: [], hp: 300, zadane: 112, osob: 9, moje: 14, stan: "trwa", pokonany_at: null };
    const pok = { id: "d-kol-prawo", sid: "prawo", typ: "kolokwium", tytul: "Kolokwium z prawa", termin: plusDni(2), start: plusDni(-5), grupy: ["C111"], hp: 150, zadane: 163, osob: 11, moje: sc === "malo" ? 4 : 22, stan: "pokonany", pokonany_at: new Date(Date.now() - 36e5).toISOString() };
    const ucie = { id: "d-egz-makro", sid: "makroekonomia", typ: "egzamin", tytul: "Egzamin", termin: plusDni(-1), start: plusDni(-8), grupy: [], hp: 400, zadane: 280, osob: 14, moje: 31, stan: "uciekl", pokonany_at: null };
    const slaby = { ...trwa, zadane: 250 };
    const lista = { trwa: [trwa], slaby: [slaby], pokonany: [pok], malo: [pok], uciekl: [ucie], dwa: [trwa, pok], brak: [] }[sc] || [trwa];
    return lista.map((b) => ({ ...b, top: top(b.moje) }));
  };
  const BOSS = { odebrane: {}, zmiany: {}, ciosy: {} };
  // cios = dobra odpowiedź z przedmiotu bossa w trakcie walki (jak nauka_boss_ciosy w bazie, bez limitów dziennych)
  function bossCios(sid, n) { for (const b of bossBaza()) if (b.sid === sid && b.stan === "trwa") BOSS.ciosy[b.id] = (BOSS.ciosy[b.id] || 0) + n; }
  const bossyTeraz = () => bossBaza().map((b) => ({ ...b, moje: b.moje + (BOSS.ciosy[b.id] || 0), zadane: b.zadane + (BOSS.ciosy[b.id] || 0), ...BOSS.zmiany[b.id] })).filter((b) => !b.ukryty).map(({ ukryty, ...b }) => {
    const odebrane = !!BOSS.odebrane[b.id];
    return { ...b, odebrane, mozna_odebrac: b.stan === "pokonany" && b.moje >= 10 && !odebrane }; });
  // v44/v46: Boss i Hasło dnia są per rocznik. Rocznik konta jak w bazie: wybór admina, potem z ekranu wejścia (atrapa nie ma profilu).
  const ROK_KONTA = (() => { try { return localStorage.getItem("skrot-admin-rocznik") || localStorage.getItem("skrot-rocznik") || "wefiz-bm-1-st-2026"; } catch { return "wefiz-bm-1-st-2026"; } })();
  const INNY_ROCZNIK = ROK_KONTA !== "wefiz-bm-1-st-2026";
  const V15FN = {
    nauka_pyt_trudnosc: (a) => {
      const k = a.p_klucze || []; if (k.length > 80) return { ok: false, code: "too_many" };
      const lin = ls("mock-trud", "") === "liniowo";
      const pyt = {}; k.forEach((x, i) => { const h = hash(x); if (lin) { pyt[x] = { n: 10, proc: Math.round(95 - (75 * i) / Math.max(1, k.length - 1)) }; return; } if (h % 7 === 0) return; pyt[x] = { n: 5 + (h % 36), proc: 20 + (h % 76) }; }); // co 7. pytanie: za mało danych
      return { ok: true, pyt }; },
    nauka_pyt_rok: (a) => {
      if (!paid) return { ok: false, code: "no_access" };
      const q = DOCS.materialContent[a.p_mid]?.quiz?.[a.p_idx]; if (!q || (q.options || []).length < 2) return { ok: false, code: "no_question" };
      if (ls("mock-rok", "") === "malo") return { ok: true, n: 3, za_malo: true };
      const rozklad = q.options.map((_, i) => (i === q.correct ? 14 : 2 + ((hash(a.p_mid + a.p_idx) + i) % 5)));
      return { ok: true, n: rozklad.reduce((s, x) => s + x, 0), za_malo: false, rozklad }; },
    nauka_haslo_dzis: () => {
      if (INNY_ROCZNIK) return { ok: false, code: "no_words" }; // inny rocznik: w atrapie brak jego materiałów
      if (!HASLO.term) return { ok: false, code: "no_words" };
      const g = hasloStan(), kon = g.wynik != null, slowo = HASLO.term.toUpperCase();
      const seria = +ls("mock-haslo-seria", "0") + (g.wynik > 0 ? 1 : 0);
      return { ok: true, dzien: dzis(), nr: +ls("mock-haslo-nr", "1"), dlugosc: slowo.length, sid: HASLO.sid, max: 6, proby: g.proby, wzory: g.wzory,
        podpowiedz: g.proby.length >= 3 ? HASLO.def.replace(new RegExp(HASLO.term, "gi"), "_".repeat(slowo.length)) : null,
        koniec: kon, wynik: g.wynik, pkt: g.pkt, seria, slowo: kon ? HASLO.term : null, pl: kon ? HASLO.pl : null, def: kon ? HASLO.def : null, mid: kon ? HASLO.mid : null,
        stat: kon && ls("mock-haslo-stat", "0") === "1" ? { grali: 12, zgadli: 9, rozklad: [3, 0, 1, 2, 3, 2, 1] } : null }; },
    nauka_haslo_proba: (a) => {
      if (!HASLO.term) return { ok: false, code: "no_words" };
      const slowo = HASLO.term.toUpperCase(), p = String(a.p_proba ?? "").trim().toUpperCase();
      if (!/^[A-Z]+$/.test(p)) return { ok: false, code: "bad_letters" };
      if (p.length !== slowo.length) return { ok: false, code: "bad_length" };
      const g = hasloStan(); if (g.wynik != null) return { ok: false, code: "finished" }; if (g.proby.includes(p)) return { ok: false, code: "repeated" };
      const w = wzor(slowo, p), n = g.proby.length + 1; g.proby.push(p); g.wzory.push(w);
      if (p === slowo) { g.wynik = n; g.pkt = paid ? daj("h:" + dzis(), [0, 20, 20, 15, 12, 10, 8][n], "haslo") : 0; } else if (n >= 6) g.wynik = 0;
      hasloZapisz(g);
      return { ok: true, wzor: w, proba: n, koniec: g.wynik != null, wynik: g.wynik, pkt: g.pkt }; },
    nauka_bossy: () => INNY_ROCZNIK ? { ok: true, min_ciosow: 10, pkt: 50, bossy: [] } : (window.__bossyN = (window.__bossyN || 0) + 1, { ok: true, min_ciosow: 10, pkt: 50, bossy: bossyTeraz() }),
    // ↑ window.__bossyN = licznik wywołań nauka_bossy (etap 9: na Dziś najwyżej raz na 60 s)
    nauka_boss_odbierz: (a) => {
      if (!paid) return { ok: false, code: "no_access" };
      const b = bossyTeraz().find((x) => x.id === a.p_id); if (!b) return { ok: false, code: "no_boss" };
      if (b.stan !== "pokonany") return { ok: false, code: "not_defeated" };
      if (b.odebrane) return { ok: false, code: "already" };
      if (b.moje < 10) return { ok: false, code: "too_few", moje: b.moje, trzeba: 10 };
      BOSS.odebrane[b.id] = true; return { ok: true, pkt: daj("b:" + b.id, 50, "boss") }; },
    nauka_admin_boss: (a) => {
      if (KONTO !== "starosta") return { ok: false, code: "not_admin" };
      if (a.p_hp != null && (a.p_hp < 10 || a.p_hp > 100000)) return { ok: false, code: "bad_hp" };
      if (!bossBaza().some((b) => b.id === a.p_id)) return { ok: false };
      const z = (BOSS.zmiany[a.p_id] ||= {}); if (a.p_hp != null) z.hp = a.p_hp; if (a.p_ukryty != null) z.ukryty = a.p_ukryty;
      return { ok: true }; },
  };
  // ---------- v14: monety, Zadania dnia, Sklep (stan w localStorage mock-mon) ----------
  const MON = (() => { try { return JSON.parse(localStorage.getItem("mock-mon") || "null"); } catch { return null; } })() || { start: +ls("mock-saldo", "0"), ksiega: [], pos: [] };
  const monZapisz = () => { try { localStorage.setItem("mock-mon", JSON.stringify(MON)); } catch {} };
  const KATALOG = [{ id: "motyw:bow", typ: "motyw", theme: "bow", cena: 350, poziom: 5, pl: "Kokardka", en: "Bow" }, { id: "motyw:meadow", typ: "motyw", theme: "meadow", cena: 350, poziom: 5, pl: "Łąka", en: "Meadow" },
    { id: "motyw:lilia", typ: "motyw", theme: "lilia", cena: 600, poziom: 7, pl: "Nenufary", en: "Water Lilies" }, { id: "motyw:sea", typ: "motyw", theme: "sea", cena: 800, poziom: 8, pl: "Nocny rejs", en: "Night Sail" }];
  const PULA = { odp10: ["q:", 10, 8, "Odpowiedz dobrze na 10 pytań", "Answer 10 questions correctly"], odp25: ["q:", 25, 15, "Odpowiedz dobrze na 25 pytań", "Answer 25 questions correctly"],
    zad2: ["z:", 2, 10, "Rozwiąż 2 zadania liczbowe", "Solve 2 numeric problems"], pow10: ["p:", 10, 6, "Zrób 10 powtórek fiszek", "Do 10 flashcard reviews"], lek1: ["l:", 1, 10, "Skończ jedną lekcję", "Finish one lesson"],
    gra1: ["r:", 1, 5, "Zagraj jedną rundę gry", "Play one game round"], haslo1: ["h:", 1, 5, "Rozwiąż Hasło dnia", "Solve the Word of the Day"], pkt60: [null, 60, 8, "Zbierz dziś 60 pkt", "Earn 60 points today"],
    tyd_l5: ["l:", 5, 40, "Skończ 5 lekcji w tym tygodniu", "Finish 5 lessons this week"], tyd_d5: ["dni", 5, 50, "Ucz się 5 dni w tym tygodniu", "Study on 5 days this week"] };
  const pktDzis = () => RP.rows.filter((r) => r.d === dzis()).reduce((a, r) => a + r.n, 0);
  const monNauka = () => Math.floor(pktDzis() / 10);
  const saldo = () => MON.start + monNauka() + MON.ksiega.reduce((a, w) => a + w.delta, 0);
  const postep = (id) => { const [pre, ile] = PULA[id]; const v = pre === null ? pktDzis() : pre === "dni" ? (pktDzis() > 0 ? 1 : 0) : RP.rows.filter((r) => r.d === dzis() && r.klucz.startsWith(pre)).length; return Math.min(v, ile); };
  const V28 = ls("mock-v28", "1") === "1";
  const OS_ILE = { sprint: 8, po: 2, stas: 2, plan: 5 };
  const osobista = () => { const o = MON.os; if (!o || o.dzien !== dzis()) return null;
    const rows = RP.rows.filter((r) => r.d === dzis()), mids = o.cel?.mids || [];
    const v = o.typ === "po" ? rows.filter((r) => r.klucz.startsWith("q:po~")).length : o.typ === "stas" ? rows.filter((r) => r.klucz.startsWith("q:stas~")).length
      : o.typ === "sprint" ? rows.filter((r) => r.klucz.startsWith("q:") && DOCS.materials[r.klucz.split(":")[1]]?.subjectId === o.cel?.sid).length
      : rows.filter((r) => mids.some((m) => r.klucz.startsWith("q:" + m + ":"))).length + 5 * rows.filter((r) => mids.some((m) => r.klucz === "l:" + m)).length;
    return { id: "osobista", okres: "dzien", typ: o.typ, cel: o.cel, opis_pl: o.cel?.pl, opis_en: o.cel?.en, ile: OS_ILE[o.typ], postep: Math.min(v, OS_ILE[o.typ]), nagroda: 8,
      odebrana: MON.ksiega.some((w) => w.klucz === "misja:osobista:" + dzis()), zablokowane: !paid, do_kiedy: new Date(new Date().setHours(24, 0, 0, 0)).toISOString() }; };
  const misjeDzis = () => ls("mock-misje", "odp10,gra1,haslo1").split(",").map((id) => [id, "dzien"]).concat([[ls("mock-misja-tydz", "tyd_d5"), "tydzien"]]);
  const V14FN = {
    nauka_sklep_stan: () => ({ ok: true, saldo: saldo(), dzis_nauka: monNauka(), ...(ls("mock-v22", "1") === "1" ? { dzis_pkt: pktDzis() } : {}), dzis_max: 64, kurs_pkt: 10, mozna: paid, posiadane: MON.pos, katalog: KATALOG,
      zarobione_lacznie: saldo() + MON.ksiega.filter((w) => w.delta < 0).reduce((a, w) => a - w.delta, 0), wydane_lacznie: MON.ksiega.filter((w) => w.zrodlo === "zakup").reduce((a, w) => a - w.delta, 0), ...stan24() }),
    nauka_sklep_kup: (a) => {
      const it = KATALOG.find((x) => x.id === a.p_item); if (!it) return { ok: false, code: "no_item" };
      if (MON.pos.includes(it.id)) return { ok: false, code: "owned", saldo: saldo() };
      if (saldo() < it.cena) return { ok: false, code: "no_coins", brakuje: it.cena - saldo(), saldo: saldo() };
      MON.pos.push(it.id); MON.ksiega.push({ delta: -it.cena, zrodlo: "zakup", klucz: "zakup:" + it.id, opis: "Zakup: " + it.pl, dzien: dzis() }); monZapisz();
      return { ok: true, item: it.id, saldo: saldo() }; },
    nauka_misje: () => {
      const end = new Date(); end.setHours(24, 0, 0, 0);
      return { ok: true, dzien: dzis(), zablokowane: !paid, teraz: new Date().toISOString(), misje: misjeDzis().map(([id, okres]) => { const [, ile, nagroda, pl, en] = PULA[id];
        return { id, okres, opis_pl: pl, opis_en: en, ile, postep: paid ? postep(id) : 0, nagroda, odebrana: MON.ksiega.some((w) => w.klucz === "misja:" + id + ":" + dzis()), zablokowane: !paid,
          do_kiedy: okres === "tydzien" ? new Date(Date.now() + 4 * 864e5).toISOString() : end.toISOString() }; }), ...(V28 ? { osobista: osobista() } : {}) }; },
    // v28: osobiste Zadanie dnia (mock-v28 = "0" wyłącza)
    nauka_misja_osobista_ustaw: (a) => {
      if (!paid) return { ok: false, code: "no_access" };
      if (!MON.os || MON.os.dzien !== dzis()) { MON.os = { dzien: dzis(), typ: a.p_typ, cel: a.p_cel }; monZapisz(); }
      return V14FN.nauka_misje(); },
    nauka_misja_odbierz: (a) => {
      if (!paid) return { ok: false, code: "no_access" };
      if (a.p_id === "osobista") { const o = osobista(); if (!o) return { ok: false, code: "not_today" }; if (o.postep < o.ile) return { ok: false, code: "not_done" };
        if (o.odebrana) return { ok: false, code: "already", saldo: saldo() }; MON.ksiega.push({ delta: 8, zrodlo: "misja", klucz: "misja:osobista:" + dzis(), opis: "Twoje zadanie dnia", dzien: dzis() }); monZapisz(); return { ok: true, id: "osobista", nagroda: 8, saldo: saldo() }; }
      const m = misjeDzis().find(([id]) => id === a.p_id); if (!m) return { ok: false, code: "not_today" };
      const [, ile, nagroda, pl] = PULA[m[0]]; if (postep(m[0]) < ile) return { ok: false, code: "not_done" };
      const klucz = "misja:" + m[0] + ":" + dzis(); if (MON.ksiega.some((w) => w.klucz === klucz)) return { ok: false, code: "already", saldo: saldo() };
      MON.ksiega.push({ delta: nagroda, zrodlo: "misja", klucz, opis: (m[1] === "tydzien" ? "Zadanie tygodnia: " : "Zadanie dnia: ") + pl, dzien: dzis() }); monZapisz();
      return { ok: true, id: m[0], nagroda, saldo: saldo() }; },
    nauka_monety_historia: () => ({ ok: true, wpisy: [...(monNauka() ? [{ dzien: dzis(), delta: monNauka(), zrodlo: "nauka", klucz: "nauka:" + dzis(), opis: `Nauka: ${pktDzis()} pkt` }] : []), ...MON.ksiega.slice().reverse()] }),
    nauka_admin_monety_stat: () => (KONTO === "starosta" ? { ok: true, dzien: dzis(), tydzien: "2026-10-26", dzis_max: 64, konta: [
      { user_id: "u1", email: "a@x.pl", dzis: 41, tydzien: 180, saldo: 520, posiadane: ["motyw:bow"] },
      { user_id: "u2", email: "b@x.pl", dzis: 64, tydzien: 64, saldo: 64, posiadane: [] },
      { user_id: UID, email: EMAIL, dzis: monNauka(), tydzien: monNauka(), saldo: saldo(), posiadane: MON.pos }] } : { ok: false, code: "not_admin" }),
    nauka_admin_monety: (a) => (KONTO === "starosta" ? (a.p_user === UID && (MON.ksiega.push({ delta: a.p_delta, zrodlo: "admin", klucz: "admin:" + Date.now(), opis: "Od starosty: " + a.p_powod, dzien: dzis() }), monZapisz()), { ok: true, saldo: saldo() }) : { ok: false, code: "not_admin" }),
    nauka_admin_daj_item: () => (KONTO === "starosta" ? { ok: true, juz: false } : { ok: false, code: "not_admin" }),
  };
  // ---------- v24: przedmioty kosmetyczne (mock-v24 = "1"; katalog z supabase/skrot-v24-kosmetyki.sql wstawia lib.mjs) ----------
  //   mock-sezony = JSON okien sezonów (domyślnie „zima” do 2027-02-28) · stan w mock-mon (pos, zal, gab, zam)
  const V24 = V14 && ls("mock-v24", "0") === "1";
  const KAT24 = /*KATALOG_V24*/null || [];
  const SEZ24 = JSON.parse(ls("mock-sezony", '{"zima":{"od":"2026-11-03","do":"2027-02-28","pl":"Sesja zimowa","en":"Winter exam session"}}'));
  const prog24 = () => DOCS.progress?.[UID] || {};
  const lv24 = () => { const xp = +(prog24().xp?.t || 0); return Math.max(1, Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2)); };
  const it24 = (id) => KAT24.find((x) => x.id === id);
  const ma24 = (id) => { if (/^tytul:pogromca:/.test(id)) return id in (prog24().tytuly || {}); const it = it24(id); if (!it) return false;
    if (MON.pos.includes(id)) return true; return !!it.tylko_za_poziom && lv24() >= it.tylko_za_poziom; };
  const sez24 = (k) => { if (!k) return true; const s = SEZ24[k], d = dzis(); return !!s && d >= s.od && d <= s.do; };
  MON.zal ||= {}; MON.gab ||= []; MON.zam ||= { reqs: [], dni: [] };
  const zamMa = () => MON.zam.reqs.length - MON.zam.dni.length;
  // === ux-2 === v57 (etap 5): zrobione Zadania dnia i tygodnia odbiera baza sama (trigger monet) – tu przy odczycie listy.
  if (ls("mock-auto-misje", "1") === "1") {
    const misjeOryg = V14FN.nauka_misje;
    V14FN.nauka_misje = () => {
      const r = misjeOryg(); if (!r?.ok || !paid) return r;
      for (const m of [...r.misje, ...(r.osobista ? [r.osobista] : [])]) if (m.postep >= m.ile && !m.odebrana) {
        // klucz jak przy ręcznym odbiorze w atrapie (V14FN.nauka_misja_odbierz), żeby „Odbierz” odpowiadało „already”
        const klucz = m.id === "osobista" ? "misja:osobista:" + dzis() : "misja:" + m.id + ":" + dzis();
        if (saldo() + m.nagroda > 100000) continue; // max_saldo jak w bazie
        if (!MON.ksiega.some((w) => w.klucz === klucz)) { MON.ksiega.push({ delta: m.nagroda, zrodlo: "misja", klucz, opis: (m.okres === "tydzien" ? "Zadanie tygodnia: " : "Zadanie dnia: ") + (m.opis_pl || ""), dzien: dzis() }); monZapisz(); }
        m.odebrana = true;
      }
      return r;
    };
  }
  // === ux-2 === pomocnicze dla funkcji v55–v56 (niżej w BASE): dni jako ISO po czasie lokalnym, jak nauka_dzis() w Warszawie.
  const UX2 = (() => {
    const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
    const dzisL = () => iso(new Date());
    const od = (k, n) => { const [y, m, d] = k.split("-").map(Number); return iso(new Date(y, m - 1, d + n)); };
    const zDayN = (n) => iso(new Date(2026, 0, 1 + n));
    const przerwa = (k) => ["2026-10-01", "2026-11-02", "2026-11-11"].includes(k) || (k >= "2026-12-24" && k <= "2027-01-06") || (k >= "2027-02-16" && k <= "2027-02-21");
    // progress.nd zastępuje tu historię nauka_dni z poprzednich dni (w bazie powstaje z codziennych xp.d i punktów).
    const dniNauki = () => { const s = new Set(RP.rows.map((r) => r.d)); const p = DOCS.progress?.[UID] || {}; if (p.xp && p.xp.n > 0 && Number.isFinite(p.xp.d)) s.add(zDayN(p.xp.d)); (p.nd || []).forEach((d) => Number.isFinite(d) && s.add(zDayN(d))); return s; };
    const nauka = (k) => dniNauki().has(k);
    const zam = (k) => MON.zam.dni.includes(k);
    return {
      dzis: dzisL, przerwa,
      uzyjDni(dni) {
        if (!dni.length || dni.length > 3) return { ok: false, code: "bad_days" };
        const t = dzisL(), out = [], lista = [...new Set(dni)].sort();
        // wszystkie albo żaden (jak v55): gdy zapasu nie starcza albo dzień za stary, nic się nie zużywa
        const potrzeba = lista.filter((d) => !(d >= t || d < od(t, -3)) && !zam(d) && !przerwa(d) && !nauka(d));
        let ok = !lista.some((d) => d >= t || d < od(t, -3)) && potrzeba.length <= MON.zam.reqs.length - MON.zam.dni.length;
        if (ls("mock-v55-blad", "") === "1") return null; // atrapa zerwanego połączenia (strona dostaje błąd)
        for (const d of lista) {
          let w;
          if (d >= t || d < od(t, -3)) w = "za_stary"; else if (zam(d)) w = "juz"; else if (przerwa(d)) w = "przerwa"; else if (nauka(d)) w = "nauka";
          else if (!ok) w = "brak"; else { MON.zam.dni.push(d); w = "uzyte"; }
          out.push({ dzien: d, wynik: w });
        }
        monZapisz(); (window.__ux2 ||= []).push({ fn: "uzyj_dni", dni, out });
        return { ok, dni: out, zostalo: MON.zam.reqs.length - MON.zam.dni.length };
      },
      prezent() {
        (window.__ux2 ||= []).push({ fn: "prezent" });
        if (MON.zam.reqs.includes("prezent:konto")) return { ok: true, juz: true, zostalo: MON.zam.reqs.length - MON.zam.dni.length };
        if (this.seriaNa(dzisL()) < 2) return { ok: false, code: "za_wczesnie" };
        if (MON.zam.reqs.length - MON.zam.dni.length >= 2) return { ok: false, code: "pelne" };
        MON.zam.reqs.push("prezent:konto"); monZapisz();
        return { ok: true, nowe: true, zostalo: MON.zam.reqs.length - MON.zam.dni.length };
      },
      seriaNa(k, zapas = 0) {
        let d = nauka(k) ? k : od(k, -1), n = 0, z = Math.min(2, zapas);
        for (let i = 0; i < 400; i++, d = od(d, -1)) { if (nauka(d)) n++; else if (przerwa(d) || zam(d)) continue; else if (!n && z > 0 && d >= od(k, -3)) z--; else break; }
        return n;
      },
      seria() { const k = dzisL(), ma = MON.zam.reqs.length - MON.zam.dni.length, s0 = this.seriaNa(k), s1 = this.seriaNa(k, ma);
        let c = 0; if (s1 > s0 && !nauka(k)) for (let d = od(k, -1); d >= od(k, -3) && !nauka(d); d = od(d, -1)) if (!przerwa(d) && !zam(d)) c++;
        return { ok: true, dzien: k, seria: s1, czeka: c, bez_zamrozen: s0, przerwa: przerwa(k) }; },
    };
  })();
  // === koniec ux-2 ===
  const zal24 = () => Object.fromEntries(Object.entries(MON.zal).filter(([, v]) => ma24(v)));
  const INNI24 = JSON.parse(ls("mock-wyglad", '{"Łoś Ania":{"zalozone":{"ramka":"ramka:gwiazdy","kolor":"kolor:glebia","tytul":"tytul:nocny-marek"},"gablota":["frun10","pary0"],"poziom":9},"Cela":{"zalozone":{"ramka":"ramka:zlota","kolor":"kolor:wrzos","tytul":"tytul:pogromca:makroekonomia"},"gablota":["top10"],"poziom":11}}'));
  const V24FN = {
    nauka_sklep_kup: (a) => {
      const it = it24(a.p_item); if (!it) return { ok: false, code: "no_item" };
      if (typeof it.cena !== "number") return { ok: false, code: "not_for_sale", saldo: saldo() };
      if (!sez24(it.sezon)) return { ok: false, code: "season", saldo: saldo() };
      if (it.wymaga && !ma24(it.wymaga)) return { ok: false, code: "needs", wymaga: it.wymaga, saldo: saldo() };
      if (it.id === "zamrozenie") {
        if (!a.p_req) return { ok: false, code: "no_req" };
        if (MON.zam.reqs.includes(a.p_req)) return { ok: true, item: it.id, juz: true, saldo: saldo(), zamrozenia: zamMa() };
        if (zamMa() >= it.max) return { ok: false, code: "max", saldo: saldo() };
        if (saldo() < it.cena) return { ok: false, code: "no_coins", brakuje: it.cena - saldo(), saldo: saldo() };
        MON.zam.reqs.push(a.p_req); MON.ksiega.push({ delta: -it.cena, zrodlo: "zakup", klucz: "zakup:zamrozenie:" + a.p_req, opis: "Zakup: " + it.pl, dzien: dzis() }); monZapisz();
        return { ok: true, item: it.id, cena: it.cena, saldo: saldo(), zamrozenia: zamMa() };
      }
      if (MON.pos.includes(it.id)) return { ok: false, code: "owned", saldo: saldo() };
      let cena = it.cena, brak = null;
      if (it.czesci) { brak = it.czesci.filter((c) => !MON.pos.includes(c)); if (!brak.length) return { ok: false, code: "owned", saldo: saldo() };
        const mx = Math.max(0, ...brak.map((c) => it24(c).min_poziom || 0)); if (lv24() < mx) return { ok: false, code: "level", poziom: mx, saldo: saldo() };
        cena = Math.min(it.cena, brak.reduce((x, c) => x + it24(c).cena, 0)); }
      else if (it.min_poziom && lv24() < it.min_poziom) return { ok: false, code: "level", poziom: it.min_poziom, saldo: saldo() };
      if (saldo() < cena) return { ok: false, code: "no_coins", brakuje: cena - saldo(), saldo: saldo() };
      MON.pos.push(it.id); if (brak) brak.forEach((c) => MON.pos.includes(c) || MON.pos.push(c));
      if (cena > 0) MON.ksiega.push({ delta: -cena, zrodlo: "zakup", klucz: "zakup:" + it.id, opis: "Zakup: " + it.pl, dzien: dzis() }); monZapisz();
      return { ok: true, item: it.id, cena, saldo: saldo(), czesci: brak }; },
    nauka_sklep_zaloz: (a) => {
      const SL = ["ramka", "kolor", "tytul", "skorka", "tlo", "fiszki", "efekt", "dzwieki", "plomien"];
      if (!SL.includes(a.p_slot)) return { ok: false, code: "bad_slot" };
      if (!a.p_item) { delete MON.zal[a.p_slot]; monZapisz(); return { ok: true, slot: a.p_slot, item: null }; }
      const it = /^tytul:pogromca:/.test(a.p_item) ? it24("tytul:pogromca") : it24(a.p_item); if (!it) return { ok: false, code: "no_item" };
      if (it.slot !== a.p_slot) return { ok: false, code: "wrong_slot" };
      if (!ma24(a.p_item)) return { ok: false, code: "not_owned" };
      MON.zal[a.p_slot] = a.p_item; monZapisz(); return { ok: true, slot: a.p_slot, item: a.p_item }; },
    nauka_gablota_ustaw: (a) => {
      const m = (ls("mock-v60", "1") === "1" ? 3 : 1 + ["gablota:2", "gablota:3"].filter((x) => MON.pos.includes(x)).length), lista = [...new Set(a.p_odznaki || [])];
      if (lista.length > m) return { ok: false, code: "too_many", miejsca: m };
      if (lista.some((x) => !(x in (prog24().odznaki || {})))) return { ok: false, code: "not_earned" };
      MON.gab = lista; monZapisz(); return { ok: true, odznaki: lista, miejsca: m }; },
    nauka_zamrozenie_uzyj: () => {
      const d = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      if (MON.zam.dni.includes(d)) return { ok: true, juz: true, dzien: d, zostalo: zamMa() };
      if (!zamMa()) return { ok: false, code: "none" };
      MON.zam.dni.push(d); monZapisz(); return { ok: true, dzien: d, zostalo: zamMa() }; },
    nauka_wyglad: (a) => ({ ok: true, osoby: Object.fromEntries((a.p_nicki || []).filter((n) => INNI24[n]).map((n) => [n, INNI24[n]])),
      ja: { zalozone: zal24(), gablota: MON.gab, poziom: lv24() } }),
  };
  const stan24 = () => (V24 ? { katalog: KAT24, dzis: dzis(), poziom: lv24(), zalozone: zal24(), tytuly: Object.keys(prog24().tytuly || {}),
    gablota: { miejsca: (ls("mock-v60", "1") === "1" ? 3 : 1 + ["gablota:2", "gablota:3"].filter((x) => MON.pos.includes(x)).length), odznaki: MON.gab },
    zamrozenia: { ma: zamMa(), max: 2, dni: MON.zam.dni }, sezony: SEZ24 } : {});
  // aktywność dla panelu starosty (v11) – tylko tyle, żeby dało się otworzyć zakładkę Monety
  const AKT = { nauka_admin_aktywnosc: () => (KONTO === "starosta" ? { online: [], logowania: [], wizyty: [], konta: [
    { user_id: "u1", email: "a@x.pl", od: "2026-10-01T10:00:00Z", logowanie: new Date().toISOString(), ostatnio: new Date().toISOString(), platny: true },
    { user_id: "u2", email: "b@x.pl", od: "2026-10-02T10:00:00Z", logowanie: new Date().toISOString(), ostatnio: new Date().toISOString(), platny: false }] } : null) };
  // ---------- v16: okres próbny ----------
  const probaDo = ls("mock-proba-do", "") || new Date(Date.now() + 2 * 864e5 + 5 * 36e5).toISOString();
  const V16FN = {
    nauka_proba_start: () => {
      const e = ls("mock-proba-blad", ""); if (e) return { error: { message: e } };
      if (paid && !PROBA) return { error: { message: "ma_dostep" } };
      if (KONTO !== "darmowe") return { error: { message: "wykorzystany" } };
      const d = new Date(Date.now() + 3 * 864e5).toISOString();
      try { localStorage.setItem("mock-konto", "proba"); localStorage.setItem("mock-proba-do", d); } catch {}
      return { data: { do_kiedy: d } }; },
  };
  // ---------- v22: Profil nauki (zdarzenia i profil) ----------
  const V22 = ls("mock-v22", "1") === "1";
  const prof = () => { try { return JSON.parse(localStorage.getItem("mock-profil") || "null"); } catch { return null; } };
  const profSet = (p) => { try { localStorage.setItem("mock-profil", JSON.stringify(p)); } catch {} return p; };
  const V22FN = {
    nauka_zdarzenia_zapisz: (a) => ({ ok: true, n: (a.p_zdarzenia || []).length }),
    nauka_profil_nauki: () => ({ ok: true, profil: prof() }),
    nauka_profil_nauki_test: (a) => (a.p_deklaracje && "stress" in a.p_deklaracje ? { ok: false, code: "bad_input" }
      : (profSet({ ...(prof() || { wlaczone: true }), deklaracje: a.p_deklaracje, startowe: a.p_startowe, z_danych: {}, test_at: new Date().toISOString() }), { ok: true })),
    nauka_profil_nauki_zmien: (a) => (profSet({ ...(prof() || {}), deklaracje: { ...(prof()?.deklaracje || {}), ...a.p_deklaracje } }), { ok: true }),
    nauka_profil_nauki_wlacz: (a) => (profSet({ ...(prof() || {}), wlaczone: !!a.p_wlaczone }), { ok: true, wlaczone: !!a.p_wlaczone }),
    nauka_profil_nauki_od_nowa: () => (profSet({ ...(prof() || {}), z_danych: {} }), { ok: true }),
    nauka_zdarzenia_usun: () => ({ ok: true, n: 0 }),
  };
  // ---------- v31: rocznik w profilu (mock-v31 = "1"; mock-rocznik = JSON { id, wybrany }) ----------
  const V31 = ls("mock-v31", "0") === "1";
  const rok = () => { try { return JSON.parse(localStorage.getItem("mock-rocznik") || "null") || { id: "wefiz-bm-1-st-2026", wybrany: false }; } catch { return { id: "wefiz-bm-1-st-2026", wybrany: false }; } };
  const V31FN = {
    nauka_rocznik_moj: () => ({ ok: true, rocznik_id: rok().id, wybrany: !!rok().wybrany, status: "platny" }),
    nauka_rocznik_ustaw: (a) => { if (rok().wybrany) return { ok: false, code: "juz_wybrany", rocznik_id: rok().id };
      try { localStorage.setItem("mock-rocznik", JSON.stringify({ id: a.p_rocznik, wybrany: true })); } catch {} return { ok: true, rocznik_id: a.p_rocznik, wybrany: true, status: "platny" }; },
    // lista roczników (v31): mock-roczniki-lista = JSON [{ id, status }] (domyślnie sam BM)
    nauka_roczniki_lista: () => { let l = null; try { l = JSON.parse(localStorage.getItem("mock-roczniki-lista") || "null"); } catch {}
      return (l || [{ id: "wefiz-bm-1-st-2026", status: "platny" }]).map((r) => ({ nabor: 2026, kierunek: {}, wydzial: {}, ...r })); },
    // v49: rocznik do bazy przyciskiem administratora (status tylko w górę) i zmiana statusu; mock-v49 = "off" → brak funkcji.
    // Wywołania w window.__v49. Lista roczników = ta sama mock-roczniki-lista co wyżej.
    nauka_admin_rocznik_zapisz: (a) => { (window.__v49 = window.__v49 || []).push({ fn: "zapisz", a });
      let l = null; try { l = JSON.parse(localStorage.getItem("mock-roczniki-lista") || "null"); } catch {}
      l = l || [{ id: "wefiz-bm-1-st-2026", status: "platny" }];
      const P = ["plan", "oczekujacy", "platny"], p = a.p || {}, st = p.status || "plan";
      if (!/^[a-z]+-[a-z0-9]+-[012]-(st|nst)-20\d\d$/.test(p.id || "") || p.kierunek_id + "-" + p.nabor !== p.id) return { ok: false, code: "id" };
      if (p.wydzial?.kod !== "WEFiZ") return { ok: false, code: "wydzial", wydzial: p.wydzial?.kod };
      const cur = l.find((r) => r.id === p.id);
      if (!cur) l.push({ id: p.id, status: st }); else if (P.indexOf(st) > P.indexOf(cur.status)) cur.status = st;
      try { localStorage.setItem("mock-roczniki-lista", JSON.stringify(l)); } catch {}
      return { ok: true, id: p.id, status: (cur || l[l.length - 1]).status, nowy: !cur }; },
    nauka_admin_rocznik_status: (a) => { (window.__v49 = window.__v49 || []).push({ fn: "status", a });
      let l = null; try { l = JSON.parse(localStorage.getItem("mock-roczniki-lista") || "null"); } catch {}
      l = l || [{ id: "wefiz-bm-1-st-2026", status: "platny" }];
      const cur = l.find((r) => r.id === a.p_id);
      if (!cur) return { ok: false, code: "brak" };
      const byl = cur.status; cur.status = a.p_status;
      try { localStorage.setItem("mock-roczniki-lista", JSON.stringify(l)); } catch {}
      return { ok: true, id: a.p_id, status: a.p_status, byl }; },
  };
  // ---------- v37 (etap 10): paczka i duet; stan w localStorage mock-paczka (JSON jak z nauka_paczka(), bez ok/cfg),
  // "off" → baza bez v37 (not_enabled); podgląd zaproszenia z mock-paczka-podglad; wywołania w window.__pk ----------
  const PK_CFG = { min_osob: 2, max_osob: 8, plan_dni: 3, udzial: 0.7, duet_cel: 8, duet_nagroda: 20 };
  const pkDzis = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const pkGet = () => { try { return JSON.parse(localStorage.getItem("mock-paczka") || "null"); } catch { return null; } };
  const pkSet = (v) => { try { localStorage.setItem("mock-paczka", JSON.stringify(v)); } catch {} };
  const pkLog = (fn, a) => (window.__pk = window.__pk || []).push({ fn, a });
  const pkOut = () => { const st = pkGet(); return { ok: true, cfg: PK_CFG, dzis: pkDzis(), tydzien: null, paczka: null, duet: null, zaproszenia: [], ...(st || {}) }; };
  const PK_JA = (o) => ({ id: UID, nick: "Student", ja: true, wlasciciel: false, dzis: true, dni: 2, w_duecie: false, ...o });
  const PKFN = {
    nauka_paczka: () => pkOut(),
    nauka_paczka_zaloz: () => { pkLog("zaloz"); if (pkGet()?.paczka) return { ok: false, code: "juz_w_paczce" };
      pkSet({ paczka: { kod: "AB3K9Z", wlasciciel: true, czlonkowie: [PK_JA({ wlasciciel: true })] }, duet: null, zaproszenia: [] }); return pkOut(); },
    nauka_paczka_podglad: (a) => { pkLog("podglad", a); const v = ls("mock-paczka-podglad", ""); return v ? JSON.parse(v) : { ok: true, kod: a.p_kod, osob: 2, max: 8, pelna: false, moja: false, inna: !!pkGet()?.paczka, wlasciciel_nick: "Kasia" }; },
    nauka_paczka_dolacz: (a) => { pkLog("dolacz", a); if (pkGet()?.paczka) return { ok: false, code: "juz_w_paczce" };
      if (a.p_kod === "PELNA1") return { ok: false, code: "pelna" };
      if (a.p_kod === "NIEMA1") return { ok: false, code: "nie_ma" };
      pkSet({ paczka: { kod: a.p_kod, wlasciciel: false, czlonkowie: [
        { id: "00000000-0000-4000-8000-00000000000a", nick: "Kasia", ja: false, wlasciciel: true, dzis: true, dni: 3, w_duecie: false },
        { id: "00000000-0000-4000-8000-00000000000b", nick: null, ja: false, wlasciciel: false, dzis: false, dni: 1, w_duecie: false },
        PK_JA({ dzis: false, dni: 0 })] }, duet: null, zaproszenia: [] }); return pkOut(); },
    nauka_paczka_wyjdz: () => { pkLog("wyjdz"); if (!pkGet()?.paczka) return { ok: false, code: "brak_paczki" }; pkSet(null); return { ok: true, paczka: null }; },
    nauka_paczka_usun_osobe: (a) => { pkLog("usun", a); const st = pkGet(); if (!st?.paczka?.wlasciciel) return { ok: false, code: "nie_wlasciciel" };
      st.paczka.czlonkowie = st.paczka.czlonkowie.filter((m) => m.id !== a.p_user); if (st.duet?.z === a.p_user) st.duet = null; pkSet(st); return pkOut(); },
    nauka_duet_zapros: (a) => { pkLog("zapros", a); const st = pkGet(); if (!st?.paczka) return { ok: false, code: "brak_paczki" };
      st.duet = { id: "d-1", stan: "zaproszenie", z: a.p_user, od_mnie: true }; pkSet(st); return pkOut(); },
    nauka_duet_odpowiedz: (a) => { pkLog("odpowiedz", a); const st = pkGet(); const z = (st?.zaproszenia || []).find((x) => x.id === a.p_duet); if (!z) return { ok: false, code: "nie_ma" };
      st.zaproszenia = st.zaproszenia.filter((x) => x.id !== a.p_duet);
      if (a.p_tak) { st.duet = { id: a.p_duet, stan: "aktywny", z: z.od, od: pkDzis(), moje: 0, jego: 0, cel: 8, nagroda: 20, odebrane: false, moze_zarobic: true };
        st.paczka.czlonkowie = st.paczka.czlonkowie.map((m) => (m.id === z.od || m.ja ? { ...m, w_duecie: true } : m)); }
      pkSet(st); return pkOut(); },
    nauka_duet_zakoncz: () => { pkLog("zakoncz"); const st = pkGet(); if (st) { st.duet = null; st.paczka.czlonkowie = st.paczka.czlonkowie.map((m) => ({ ...m, w_duecie: false })); pkSet(st); } return pkOut(); },
  };
  const impDb = () => JSON.parse(ls("mock-importy", "{}"));
  const impZapisz = (db) => { try { localStorage.setItem("mock-importy", JSON.stringify(db)); } catch {} };
  const impLicz = (poz) => { const l = { razem: 0, czeka: 0, tak: 0, popraw: 0, nie: 0 }; (poz || []).forEach((p) => { l.razem++; if (p.decyzja) l[p.decyzja]++; else l.czeka++; }); return l; };
  const BASE = {
    ...PKFN,
    // v45: czy rocznik da się kupić (status „platny” z mock-roczniki-lista; domyślnie tylko BM). mock-v45 = "0" → brak funkcji.
    nauka_rocznik_do_kupienia: (a) => { let l = null; try { l = JSON.parse(localStorage.getItem("mock-roczniki-lista") || "null"); } catch {}
      return (l || [{ id: "wefiz-bm-1-st-2026", status: "platny" }]).some((r) => r.id === a.p_rocznik && r.status === "platny"); },
    // v36 (etap 7a): przypomnienia mailem; ustawienia w localStorage mock-przyp (JSON jak z bazy), stan w mock-przyp-stan,
    // wywołania w window.__przyp. mock-przyp = "off" → baza bez v36 (not_enabled).
    nauka_przypomnienia_moje: () => { const v = ls("mock-przyp", "");
      return { ok: true, ...(JSON.parse(v || "null") || { wlaczone: false, godz: 1080, co: { terminy: true, powtorki: true, zadanie: true }, jezyk: "pl", nowe: true }) }; },
    nauka_przypomnienia_ustaw: (a) => { const cur = JSON.parse(ls("mock-przyp", "null") || "null") || { wlaczone: false, godz: 1080, co: { terminy: true, powtorki: true, zadanie: true }, jezyk: "pl" };
      const nw = { ...cur, ...a.p, nowe: false, wypisane: false }; (window.__przyp = window.__przyp || []).push({ fn: "ustaw", p: a.p });
      try { localStorage.setItem("mock-przyp", JSON.stringify(nw)); } catch {} return { ok: true, ...nw }; },
    nauka_przypomnienia_stan: (a) => { (window.__przyp = window.__przyp || []).push({ fn: "stan", p: a.p_stan }); try { localStorage.setItem("mock-przyp-stan", JSON.stringify(a.p_stan)); } catch {} return { ok: true }; },
    nauka_przypomnienie_otwarte: (a) => { (window.__przyp = window.__przyp || []).push({ fn: "otwarte", p: a.p_id }); return { ok: true, pierwsze: true }; },
    // v38 (etap 11): karnety (lista w localStorage mock-karnety; jak w bazie: płatny dostęp mock-platni = "a@x.pl,b@x.pl" → ma_dostep)
    // i źródło konta (nauka_zrodlo_ustaw; wywołania w window.__rpc). mock-v38 = "0" → funkcji nie ma.
    // Etap 14: importy (SQL v40). Wiersze w localStorage „mock-importy” { id: wiersz }; pozycje dokłada udawana funkcja Edge w teście.
    nauka_importy_lista: () => { if (KONTO !== "starosta") return { ok: false, code: "not_admin" };
      return { ok: true, importy: Object.values(impDb()).sort((x, y) => (y.utworzony_at > x.utworzony_at ? 1 : -1)).map((r) => { const { pozycje, uwagi_ai, gotowe, ...l } = r; return { ...l, licznik: impLicz(pozycje) }; }) }; },
    nauka_import_pobierz: (a) => { if (KONTO !== "starosta") return { ok: false, code: "not_admin" }; const r = impDb()[a.p_id]; return r ? { ok: true, import: { ...r, licznik: impLicz(r.pozycje) } } : { ok: false, code: "not_found" }; },
    nauka_import_decyzja: (a) => { const db = impDb(), r = db[a.p_id]; if (!r || r.stan !== "do_sprawdzenia") return { ok: false, code: "bad_state" };
      r.pozycje = r.pozycje.map((p) => { if (p.n !== a.p_n) return p; const { poprawione, uwaga, ...q } = p; return { ...q, decyzja: a.p_decyzja, ...(a.p_decyzja === "popraw" ? { poprawione: a.p_dane } : {}), ...(a.p_uwaga ? { uwaga: a.p_uwaga } : {}) }; });
      impZapisz(db); return { ok: true, licznik: impLicz(r.pozycje) }; },
    nauka_import_reszta_tak: (a) => { const db = impDb(), r = db[a.p_id]; if (!r || r.stan !== "do_sprawdzenia") return { ok: false, code: "bad_state" };
      const k = r.pozycje.filter((p) => !p.decyzja).length; r.pozycje = r.pozycje.map((p) => (p.decyzja ? p : { ...p, decyzja: "tak" })); impZapisz(db); return { ok: true, zmienione: k, licznik: impLicz(r.pozycje) }; },
    nauka_import_zakoncz: (a) => { const db = impDb(), r = db[a.p_id]; if (!r) return { ok: false, code: "not_found" }; const l = impLicz(r.pozycje);
      if (a.p_stan === "zatwierdzony") { if (r.stan !== "do_sprawdzenia") return { ok: false, code: "bad_state" }; if (l.czeka) return { ok: false, code: "undecided", czeka: l.czeka }; if (!a.p_gotowe) return { ok: false, code: "bad_result" }; }
      r.stan = a.p_stan; r.gotowe = a.p_stan === "zatwierdzony" ? a.p_gotowe : null; r.zakonczony_at = new Date().toISOString(); impZapisz(db); return { ok: true, stan: r.stan }; },
    nauka_admin_karnety: () => { if (KONTO !== "starosta") return { ok: false, code: "not_admin" }; const l = JSON.parse(ls("mock-karnety", "[]")); const d = dzis();
      return { ok: true, dzis: d, aktywne: l.filter((x) => !x.cofniety_at && x.do_kiedy >= d).length, karnety: l }; },
    nauka_admin_karnet_wydaj: (a) => { if (KONTO !== "starosta") return { ok: false, code: "not_admin" };
      const platni = ls("mock-platni", "").split(",").filter(Boolean); if (platni.includes(a.p_email)) return { ok: false, code: "ma_dostep", do_kiedy: "2027-07-11", zrodlo: "stripe" };
      const l = JSON.parse(ls("mock-karnety", "[]")).filter((x) => x.email !== a.p_email);
      l.unshift({ email: a.p_email, do_kiedy: a.p_do, rocznik_id: a.p_rocznik, powod: a.p_powod, wydal: EMAIL, wydano_at: new Date().toISOString(), cofniety_at: null, konto: a.p_email !== "nowy@x.pl" });
      try { localStorage.setItem("mock-karnety", JSON.stringify(l)); } catch {} return { ok: true, email: a.p_email, do_kiedy: a.p_do, nowy: true, konto: a.p_email !== "nowy@x.pl" }; },
    nauka_admin_karnet_cofnij: (a) => { if (KONTO !== "starosta") return { ok: false, code: "not_admin" }; const l = JSON.parse(ls("mock-karnety", "[]")); const x = l.find((r) => r.email === a.p_email);
      if (!x) return { ok: false, code: "brak" }; if (x.cofniety_at) return { ok: false, code: "juz_cofniety" }; x.cofniety_at = new Date().toISOString();
      try { localStorage.setItem("mock-karnety", JSON.stringify(l)); } catch {} return { ok: true, email: a.p_email }; },
    nauka_zrodlo_ustaw: () => ({ ok: true }),
    // v35 (etap 6): wejścia (sumy dzienne) i panel „Lejek i retencja”; podsumowanie z localStorage mock-lejek (JSON jak z bazy)
    nauka_wejscie: () => ({ ok: true }),
    nauka_admin_lejek: () => (KONTO === "starosta" ? { ok: true, ...(JSON.parse(ls("mock-lejek", "null")) || { dzien: null, policzono_at: null, roczniki: [], dane: {} }) } : { ok: false, code: "not_admin" }),
    nauka_admin_lejek_przelicz: () => { window.__przelicz = (window.__przelicz || 0) + 1; return BASE.nauka_admin_lejek(); },
    // v34 (etap 5): lista oczekujących dla administratora; dane z localStorage mock-oczekujacy (JSON jak z bazy)
    nauka_admin_oczekujacy: () => (KONTO === "starosta" ? { ok: true, ...(JSON.parse(ls("mock-oczekujacy", "null")) || { potwierdzone: 0, czeka: 0, kierunki: [], wpisane: [], zrodla: {} }) } : { ok: false, code: "not_admin" }),
    nauka_admin_oczekujacy_csv: () => (KONTO === "starosta" ? { ok: true, wiersze: JSON.parse(ls("mock-oczekujacy-csv", "[]")) } : { ok: false, code: "not_admin" }),
    ...AKT,
    nauka_ja: () => ({ email: EMAIL, admin: KONTO === "starosta", platny: paid, czytelnik: paid, platny_konto: paid, dostep_do: paid && !PROBA ? "2027-07-11" : null, plan: paid && !PROBA ? "rok" : null,
      proba_do: PROBA ? probaDo : null, proba_mozna: KONTO === "darmowe", proba_dni: 3 }),
    nauka_ping: () => ({ stan: "ok" }),
    // === ux-1 ===
    // v53: zgoda na mail przed końcem próby (stan w localStorage mock-proba-przypomnij)
    nauka_lekcja_spis: (a) => (DOCS.materialContent[a.p_id]?.lesson?.sections || []).map((x) => x.h).filter(Boolean).slice(0, 6),
    nauka_rocznik_licznik: () => { const n = +ls("mock-licznik", "0"); return n >= 15 ? n : null; },
    nauka_proba_bonus_stan: () => (KONTO === "proba-koniec" && ls("mock-bonus", "") ? { mozna: true, termin: { title: "Kolokwium: Prawo", subjectId: "prawo", type: "kolokwium", date: "2026-11-22", n: 5 } } : { mozna: false }),
    nauka_proba_bonus: () => { try { localStorage.setItem("mock-konto", "proba"); localStorage.setItem("mock-proba-do", new Date(Date.now() + 2 * 864e5).toISOString()); localStorage.removeItem("mock-bonus"); } catch {} return { ok: true, do_kiedy: new Date(Date.now() + 2 * 864e5).toISOString() }; },
    nauka_proba_stan: () => (KONTO === "proba-koniec" ? { minela: true, do_kiedy: ls("mock-proba-koniec-do", "2026-11-14T17:00:00+01:00") } : { minela: false }),
    nauka_proba_przypomnij: (a) => { if (!PROBA) return { ok: false, code: "brak_proby" }; try { localStorage.setItem("mock-proba-przypomnij", String(!!a.p)); } catch {} return { ok: true, przypomnij: !!a.p, do_kiedy: probaDo }; },
    // === koniec ux-1 ===
    // === ux-2 === (pętla UX-2: zamrożenia na dni, prezent, seria w bazie, dni nauki; v55–v56). Dni nauki jak nauka_dni:
    // punkty z RP.rows + dni z XP z zapisanego postępu (progress.xp.d przy n > 0 i progress.nd). Przerwy jak nauka_przerwa().
    // mock-v55 = "0" → funkcji nie ma (PGRST202, strona używa starej nauka_zamrozenie_uzyj).
    nauka_zamrozenie_uzyj_dni: (a) => UX2.uzyjDni(a.p_dni || []),
    nauka_zamrozenie_prezent: () => UX2.prezent(),
    nauka_seria: () => UX2.seria(),
    // etap 4: link do kalendarza w telefonie (okno z przełącznikiem „5 min po zajęciach”)
    nauka_kalendarz_token: () => "a".repeat(48),
    // === koniec ux-2 ===
    // === ux-5 ===
    // v58: nagroda za dział. Lekcja działu „ma punkt lekcja”, gdy w RP.rows jest l:<id> albo w postępie jest zdany bilet (mastery.ok).
    //   mock-v58 = "0" → brak funkcji (PGRST202) · wywołania w window.__ux5
    nauka_dzial_nagroda: (a) => {
      (window.__ux5 ||= []).push({ fn: "dzial", a });
      if (!paid) return { ok: false, code: "no_access" };
      const ls2 = Object.entries(DOCS.materials).filter(([, m]) => m.kind === "lesson" && m.subjectId === a.p_sid && String(m.unit) === String(a.p_unit));
      if (!ls2.length) return { ok: false, code: "no_unit" };
      const pr = DOCS.progress?.[UID] || {};
      const brak = ls2.filter(([id]) => !RP.rows.some((r) => r.klucz === "l:" + id) && !pr.mastery?.[id]?.ok).length;
      if (brak) return { ok: false, code: "nie_wszystkie", brak, lekcji: ls2.length };
      const klucz = "misja:dzial:" + a.p_sid + ":" + a.p_unit;
      if (MON.ksiega.some((w) => w.klucz === klucz)) return { ok: true, juz: true, monety: 0 };
      MON.ksiega.push({ delta: 20, zrodlo: "misja", klucz, opis: "Dział " + a.p_unit + " zaliczony", dzien: dzis() }); monZapisz();
      return { ok: true, juz: false, monety: 20, lekcji: ls2.length };
    },
    nauka_dzial_cfg: () => ({ monety: +ls("mock-dzial-monety", "20") }),
    // === koniec ux-5 ===
  };
  // === ux-1 === logowanie: mock-otp-blad = "rate" (limit maili/IP) | "sekundy" (kod przed chwilą) | inny tekst → błąd signInWithOtp
  const UX1_OTP = async () => { const e = ls("mock-otp-blad", ""); window.__otp = (window.__otp || 0) + 1;
    return e ? { error: { message: e === "rate" ? "email rate limit exceeded" : e === "sekundy" ? "For security purposes, you can only request this after 58 seconds." : e } } : {}; };
  // === koniec ux-1 ===
  // === ux-6 === kod z maila loguje naprawdę: niezalogowany gość („brak”) po verifyOtp staje się kontem bez dostępu („darmowe”),
  // jak nowe konto w Supabase; przeładowanie strony widzi już sesję (okres próbny włącza potem nauka_proba_start). Kod 000000 = zły kod.
  const UX6_VERIFY = async (a) => { if (a?.token === "000000") return { error: { message: "Token has expired or is invalid" } }; if (KONTO === "brak") { try { localStorage.setItem("mock-konto", "darmowe"); localStorage.setItem("sb-zkyxujkdrovfzpasocmv-auth-token", "{}"); } catch {} } return {}; };
  // Porównanie grup (v63): moja grupa z bm-group strony; mock-grupy = "malo" → wszystkie grupy poniżej 3 osób.
  const UX6_GRUPY = (a) => { const moja = ls("bm-group", "C111") || null, malo = ls("mock-grupy", "") === "malo";
    return { ok: true, zakres: a.p_zakres || "tydzien", od: "2026-11-02", do: "2026-11-08", moja, min: 3,
      grupy: [["C111", 6, 84], ["C112", 4, 112], ["C113", 3, 57]].map(([g, n, sr]) => ({ grupa: g, aktywne: malo ? 2 : n, srednia: malo ? null : sr })) }; };
  // Znacznik zmiany wiersza: po update strona (porównuje updated_at przy odświeżeniu) widzi nową wersję, jak w prawdziwej bazie.
  const UX6_UPD = {};
  // Wylogowanie jak supabase-js: sesja znika z localStorage (po przeładowaniu ekran logowania).
  const UX6_SIGNOUT = async () => { try { localStorage.removeItem("sb-zkyxujkdrovfzpasocmv-auth-token"); localStorage.setItem("mock-konto", "brak"); } catch {} return { error: null }; };
  // === koniec ux-6 ===
  window.__rpc = [];
  const rpc = async (fn, args = {}) => {
    await new Promise((r) => setTimeout(r, 30));
    // Jak prawdziwe supabase-js bez sieci (context.setOffline): błąd „Failed to fetch”, nic nie zapisane (etap 3, kopie.mjs).
    if (navigator.onLine === false) { window.__rpcOffline = (window.__rpcOffline || 0) + 1; return { data: null, error: { message: "TypeError: Failed to fetch", code: "" } }; }
    let out;
    const brak = { data: null, error: { code: "PGRST202", message: `Could not find the function public.${fn} in the schema cache` } };
    if (fn === "nauka_ranking_grupy") out = V13 && ls("mock-v63", "1") === "1" ? { data: (KONTO === "darmowe" || KONTO === "brak" || KONTO === "proba-koniec") ? { ok: false, code: "no_access" } : UX6_GRUPY(args), error: null } : brak; // ux-6
    else if (V13FN[fn]) out = V13 ? { data: V13FN[fn](args), error: null } : brak;
    else if (V15FN[fn]) out = V15 ? { data: V15FN[fn](args), error: null } : brak;
    else if (V24FN[fn] && V24) out = { data: V24FN[fn](args), error: null };
    else if (V14FN[fn]) out = V14 ? { data: V14FN[fn](args), error: null } : brak;
    else if (V16FN[fn]) { const r = V16FN[fn](args); out = { data: r.data ?? null, error: r.error ?? null }; }
    else if (V22FN[fn]) out = V22 ? { data: V22FN[fn](args), error: null } : brak;
    else if (V31FN[fn]) out = V31 ? { data: V31FN[fn](args), error: null } : brak;
    else if (/^nauka_przypomnieni/.test(fn) && ls("mock-przyp", "") === "off") out = brak; // v36 jeszcze nie w bazie
    else if (/^nauka_(paczka|duet)/.test(fn) && ls("mock-paczka", "") === "off") out = brak; // v37 jeszcze nie w bazie
    else if (/^nauka_(admin_karnet|zrodlo_ustaw)/.test(fn) && ls("mock-v38", "") === "0") out = brak; // v38 jeszcze nie w bazie
    else if (fn === "nauka_rocznik_do_kupienia" && ls("mock-v45", "1") === "0") out = brak;
    // === ux-2 === v55 jeszcze nie w bazie
    else if (/^nauka_(zamrozenie_uzyj_dni|zamrozenie_prezent|seria)$/.test(fn) && ls("mock-v55", "1") === "0") out = brak;
    else if (fn === "nauka_zamrozenie_uzyj_dni" && ls("mock-v55-blad", "") === "1") { window.__rpc.push({ fn, args, res: "Failed to fetch" }); (window.__ux2 ||= []).push({ fn: "uzyj_dni", dni: args.p_dni, blad: true }); return { data: null, error: { message: "TypeError: Failed to fetch", code: "" } }; }
    // === koniec ux-2 ===
    else if (/^nauka_dzial_/.test(fn) && ls("mock-v58", "1") === "0") out = brak; // ux-5: v58 jeszcze nie w bazie
    else out = { data: BASE[fn] ? BASE[fn](args) : null, error: null };
    window.__rpc.push({ fn, args, res: out.data ?? out.error });
    return out;
  };
  // ---------- nauka_docs: select / upsert / update / delete z łańcuchem .eq() ----------
  const V44 = ls("mock-v44", "1") === "1", BM = "wefiz-bm-1-st-2026";
  const ROK_KOL = ["materials", "materialContent", "materialSimple", "quizWhy", "materialSources", "tasks", "deadlines", "announcements", "exams", "examBank", "glossary", "meta"];
  let ROKI = {}; try { ROKI = JSON.parse(ls("mock-docs-rok", "{}")) || {}; } catch {}
  const rokOf = (col, id) => (ROKI[col] && id in ROKI[col] ? ROKI[col][id] : ROK_KOL.includes(col) && !(col === "meta" && id === "en") ? BM : null);
  const BRAK44 = { data: null, error: { code: "42703", message: "column nauka_docs.rocznik_id does not exist" } };
  // mock-brak-rocznika = id rocznika, którego nie ma w nauka_roczniki: zapis z tym rocznik_id baza odrzuca kluczem obcym (jak produkcja 9.11.2026)
  const BRAK_ROK = ls("mock-brak-rocznika", "");
  const BRAK_FK = { data: null, error: { code: "23503", message: 'insert or update on table "nauka_docs" violates foreign key constraint "nauka_docs_rocznik_id_fkey"', details: 'Key (rocznik_id)=(' + BRAK_ROK + ') is not present in table "nauka_roczniki".' } };
  window.__zapisy = [];
  const TRWALE_DOCS = ls("mock-docs-trwale", "0") === "1";
  if (TRWALE_DOCS) try { const z = JSON.parse(localStorage.getItem("mock-docs-zapis") || "null"); if (z) { for (const [k, v] of Object.entries(z.docs || {})) Object.assign((DOCS[k] ||= {}), v); for (const [k, v] of Object.entries(z.roki || {})) Object.assign((ROKI[k] ||= {}), v); } } catch {}
  const ZAPIS = { docs: {}, roki: {} };
  try { if (TRWALE_DOCS) Object.assign(ZAPIS, JSON.parse(localStorage.getItem("mock-docs-zapis") || "null") || {}); } catch {}
  const zapiszTrwale = (r) => { if (!TRWALE_DOCS) return; (ZAPIS.docs[r.kolekcja] ||= {})[r.id] = r.data; if ("rocznik_id" in r) (ZAPIS.roki[r.kolekcja] ||= {})[r.id] = r.rocznik_id;
    try { localStorage.setItem("mock-docs-zapis", JSON.stringify(ZAPIS)); } catch {} };
  function table() {
    const st = { op: "select", filters: {}, row: null, single: false, or: null };
    const run = async () => {
      const col = st.filters.kolekcja, id = st.filters.id, store = (DOCS[col] ||= {});
      if (!V44 && (st.or || [].concat(st.row || []).some((r) => r && "rocznik_id" in r))) return BRAK44;
      if (st.op === "select") {
        // .or("rocznik_id.is.null,rocznik_id.eq.X") → rocznik wiersza null albo X
        const dozw = st.or ? st.or.split(",").map((w) => (w === "rocznik_id.is.null" ? null : w.replace(/^rocznik_id\.eq\./, ""))) : null;
        const rows = Object.entries(store).filter(([k]) => (id == null || k === id) && (!dozw || dozw.includes(rokOf(col, k)))).map(([k, v]) => ({ id: k, data: v, rocznik_id: rokOf(col, k), updated_at: UX6_UPD[col + "|" + k] || "2026-11-01T00:00:00Z" }));
        // ux-6: znacznik kolekcji (order updated_at desc + limit 1) jak w Postgresie, inaczej strona nie widzi zmian po update
        if (st.ord === "updated_at") rows.sort((x, y) => (st.asc ? 1 : -1) * (x.updated_at < y.updated_at ? -1 : x.updated_at > y.updated_at ? 1 : 0));
        const n = rows.length; const out = st.lim ? rows.slice(0, st.lim) : rows;
        return { data: st.single ? out[0] || null : out, error: null, count: n };
      }
      if (st.op === "upsert") {
        if (BRAK_ROK && [].concat(st.row).some((r) => r && r.rocznik_id === BRAK_ROK)) return BRAK_FK;
        for (const r of [].concat(st.row)) {
          (DOCS[r.kolekcja] ||= {})[r.id] = r.data; window.__zapisy.push({ kolekcja: r.kolekcja, id: r.id, rocznik_id: r.rocznik_id, tytul: r.data?.title ?? null });
          if ("rocznik_id" in r) (ROKI[r.kolekcja] ||= {})[r.id] = r.rocznik_id;
          zapiszTrwale(r);
        }
        saveProg(); return { data: null, error: null };
      }
      if (st.op === "update") { if (store[id]) { store[id] = st.row.data; UX6_UPD[col + "|" + id] = new Date().toISOString(); zapiszTrwale({ kolekcja: col, id, data: st.row.data }); } return { data: null, error: null }; }
      if (st.op === "delete") { delete store[id]; return { data: null, error: null }; }
    };
    const q = {
      select() { return q; }, eq(k, v) { st.filters[k] = v; return q; }, or(w) { st.or = w; return q; }, order(k, o) { st.ord = k; st.asc = o?.ascending !== false; return q; }, range() { return q; }, limit(n) { st.lim = n; return q; }, in() { return q; },
      maybeSingle() { st.single = true; return q; }, single() { st.single = true; return q; },
      upsert(row) { st.op = "upsert"; st.row = row; return q; }, update(data) { st.op = "update"; st.row = { data: data.data }; return q; }, delete() { st.op = "delete"; return q; }, insert(row) { st.op = "upsert"; st.row = row; return q; },
      then(ok, err) { return run().then(ok, err); },
    };
    return q;
  }
  const session = KONTO === "brak" ? null : { access_token: "t", user: { id: UID, email: EMAIL, user_metadata: {} } };
  window.supabase = { createClient: () => ({
    auth: { getSession: async () => ({ data: { session } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), signOut: UX6_SIGNOUT,
      signInWithOtp: UX1_OTP, signInWithPassword: async () => ({}), verifyOtp: UX6_VERIFY, updateUser: async () => ({}), reauthenticate: async () => ({}) },
    rpc, from: () => table(),
    functions: { invoke: async () => ({ data: null, error: { message: "atrapa" } }) },
  }) };
})();
