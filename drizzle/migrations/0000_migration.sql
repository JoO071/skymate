create type public.app_role as enum ('admin', 'moderator', 'user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

-- The first account to sign up becomes the admin; everyone else is a regular user.
create or replace function public.handle_new_user_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  insert into public.user_roles (user_id, role) values (new.id, 'user') on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created_role after insert on auth.users for each row execute function public.handle_new_user_role();

create table public.community_spots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  author_name text not null default 'Traveller',
  name text not null,
  description text not null default '',
  category text not null default 'nature',
  destination_id text not null,
  lat double precision,
  lng double precision,
  tip text not null default '',
  price_tier smallint not null default 1,
  family_friendly boolean not null default false,
  status text not null default 'pending',
  review_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.community_spots to anon;
grant select, insert, update, delete on public.community_spots to authenticated;
grant all on public.community_spots to service_role;
alter table public.community_spots enable row level security;
create policy "Anyone reads approved spots" on public.community_spots for select to anon, authenticated using (status = 'approved');
create policy "Owners read own spots" on public.community_spots for select to authenticated using (user_id = auth.uid());
create policy "Admins read all spots" on public.community_spots for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Users submit own spots" on public.community_spots for insert to authenticated with check (user_id = auth.uid());
create policy "Owners delete own spots" on public.community_spots for delete to authenticated using (user_id = auth.uid());
create policy "Admins moderate spots" on public.community_spots for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete spots" on public.community_spots for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

-- New and edited submissions always need approval unless an admin makes the change.
create or replace function public.community_spot_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    new.status := 'pending';
    new.review_note := null;
  end if;
  if new.status not in ('pending','approved','rejected') then raise exception 'invalid status'; end if;
  if length(new.name) < 2 or length(new.name) > 120 then raise exception 'name length'; end if;
  new.updated_at := now();
  return new;
end $$;
create trigger community_spot_guard before insert or update on public.community_spots for each row execute function public.community_spot_guard();