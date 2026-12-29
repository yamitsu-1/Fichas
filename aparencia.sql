create table public.definicoes (
  id integer primary key default 1 check (id = 1),
  tema text not null default 'padrao',
  imagem text
);
insert into public.definicoes (id) values (1);
alter table public.definicoes enable row level security;
revoke all on public.definicoes from anon, authenticated;
grant select, update on public.definicoes to authenticated;
create policy ver on public.definicoes for select to authenticated using (true);
create policy mudar on public.definicoes for update to authenticated
  using (public.sou_mestre()) with check (public.sou_mestre());
