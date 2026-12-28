-- Skrót BM / Zdawalni v65: darmowa pierwsza lekcja kursów „od zera” (decyzja z 28.12.2026).
-- Wklej w Supabase (projekt zdawalni.pl) → SQL Editor → Run. Można uruchamiać wielokrotnie. Wymaga v44.
--
-- Kursy leżą w nauka_docs jako materialContent/kurs~<skrót> i zostają płatne. Pierwsza lekcja ma osobny dokument
-- kurs~<skrót>~0 (np. kurs~an~0) i tylko te dokumenty otwiera ta reguła:
--   • każdej zalogowanej osobie z tego samego rocznika, także bez pełnego dostępu,
--   • niezalogowanym nie, tak samo jak przy darmowych lekcjach (skrot-darmowe.sql).
-- To osobna reguła obok „nauka czytaj”: reguły odczytu się sumują, więc dotychczasowa zostaje bez zmian.
-- Cofnięcie: drop policy "nauka czytaj darmowy kurs" on public.nauka_docs;
do $$ begin
  if 'ąćęłńóśźż' <> U&'\0105\0107\0119\0142\0144\00F3\015B\017A\017C' then
    raise exception 'Polskie znaki doszły zepsute. Skopiuj plik z github.com (Raw), nie przez Terminal.';
  end if;
end $$;

drop policy if exists "nauka czytaj darmowy kurs" on public.nauka_docs;
create policy "nauka czytaj darmowy kurs" on public.nauka_docs for select to authenticated using (
  kolekcja = 'materialContent' and id ~ '^kurs~[a-z]{2,3}~0$'
  and (rocznik_id is null or rocznik_id = (select public.nauka_moj_rocznik()))
);

-- Wynik do sprawdzenia: regula = 1, darmowe_lekcje = 10 (po wgraniu paczek), platne_otwarte = 0.
select (select count(*) from pg_policies where schemaname = 'public' and tablename = 'nauka_docs' and policyname = 'nauka czytaj darmowy kurs') as regula,
       (select count(*) from public.nauka_docs where kolekcja = 'materialContent' and id ~ '^kurs~[a-z]{2,3}~0$') as darmowe_lekcje,
       (select count(*) from public.nauka_docs where kolekcja = 'materialContent' and id ~ '^kurs~[a-z]{2,3}~0$' and data->'wolne' is null) as platne_otwarte;
