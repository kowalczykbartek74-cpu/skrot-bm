-- Testy P1–P4 dla skrot-v64-paywall.sql (po test/v63.sql).
reset role;
grant execute on function test.chk(text, boolean, jsonb) to anon;

-- P1: gość i zalogowany liczą kroki; zły krok odrzucony; złe miejsce → „inne”; gość nie czyta sum ani panelu
set role anon;
do $$ declare r jsonb; begin
  r := public.nauka_paywall('otwarty', 'kalendarz-w-telefonie');
  perform public.nauka_paywall('otwarty', 'kalendarz-w-telefonie');
  perform public.nauka_paywall('kup', 'kalendarz-w-telefonie');
  perform public.nauka_paywall('otwarty', 'Zle Miejsce!');
  perform test.chk('P1 anon liczy krok', (r->>'ok')::boolean, r);
  perform test.chk('P1 zły krok odrzucony', not (public.nauka_paywall('klik', 'x')->>'ok')::boolean, null);
  begin perform count(*) from public.nauka_paywall_dzien; perform test.chk('P1 anon nie czyta sum', false, null);
  exception when insufficient_privilege then perform test.chk('P1 anon nie czyta sum', true, null); end;
  begin perform public.nauka_admin_paywall(28); perform test.chk('P1 anon nie widzi panelu', false, null);
  exception when insufficient_privilege then perform test.chk('P1 anon nie widzi panelu', true, null); end;
end $$;
reset role;
select test.jako('student64@x.pl'); set role authenticated;
do $$ begin
  perform public.nauka_paywall('zakup', 'kalendarz-w-telefonie');
  perform test.chk('P2 zwykłe konto nie widzi panelu', (public.nauka_admin_paywall(28)->>'code') = 'not_admin', null);
end $$;
reset role;

-- P3: sumy w jednym wierszu na dzień × krok × miejsce, bez kolumn z osobą
do $$ declare d date := (now() at time zone 'Europe/Warsaw')::date; begin
  perform test.chk('P3 dwa otwarcia w jednym wierszu, złe miejsce jako inne',
    (select n from public.nauka_paywall_dzien where dzien = d and krok = 'otwarty' and skad = 'kalendarz-w-telefonie') = 2
    and (select n from public.nauka_paywall_dzien where dzien = d and krok = 'otwarty' and skad = 'inne') = 1,
    (select jsonb_agg(to_jsonb(w)) from public.nauka_paywall_dzien w));
  perform test.chk('P3 tabela nie ma kolumny z osobą ani IP',
    not exists (select 1 from information_schema.columns where table_name = 'nauka_paywall_dzien' and column_name in ('user_id', 'ip', 'email', 'device_id')), null);
end $$;

-- P4: administrator widzi lejek: razem (*) i na miejsce
do $$ declare a text := (select email from public.nauka_admini limit 1); begin
  perform set_config('request.jwt.claims', jsonb_build_object('sub', gen_random_uuid(), 'email', a, 'role', 'authenticated')::text, false);
end $$;
set role authenticated;
do $$ declare r jsonb; razem jsonb; kal jsonb; begin
  r := public.nauka_admin_paywall(28);
  razem := (select x from jsonb_array_elements(r->'wiersze') x where x->>'skad' = '*');
  kal := (select x from jsonb_array_elements(r->'wiersze') x where x->>'skad' = 'kalendarz-w-telefonie');
  perform test.chk('P4 panel: razem 3 otwarcia, 1 kup, 1 zakup; kalendarz 2/1/1',
    (r->>'ok')::boolean and (razem->>'otwarty')::int = 3 and (razem->>'kup')::int = 1 and (razem->>'zakup')::int = 1
    and (kal->>'otwarty')::int = 2 and (kal->>'zakup')::int = 1 and (r->'wiersze'->0->>'skad') = '*', r);
end $$;
reset role;
