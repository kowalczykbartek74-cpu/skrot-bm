-- Testy K1–K5 dla skrot-v65-darmowa-lekcja.sql (po test/v64.sql i dwóch uruchomieniach v65).
reset role;
insert into public.nauka_docs (kolekcja, id, data, rocznik_id) values
  ('materialContent', 'kurs~zz',     '{"kod":"calosc"}',             'wefiz-bm-1-st-2026'),
  ('materialContent', 'kurs~zz~2',   '{"kod":"czesc 2"}',            'wefiz-bm-1-st-2026'),
  ('materialContent', 'kurs~zz~0',   '{"kod":"l1","wolne":["zz1"]}', 'wefiz-bm-1-st-2026'),
  ('materialContent', 'kurs~zz~01',  '{"kod":"podszywka"}',          'wefiz-bm-1-st-2026'),
  ('materialContent', 'xkurs~zz~0',  '{"kod":"podszywka"}',          'wefiz-bm-1-st-2026'),
  ('materialContent', 'kurs~yy~0',   '{"kod":"inny rocznik"}',       'wefiz-test-1-st-2026')
on conflict (kolekcja, id) do update set data = excluded.data, rocznik_id = excluded.rocznik_id;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000006501', 'darmowy65@x.pl'), ('00000000-0000-0000-0000-000000006502', 'platny65@x.pl'),
  ('00000000-0000-0000-0000-000000006503', 'inny65@x.pl') on conflict do nothing;
insert into public.nauka_profil (user_id, rocznik_id) values ('00000000-0000-0000-0000-000000006503', 'wefiz-test-1-st-2026')
  on conflict (user_id) do update set rocznik_id = excluded.rocznik_id;
insert into public.nauka_dostep (email, do_kiedy, user_id, rocznik_id)
  values ('platny65@x.pl', current_date + 300, '00000000-0000-0000-0000-000000006502', 'wefiz-bm-1-st-2026') on conflict do nothing;
insert into public.nauka_urzadzenia (user_id, device_id, nazwa)
  values ('00000000-0000-0000-0000-000000006502', '11111111-1111-1111-1111-000000006502', 'test') on conflict do nothing;

create or replace function test.kursy65() returns text[] language sql stable as $$
  select coalesce(array_agg(id order by id collate "C"), '{}') from public.nauka_docs where kolekcja = 'materialContent' and id ~ 'kurs~(zz|yy)' $$;
grant execute on function test.kursy65() to anon, authenticated;

-- K1: konto bez dostępu widzi tylko darmową lekcję swojego rocznika
select test.jako('darmowy65@x.pl'); set role authenticated;
select test.chk('K1 konto testowe nie ma dostępu', not public.nauka_platny_konto(), null);
select test.chk('K1 bez dostępu tylko kurs~zz~0', test.kursy65() = array['kurs~zz~0'], to_jsonb(test.kursy65()));
-- K2: konto bez dostępu niczego w kursach nie zmieni
do $$ declare n int; begin
  update public.nauka_docs set data = '{"kod":"x"}' where kolekcja = 'materialContent' and id = 'kurs~zz~0'; get diagnostics n = row_count;
  perform test.chk('K2 bez dostępu nie zmienia darmowej lekcji', n = 0, to_jsonb(n));
  delete from public.nauka_docs where kolekcja = 'materialContent' and id = 'kurs~zz~0'; get diagnostics n = row_count;
  perform test.chk('K2 bez dostępu nie usuwa darmowej lekcji', n = 0, to_jsonb(n));
exception when insufficient_privilege then perform test.chk('K2 brak prawa zapisu', true, null); end $$;
reset role;
-- K3: osoba z dostępem widzi wszystko w swoim roczniku, tak jak przed v65
select test.jako('platny65@x.pl'); set role authenticated;
select test.chk('K3 z dostępem cały kurs', test.kursy65() = array['kurs~zz', 'kurs~zz~0', 'kurs~zz~01', 'kurs~zz~2', 'xkurs~zz~0'], to_jsonb(test.kursy65()));
reset role;
-- K4: niezalogowany nie widzi nic
select set_config('request.jwt.claims', '{"role":"anon"}', false); set role anon;
select test.chk('K4 bez logowania nic', test.kursy65() = '{}', to_jsonb(test.kursy65()));
reset role;
-- K5: osoba z innego rocznika widzi darmową lekcję swojego, a nie BM
select test.jako('inny65@x.pl'); set role authenticated;
select test.chk('K5 inny rocznik: tylko własna darmowa lekcja', test.kursy65() = array['kurs~yy~0'], to_jsonb(test.kursy65()));
reset role;
delete from public.nauka_docs where kolekcja = 'materialContent' and id ~ 'kurs~(zz|yy)';
delete from public.nauka_dostep where email = 'platny65@x.pl';
delete from public.nauka_urzadzenia where user_id = '00000000-0000-0000-0000-000000006502';
