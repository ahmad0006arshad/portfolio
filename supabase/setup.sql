-- ============================================================
-- Portfolio database setup  (run once in Supabase → SQL Editor)
-- 1) Change the email on the line marked  <-- EDIT THIS
-- 2) Press Run. It is safe to run again later.
-- ============================================================

-- Only this account may add, change or delete anything.
create or replace function public.is_portfolio_admin()
returns boolean language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('you@example.com')   -- <-- EDIT THIS
$$;

create table if not exists public.items (
  id          text primary key,
  kind        text not null check (kind in ('project','design','video')),
  title       text not null,
  category    text not null default '',
  bio         text not null default '',
  tech        text[] not null default '{}',
  links       jsonb not null default '[]',
  image       text not null default '',
  w           int,
  h           int,
  video       text not null default '',
  project_id  text not null default '',
  visible     boolean not null default true,
  position    int not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists items_kind_position on public.items (kind, position);

alter table public.items enable row level security;
grant select on public.items to anon, authenticated;
grant insert, update, delete on public.items to authenticated;

drop policy if exists "items read"   on public.items;
drop policy if exists "items insert" on public.items;
drop policy if exists "items update" on public.items;
drop policy if exists "items delete" on public.items;
-- Visitors see visible items; you also see hidden ones.
create policy "items read"   on public.items for select to anon, authenticated
  using (visible or (select public.is_portfolio_admin()));
create policy "items insert" on public.items for insert to authenticated
  with check ((select public.is_portfolio_admin()));
create policy "items update" on public.items for update to authenticated
  using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy "items delete" on public.items for delete to authenticated
  using ((select public.is_portfolio_admin()));

-- Image storage: anyone can view images, only you can upload or delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/webp','image/png','image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/webp','image/png','image/jpeg'];

drop policy if exists "media admin select" on storage.objects;
drop policy if exists "media admin insert" on storage.objects;
drop policy if exists "media admin update" on storage.objects;
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin select" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select public.is_portfolio_admin()));
create policy "media admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_portfolio_admin()));
create policy "media admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_portfolio_admin()));
create policy "media admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_portfolio_admin()));
