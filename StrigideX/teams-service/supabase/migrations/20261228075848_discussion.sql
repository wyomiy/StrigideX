create table public.sx_chat(id uuid primary key,room uuid not null references public.sx_rooms,author uuid not null default auth.uid() references auth.users,recipient uuid references auth.users,body text not null check(length(trim(body)) between 1 and 4000),created timestamptz not null default now());
create index sx_chat_time on public.sx_chat(room,created,id);
alter table public.sx_chat enable row level security;
revoke all on public.sx_chat from public,anon,authenticated;
grant select,insert(id,room,recipient,body) on public.sx_chat to authenticated;
create policy chat_read on public.sx_chat for select to authenticated using(sx.role_in(room) is not null and (recipient is null or recipient=(select auth.uid()) or author=(select auth.uid())));
create policy chat_send on public.sx_chat for insert to authenticated with check(sx.role_in(room) is not null and author=(select auth.uid()) and (recipient is null or exists(select from public.sx_members m where m.room=sx_chat.room and m.person=recipient)));
alter publication supabase_realtime add table public.sx_chat;
