-- ISIPlay Creator Network schema. Run once in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default 'Creator' check(char_length(display_name) between 1 and 32),
 created_at timestamptz not null default now()
);
create table if not exists public.mini_apps(
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references public.profiles(id) on delete cascade,
 name text not null check(char_length(name) between 1 and 28),
 description text not null default '' check(char_length(description)<=180),
 category text not null default 'Tools',
 icon text not null default '✦',
 html text,
 url text,
 published boolean not null default false,
 downloads bigint not null default 0 check(downloads>=0),
 created_at timestamptz not null default now(),
 constraint mini_apps_content check((html is not null and url is null) or (html is null and url ~ '^https?://')),
 constraint mini_apps_size check(html is null or octet_length(html)<=20000)
);
create table if not exists public.ratings(
 id uuid primary key default gen_random_uuid(),
 mini_app_id uuid not null references public.mini_apps(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 rating integer not null check(rating between 1 and 5),
 comment text check(char_length(comment)<=250),
 created_at timestamptz not null default now(),
 unique(mini_app_id,user_id)
);
create index if not exists mini_apps_feed_idx on public.mini_apps(published,created_at desc);
create index if not exists ratings_app_idx on public.ratings(mini_app_id);
alter table public.profiles enable row level security;
alter table public.mini_apps enable row level security;
alter table public.ratings enable row level security;
drop policy if exists "Public profiles" on public.profiles;
create policy "Public profiles" on public.profiles for select using(true);
drop policy if exists "Own profile insert" on public.profiles;
create policy "Own profile insert" on public.profiles for insert to authenticated with check(auth.uid()=id);
drop policy if exists "Own profile update" on public.profiles;
create policy "Own profile update" on public.profiles for update to authenticated using(auth.uid()=id) with check(auth.uid()=id);
drop policy if exists "Published app feed" on public.mini_apps;
create policy "Published app feed" on public.mini_apps for select using(published or auth.uid()=owner_id);
drop policy if exists "Publish own apps" on public.mini_apps;
create policy "Publish own apps" on public.mini_apps for insert to authenticated with check(auth.uid()=owner_id);
drop policy if exists "Update own apps" on public.mini_apps;
create policy "Update own apps" on public.mini_apps for update to authenticated using(auth.uid()=owner_id) with check(auth.uid()=owner_id);
drop policy if exists "Delete own apps" on public.mini_apps;
create policy "Delete own apps" on public.mini_apps for delete to authenticated using(auth.uid()=owner_id);
drop policy if exists "Public ratings" on public.ratings;
create policy "Public ratings" on public.ratings for select using(true);
drop policy if exists "Rate as self" on public.ratings;
create policy "Rate as self" on public.ratings for insert to authenticated with check(auth.uid()=user_id);
drop policy if exists "Update own rating" on public.ratings;
create policy "Update own rating" on public.ratings for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
drop policy if exists "Delete own rating" on public.ratings;
create policy "Delete own rating" on public.ratings for delete to authenticated using(auth.uid()=user_id);
create or replace function public.create_community_profile()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,display_name)
 values(new.id,coalesce(nullif(new.raw_user_meta_data->>'display_name',''),split_part(new.email,'@',1),'Creator'))
 on conflict(id) do nothing;
 return new;
end; $$;
drop trigger if exists community_profile_on_signup on auth.users;
create trigger community_profile_on_signup after insert on auth.users
for each row execute procedure public.create_community_profile();
create or replace function public.increment_mini_app_download(app_id uuid)
returns void language sql security definer set search_path=public as $$
 update public.mini_apps set downloads=downloads+1 where id=app_id and published=true;
$$;
grant execute on function public.increment_mini_app_download(uuid) to anon,authenticated;
grant usage on schema public to anon,authenticated;
grant select on public.profiles,public.mini_apps,public.ratings to anon,authenticated;
grant insert,update,delete on public.profiles,public.mini_apps,public.ratings to authenticated;
