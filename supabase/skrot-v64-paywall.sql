do $$ begin
  if 'ąćęłńóśźż' <> U&'\0105\0107\0119\0142\0144\00F3\015B\017A\017C' then
    raise exception 'Polskie znaki doszły zepsute. Skopiuj plik z github.com (Raw), nie przez Terminal.';
  end if;
end $$;
-- Skrót v64: ekran zakupu #/dostep – ile osób dochodzi od kłódki do zakupu (docs/paywall/RAPORT.md).
-- Wklej w Supabase → SQL Editor → Run, po v63. Można uruchamiać wielokrotnie.
--
-- nauka_paywall_dzien: SUMY DZIENNE jak wejścia z v35 (dzień × krok × skąd → liczba). Bez identyfikatora osoby, bez IP, bez cookies.
-- Kroki: otwarty (ktoś zobaczył ekran) → proba (kliknął „Wypróbuj”) → kup (kliknął zakup planu) → zakup (wrócił z płatności
-- z dostępem). Skąd = miejsce kłódki (np. „kalendarz-w-telefonie”, „material”). Przeglądarka wysyła każdy krok i miejsce
-- najwyżej raz dziennie (dostep.js → zdarzenie). Panel administratora czyta sumy przez nauka_admin_paywall().

create table if not exists public.nauka_paywall_dzien (
  dzien date not null,
  krok  text not null check (krok in ('otwarty', 'proba', 'kup', 'zakup')),
  skad  text not null default 'inne' check (skad ~ '^[a-z0-9-]{1,40}$'),
  n     int  not null default 0 check (n >= 0),
  primary key (dzien, krok, skad)
);
alter table public.nauka_paywall_dzien enable row level security;
revoke all on public.nauka_paywall_dzien from anon, authenticated;

-- Jeden krok. Zły krok → nic; zły napis skąd → „inne”. Najwyżej 80 różnych miejsc dziennie, kolejne liczą się jako „inne”.
create or replace function public.nauka_paywall(p_krok text, p_skad text default null) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare d date := (now() at time zone 'Europe/Warsaw')::date; z text := 'inne';
begin
  if p_krok is null or p_krok not in ('otwarty', 'proba', 'kup', 'zakup') then return jsonb_build_object('ok', false, 'code', 'zly_krok'); end if;
  if coalesce(p_skad ~ '^[a-z0-9-]{1,40}$', false) then z := p_skad; end if;
  if z <> 'inne' and not exists (select 1 from public.nauka_paywall_dzien w where w.dzien = d and w.skad = z)
     and (select count(distinct w.skad) from public.nauka_paywall_dzien w where w.dzien = d) >= 80 then
    z := 'inne';
  end if;
  insert into public.nauka_paywall_dzien (dzien, krok, skad, n) values (d, p_krok, z, 1)
  on conflict (dzien, krok, skad) do update set n = public.nauka_paywall_dzien.n + 1;
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.nauka_paywall(text, text) from public;
grant execute on function public.nauka_paywall(text, text) to anon, authenticated;

-- Panel: sumy z ostatnich p_dni dni na miejsce (wiersz „*” = razem). Tylko administrator.
create or replace function public.nauka_admin_paywall(p_dni int default 28) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare od date := (now() at time zone 'Europe/Warsaw')::date - greatest(1, least(coalesce(p_dni, 28), 366)) + 1;
begin
  if not public.nauka_admin() then return jsonb_build_object('ok', false, 'code', 'not_admin'); end if;
  return jsonb_build_object('ok', true, 'od', od, 'wiersze', coalesce((
    select jsonb_agg(jsonb_build_object('skad', s.skad, 'otwarty', s.o, 'proba', s.p, 'kup', s.k, 'zakup', s.z) order by s.skad <> '*', s.o desc, s.skad)
    from (select coalesce(w.skad, '*') as skad,
                 sum(w.n) filter (where w.krok = 'otwarty') as o, sum(w.n) filter (where w.krok = 'proba') as p,
                 sum(w.n) filter (where w.krok = 'kup') as k, sum(w.n) filter (where w.krok = 'zakup') as z
          from public.nauka_paywall_dzien w where w.dzien >= od
          group by grouping sets ((w.skad), ())) s), '[]'::jsonb));
end $$;
revoke execute on function public.nauka_admin_paywall(int) from public;
grant execute on function public.nauka_admin_paywall(int) to authenticated;

notify pgrst, 'reload schema';
