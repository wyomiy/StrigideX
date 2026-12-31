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
