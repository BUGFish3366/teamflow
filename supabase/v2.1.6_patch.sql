/* ============================================================
 * TeamFlow v2.1.6 增量补丁（可重复执行，不删任何业务数据）
 * 1) 账号安全告警开关与改密时间记录
 * 2) 共创世界账号「评论口令核验」绑定所需的口令表与 RPC
 * 用法：Supabase 控制台 → SQL Editor → 全文粘贴后点 Run
 * ============================================================ */

alter table public.profiles add column if not exists security_email_alert boolean not null default true;
alter table public.profiles add column if not exists password_changed_at timestamptz;

create table if not exists public.ccw_bind_challenges (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  code text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table public.ccw_bind_challenges enable row level security;
drop policy if exists "ccw challenges read own" on public.ccw_bind_challenges;
create policy "ccw challenges read own" on public.ccw_bind_challenges for select to authenticated
  using (auth.uid() = user_id);

create or replace function public.create_ccw_bind_challenge()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if exists (select 1 from public.ccw_bindings where user_id = v_uid) then
    raise exception '你已绑定共创世界账号，不可重复绑定';
  end if;
  v_code := 'TF-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
  insert into public.ccw_bind_challenges(user_id, code, expires_at)
  values (v_uid, v_code, now() + interval '15 minutes')
  on conflict (user_id) do update
    set code = excluded.code, expires_at = excluded.expires_at, created_at = now();
  return v_code;
end;
$$;

create or replace function public.bind_ccw_account(
  p_code text, p_ccw_uid text, p_ccw_name text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_oid text := lower(btrim(coalesce(p_ccw_uid, '')));
  v_name text := left(btrim(coalesce(p_ccw_name, '')), 60);
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if v_oid !~ '^[a-f0-9]{24}$' then raise exception '共创账号 ID 格式不正确'; end if;
  if not exists (select 1 from public.ccw_bind_challenges
                  where user_id = v_uid
                    and code = upper(btrim(coalesce(p_code, '')))
                    and expires_at > now()) then
    raise exception '绑定口令已失效，请重新获取';
  end if;
  if exists (select 1 from public.ccw_bindings where ccw_uid = v_oid and user_id <> v_uid) then
    raise exception '该共创世界账号已被其他成员绑定';
  end if;
  if exists (select 1 from public.ccw_bindings where user_id = v_uid) then
    raise exception '你已绑定共创世界账号，不可换绑';
  end if;
  insert into public.ccw_bindings(user_id, ccw_uid, ccw_name, verified_donated, updated_at)
  values (v_uid, v_oid, v_name, 0, now());
  delete from public.ccw_bind_challenges where user_id = v_uid;
  return (select to_jsonb(b) from public.ccw_bindings b where b.user_id = v_uid);
end;
$$;

grant execute on function public.create_ccw_bind_challenge() to authenticated;
grant execute on function public.bind_ccw_account(text, text, text) to authenticated;

select 'TeamFlow v2.1.6 patch applied' as status;
