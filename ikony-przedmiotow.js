/* Obrazki przedmiotów (29.12.2026): jeden rysunek na przedmiot, ten sam na liście, w przedmiocie, na Dziś, w Powtórkach i Terminach.
   Przedmioty 1. semestru BM mają rysunki z kursów „od zera” (kurs.js), 2. semestr własne, a pozostałe kierunki rysunek dziedziny
   (DZIEDZINY, pierwsze pasujące). Bez pasującego rysunku zostają inicjały. Tło daje pastel przedmiotu (--pc), nie rysunek.
   Pole rysunku: kwadrat 6–74. Nowy przedmiot = wpis w RYS albo wzór w DZIEDZINY. */
(() => {
  "use strict";
  const RYS = {
    marketing: '<path d="M22 46l5 18h9l-5-18z" fill="#A3261E"/><path d="M16 32h14v16H16a5 5 0 0 1-5-5v-6a5 5 0 0 1 5-5z" fill="#fff"/><path d="M30 32l24-14v44L30 48z" fill="#F08A24"/><rect x="52" y="15" width="6" height="50" rx="3" fill="#26382E"/><path d="M64 32l6-4M65 40h7M64 48l6 4" stroke="#26382E" stroke-width="4" stroke-linecap="round"/>',
    statek: '<path d="M6 58c6-4 11-4 17 0s11 4 17 0 11-4 17 0 11 4 17 0v16H6z" fill="#1C6FB8"/><rect x="20" y="32" width="13" height="12" fill="#F08A24"/><rect x="34" y="32" width="13" height="12" fill="#1A7F45"/><rect x="27" y="19" width="13" height="12" fill="#A3261E"/><path d="M50 24h12v20H50z" fill="#fff"/><path d="M53 28h6v5h-6z" fill="#1C6FB8"/><path d="M11 44h58l-7 16H18z" fill="#26382E"/>',
    tarcza: '<rect x="15" y="14" width="42" height="54" rx="6" fill="#fff"/><rect x="26" y="9" width="20" height="10" rx="4" fill="#26382E"/><path d="M23 30h16M23 40h12M23 50h9" stroke="#A8905A" stroke-width="4" stroke-linecap="round"/><circle cx="52" cy="50" r="17" fill="#A3261E"/><circle cx="52" cy="50" r="11.500" fill="#fff"/><circle cx="52" cy="50" r="6" fill="#A3261E"/><path d="M52 50l15-15" stroke="#26382E" stroke-width="3.500" stroke-linecap="round"/>',
    firma: '<path d="M12 66V38l14-10v10l14-10v10l14-10v38z" fill="#A3261E"/><path d="M56 66V16h10v50z" fill="#26382E"/><path d="M19 46h8v8h-8zM32 46h8v8h-8zM45 46h8v8h-8z" fill="#FFE27A"/><path d="M10 66h60" stroke="#26382E" stroke-width="4" stroke-linecap="round"/><path d="M61 11c-6-5-12 1-17-3" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    globus: '<circle cx="40" cy="40" r="25" fill="#1C6FB8"/><path d="M27 21c7 0 13 3 12 9s-9 4-10 10 5 6 3 12c-10-3-17-12-17-19 2-5 6-9 12-12zM47 38c6-4 13-3 17 1 0 9-6 17-13 21-5-4-1-8-4-12s-4-7 0-10z" fill="#6FB765"/><path d="M12 52C28 70 58 66 69 34" fill="none" stroke="#F08A24" stroke-width="4.500" stroke-linecap="round"/><path d="M61 35l9-5 2 11z" fill="#F08A24"/>',
    zarowka: '<path d="M40 14c-13 0-21 9-21 20 0 9 6 13 9 20h24c3-7 9-11 9-20 0-11-8-20-21-20z" fill="#FFD45E" stroke="#B07A00" stroke-width="3"/><path d="M34 52V38l6 5 6-5v14" fill="none" stroke="#B07A00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 57h22v5a7 7 0 0 1-7 7h-8a7 7 0 0 1-7-7z" fill="#26382E"/><path d="M11 20l5 3M69 20l-5 3M9 38h5M71 38h-5" stroke="#F08A24" stroke-width="4" stroke-linecap="round"/>',
    mapa: '<path d="M11 25l19-7v44l-19 7z" fill="#A9D79A"/><path d="M30 18l20 7v44l-20-7z" fill="#fff"/><path d="M50 25l19-7v44l-19 7z" fill="#A9D79A"/><path d="M15 58c10-9 18 2 26-7s14-2 24-13" fill="none" stroke="#1C6FB8" stroke-width="4" stroke-dasharray="6 6" stroke-linecap="round"/><path d="M45 47C35 35 32 30 32 24a13 13 0 0 1 26 0c0 6-3 11-13 23z" fill="#A3261E"/><circle cx="45" cy="24" r="5" fill="#fff"/>',
    stoper: '<path d="M34 10h12v8H34z" fill="#26382E"/><path d="M58 20l6 6" stroke="#26382E" stroke-width="6" stroke-linecap="round"/><circle cx="40" cy="44" r="26" fill="#26382E"/><circle cx="40" cy="44" r="20" fill="#fff"/><path d="M40 44V24a20 20 0 0 1 19 14z" fill="#6FB765"/><path d="M40 44l12-9" stroke="#F08A24" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="44" r="4" fill="#26382E"/>',
    autobus: '<rect x="13" y="16" width="54" height="44" rx="9" fill="#F08A24"/><rect x="18" y="24" width="44" height="19" rx="3" fill="#E3F0FD"/><path d="M40 24v19" stroke="#F08A24" stroke-width="4"/><path d="M28 19.500h24" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="23" cy="51" r="4" fill="#FFE27A"/><circle cx="57" cy="51" r="4" fill="#FFE27A"/><path d="M19 60h10v8H19zM51 60h10v8H51z" fill="#26382E"/><path d="M9 30v10M71 30v10" stroke="#26382E" stroke-width="5" stroke-linecap="round"/>',
    dymki: '<path d="M18 14h34a7 7 0 0 1 7 7v16a7 7 0 0 1-7 7H31L20 54V44h-2a7 7 0 0 1-7-7V21a7 7 0 0 1 7-7z" fill="#fff"/><path d="M21 25h27M21 33h17" stroke="#1C6FB8" stroke-width="4" stroke-linecap="round"/><path d="M39 40h23a7 7 0 0 1 7 7v9a7 7 0 0 1-7 7v7l-9-7H39a7 7 0 0 1-7-7v-9a7 7 0 0 1 7-7z" fill="#7A3A9A"/><g fill="#fff"><circle cx="42" cy="51.500" r="2.800"/><circle cx="51" cy="51.500" r="2.800"/><circle cx="60" cy="51.500" r="2.800"/></g>',
    serce: '<path d="M40 66C20 52 11 42 11 30a15 15 0 0 1 29-5 15 15 0 0 1 29 5c0 12-9 22-29 36z" fill="#A3261E"/><path d="M12 40h15l5-11 9 22 6-11h21" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>',
    prad: '<circle cx="40" cy="40" r="27" fill="#26382E"/><path d="M45 15L25 44h13l-4 22 21-30H42z" fill="#FFD45E"/>',
    slupki: '<rect x="13" y="42" width="13" height="22" rx="3" fill="#1C6FB8"/><rect x="33" y="30" width="13" height="34" rx="3" fill="#F08A24"/><rect x="53" y="17" width="13" height="47" rx="3" fill="#1A7F45"/><path d="M10 66h60" stroke="#26382E" stroke-width="4" stroke-linecap="round"/><path d="M15 30l19-13 12 2 12-9" fill="none" stroke="#26382E" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>',
    kostka: '<rect x="15" y="15" width="50" height="50" rx="12" fill="#A3261E"/><g fill="#fff"><circle cx="28" cy="28" r="5"/><circle cx="52" cy="28" r="5"/><circle cx="40" cy="40" r="5"/><circle cx="28" cy="52" r="5"/><circle cx="52" cy="52" r="5"/></g>',
  };
  // Rysunki z kursów „od zera”: nazwa z „=” to przedmiot z kurs.js.
  const DZIEDZINY = [
    ["lancuchem-dostaw", "=logistyka"], ["gamifik|^gry-(?!zesp)", "kostka"], ["prognoz|badawcz|badania", "slupki"], ["podstawy-sukcesu", "tarcza"], ["projektowanie|projektami", "zarowka"], ["obieg-dokument|inteligen|webowe|uczenie-maszyn|mediami-cyfr|e-learning", "=narzedzia-it-w-zarzadzaniu"],
    ["modelowanie-proces|region|turyst", "mapa"], ["jezyk|konflikt|wyklad-ogolno|przywodztwo", "dymki"], ["gry-zesp|fitness|futsal|gimnast|joga|jogging|nordic|plywanie|taniec|taneczn|tenis|trening", "serce"],
    ["handel-miedzynarodowy", "statek"], ["biznesplan", "tarcza"], ["funkcjonowanie-przedsieb|nauka-o-przedsieb|ekonomiki-przedsieb", "firma"], ["globalne|miedzynarodow", "globus"],
    ["kreatywn|tworcz|przedsiebiorcz|innowac", "zarowka"], ["przestrzenn", "mapa"], ["sprawne-zarz", "stoper"], ["zarzadzanie-transportem", "autobus"], ["marketing|konsument", "marketing"],
    ["wlasnosci", "=ochrona-wlasnosci-intelektualnej"], ["zdrow|medyc|pieleg|anatom|chirurg|ortoped", "serce"], ["energ", "prad"], ["komunikac|psycholog|socjolog|relacje|wystapien|etyka|kultura", "dymki"],
    ["statyst|rachunkow", "slupki"], ["matemat|logika", "=analiza-matematyczna"], ["informat|informacyjn|arkusz|algorytm|system|e-biznes|bazy-danych|danych", "=narzedzia-it-w-zarzadzaniu"],
    ["finans", "=podstawy-finansow"], ["praw[aoe]", "=prawo"], ["makroekonom", "=makroekonomia"], ["ekonom", "=ekonomia-biznesu"], ["logist|towaro|ladunko|transport", "=logistyka"],
    ["zasobami-ludzkimi|praca-zespol|wlasnym-rozwojem", "=zarzadzanie-zasobami-ludzkimi"], ["zarzadzani", "=podstawy-zarzadzania"],
  ].map(([w, r]) => [new RegExp(w), r]);
  const zKursu = (sid) => window.ZD_KURS?.rysunek?.(sid) || null;
  function rysunek(sid) {
    const id = String(sid || ""), k = zKursu(id); if (k) return k;
    const r = DZIEDZINY.find(([w]) => w.test(id))?.[1]; if (!r) return null;
    return r[0] === "=" ? zKursu(r.slice(1)) : RYS[r];
  }
  const svg = (sid) => { const r = rysunek(sid); return r ? `<svg viewBox="6 6 68 68">${r}</svg>` : null; };
  window.ZD_IKONY = { svg };
  // Plik dochodzi po pierwszym rysowaniu strony: bez tego do następnego kliknięcia byłyby inicjały.
  try { window.ZD_APP?.render?.(); } catch {}
})();
