create table public.teacher_lifetime_grants (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);
alter table public.teacher_lifetime_grants enable row level security;
revoke all on public.teacher_lifetime_grants from public, anon, authenticated;

create function public.has_teacher_lifetime() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.teacher_lifetime_grants g
    join public.profiles p on p.id = g.user_id
    where g.user_id = auth.uid() and p.is_active and p.role = 'TEACHER'
  )
$$;

create function public.redeem_teacher_signup(p_code text) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if p_code is null or length(p_code) > 64 or
    encode(sha256(convert_to(upper(trim(p_code)), 'UTF8')), 'hex') <>
    'f1da05b88ed4a2d6e9d5b1e1a05fb812ace0c8baef505804724afe8811561bfc'
  then return false; end if;
  insert into public.teacher_lifetime_grants(user_id)
    select u.id from auth.users u join public.profiles p on p.id = u.id
    where u.id = auth.uid() and u.email_confirmed_at is not null
      and u.created_at >= now() - interval '24 hours'
      and p.is_active and p.role = 'TEACHER'
    on conflict do nothing;
  return public.has_teacher_lifetime();
end
$$;
revoke all on function public.has_teacher_lifetime(), public.redeem_teacher_signup(text) from public, anon;
grant execute on function public.has_teacher_lifetime(), public.redeem_teacher_signup(text) to authenticated;
