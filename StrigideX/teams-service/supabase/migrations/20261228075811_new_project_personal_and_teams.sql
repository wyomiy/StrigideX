create table public.strigidex_device_v1 (
 owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 revision bigint not null default 1 check (revision>0),
 payload jsonb not null check (jsonb_typeof(payload)='object' and payload->>'v'='4' and jsonb_typeof(payload->'projects')='array' and octet_length(payload::text)<=12000000),
 previous jsonb,
 saved_at timestamptz not null default now()
);
alter table public.strigidex_device_v1 enable row level security;
revoke all on public.strigidex_device_v1 from public,anon,authenticated;
grant select,insert(payload),update(payload,revision) on public.strigidex_device_v1 to authenticated;
create policy sx_owner_only on public.strigidex_device_v1 for all to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create function public.strigidex_device_guard_v1() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.revision<>old.revision+1 then raise exception 'Stale revision' using errcode='40001'; end if;
 new.previous=old.payload;
 new.saved_at=now();
 return new;
end; $$;
revoke execute on function public.strigidex_device_guard_v1() from public,anon,authenticated;
create trigger sx_device_guard before update on public.strigidex_device_v1 for each row execute function public.strigidex_device_guard_v1();
create schema sx;
revoke all on schema sx from public;
grant usage on schema sx to authenticated;
create table public.sx_rooms(id uuid primary key default gen_random_uuid(),title text not null check(length(trim(title)) between 1 and 150),owner_id uuid not null default auth.uid() references auth.users);
create table public.sx_members(room uuid references public.sx_rooms,person uuid references auth.users,role text not null check(role in ('owner','reviewer','adjudicator')),primary key(room,person));
create index sx_member_idx on public.sx_members(person,room);
create table sx.invites(code uuid primary key default gen_random_uuid(),room uuid references public.sx_rooms,expires timestamptz default now()+interval '24 hours',role text not null);
create table public.sx_records(id uuid primary key,room uuid not null references public.sx_rooms,title text not null check(length(trim(title)) between 1 and 1500),abstract text not null default '' check(length(abstract)<=50000),doi text not null default '' check(length(doi)<=250),created timestamptz not null default now(),unique(room,id));
create index sx_records_room on public.sx_records(room,created,id);
create unique index sx_doi on public.sx_records(room,lower(trim(doi))) where trim(doi)<>'';
create function sx.role_in(r uuid) returns text language sql stable security definer set search_path='' as $$select role from public.sx_members where room=r and person=auth.uid()$$;
revoke execute on function sx.role_in from public;
grant execute on function sx.role_in to authenticated;
create function public.sx_create(title text) returns uuid language plpgsql security definer set search_path='' as $$
declare r uuid;
begin
insert into public.sx_rooms(title) values ($1) returning id into r;
insert into public.sx_members values (r,auth.uid(),'owner');return r;
end$$;
create function public.sx_invite(r uuid,kind text) returns uuid language plpgsql security definer set search_path='' as $$
declare token uuid;
begin
if sx.role_in(r) is distinct from 'owner' or kind not in ('reviewer','adjudicator') then raise exception 'Owner required';end if;
insert into sx.invites(room,role) values(r,kind) returning code into token;return token;
end$$;
create function public.sx_join(token uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare entry sx.invites;
begin
delete from sx.invites where code=token and expires>now() returning * into entry;
if not found then raise exception 'Invalid or expired invitation';end if;
insert into public.sx_members values(entry.room,auth.uid(),entry.role);return entry.room;
end$$;
revoke execute on function public.sx_create,public.sx_invite,public.sx_join from public,anon;
grant execute on function public.sx_create,public.sx_invite,public.sx_join to authenticated;
alter table sx.invites enable row level security;
alter table public.sx_members enable row level security;
alter table public.sx_rooms enable row level security;
alter table public.sx_records enable row level security;
revoke all on public.sx_members,public.sx_rooms,public.sx_records from public,anon,authenticated;
grant select on public.sx_members,public.sx_rooms,public.sx_records to authenticated;
grant insert(id,room,title,abstract,doi) on public.sx_records to authenticated;
grant delete on public.sx_members to authenticated;
create policy rooms_read on public.sx_rooms for select to authenticated using(sx.role_in(id) is not null);
create policy members_read on public.sx_members for select to authenticated using(sx.role_in(room) is not null);
create policy remove_member on public.sx_members for delete to authenticated using(sx.role_in(room)='owner' and role<>'owner');
create policy records_read on public.sx_records for select to authenticated using(sx.role_in(room) is not null);
create policy records_add on public.sx_records for insert to authenticated with check(sx.role_in(room) is not null);
alter publication supabase_realtime add table public.sx_records;
