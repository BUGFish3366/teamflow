-- TeamFlow v2.1.17 — 群文件与分级存储套餐（可重复执行）
-- 存储档位（服务端权威定价，按群订阅，30 天为一期）：
--   temp  3 小时  免费（所有群默认，到期自动清理）
--   day   24 小时 30 金币 / 月
--   week  7 天    68 金币 / 月
--   month 30 天   128 金币 / 月

create table if not exists public.group_file_plans (
  conversation_id uuid primary key references public.conversations(id) on delete cascade,
  plan_code text not null default 'temp' check (plan_code in ('temp', 'day', 'week', 'month')),
  paid_until timestamptz,
  purchased_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.group_files (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  uploader_id uuid not null references public.profiles(id) on delete cascade,
  file_name text not null,
  file_size bigint not null default 0 check (file_size >= 0),
  mime_type text not null default 'application/octet-stream',
  storage_path text not null unique,
  keep_hours integer not null default 3,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_group_files_conv on public.group_files (conversation_id, created_at desc);
create index if not exists idx_group_files_expires on public.group_files (expires_at);

alter table public.group_file_plans enable row level security;
alter table public.group_files enable row level security;

drop policy if exists "group file plans read" on public.group_file_plans;
create policy "group file plans read" on public.group_file_plans for select to authenticated
  using (public.is_conversation_member(conversation_id));

drop policy if exists "group files read" on public.group_files;
create policy "group files read" on public.group_files for select to authenticated
  using (public.is_conversation_member(conversation_id));

drop policy if exists "group files delete" on public.group_files;
create policy "group files delete" on public.group_files for delete to authenticated
  using (auth.uid() = uploader_id);

-- 当前有效套餐：未付费或订阅已过期一律回到 3 小时免费档
create or replace function public.group_file_retention_hours(p_conversation_id uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_plan text;
  v_until timestamptz;
begin
  select plan_code, paid_until into v_plan, v_until
    from public.group_file_plans where conversation_id = p_conversation_id;
  if not found or v_until is null or v_until <= now() then
    return 3;
  end if;
  return case v_plan
    when 'day' then 24
    when 'week' then 168
    when 'month' then 720
    else 3
  end;
end;
$$;

-- 购买/续费群文件存储套餐：服务端校验成员身份、扣币、延长 30 天
create or replace function public.purchase_group_file_plan(p_conversation_id uuid, p_plan_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_cost integer;
  v_label text;
  v_coins integer;
  v_base timestamptz;
  v_until timestamptz;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if p_plan_code not in ('day', 'week', 'month') then
    raise exception '无效的群文件存储套餐';
  end if;
  if not exists (select 1 from public.conversations c
                 where c.id = p_conversation_id and coalesce(c.is_assistant, false) = false) then
    raise exception '只能为聊群购买群文件存储套餐';
  end if;
  if not public.is_conversation_member(p_conversation_id) then
    raise exception '只有本群成员可以购买群文件存储套餐';
  end if;

  v_cost := case p_plan_code when 'day' then 30 when 'week' then 68 when 'month' then 128 end;
  v_label := case p_plan_code when 'day' then '24小时存储' when 'week' then '一周存储' else '一月存储' end;

  insert into public.wallets(user_id, coins) values (v_uid, 0) on conflict do nothing;
  select coins into v_coins from public.wallets where user_id = v_uid for update;
  if coalesce(v_coins, 0) < v_cost then
    raise exception '金币不足，还差 % 金币', v_cost - coalesce(v_coins, 0);
  end if;

  select greatest(now(), coalesce(paid_until, now())) into v_base
    from public.group_file_plans where conversation_id = p_conversation_id;
  v_until := coalesce(v_base, now()) + interval '30 days';

  perform public.apply_coin_delta(v_uid, -v_cost, '群文件存储套餐 · ' || v_label || '（30天）');

  insert into public.group_file_plans (conversation_id, plan_code, paid_until, purchased_by, created_at, updated_at)
  values (p_conversation_id, p_plan_code, v_until, v_uid, now(), now())
  on conflict (conversation_id) do update
    set plan_code = excluded.plan_code,
        paid_until = excluded.paid_until,
        purchased_by = excluded.purchased_by,
        updated_at = now();

  select coins into v_coins from public.wallets where user_id = v_uid;
  return jsonb_build_object(
    'ok', true,
    'plan_code', p_plan_code,
    'paid_until', v_until,
    'cost', v_cost,
    'coins_left', coalesce(v_coins, 0)
  );
end;
$$;

-- 登记群文件：保留时长由服务端按当前套餐计算，前端只能传 Storage 路径与文件名
create or replace function public.register_group_file(
  p_conversation_id uuid,
  p_file_name text,
  p_file_size bigint,
  p_mime_type text,
  p_storage_path text
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_hours integer;
  v_expires timestamptz;
  v_row public.group_files%rowtype;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not public.is_conversation_member(p_conversation_id) then
    raise exception '只有本群成员可以上传群文件';
  end if;
  if coalesce(p_file_name, '') = '' or length(p_file_name) > 240 then
    raise exception '文件名不合法';
  end if;
  if coalesce(p_file_size, 0) <= 0 or p_file_size > 52428800 then
    raise exception '文件大小超出限制（单文件最大 50 MB）';
  end if;
  if split_part(p_storage_path, '/', 1) <> v_uid::text
     or position('/groupfiles/' || p_conversation_id::text || '/' in p_storage_path) = 0 then
    raise exception '文件路径不合法';
  end if;

  v_hours := public.group_file_retention_hours(p_conversation_id);
  v_expires := now() + make_interval(hours => v_hours);

  insert into public.group_files (conversation_id, uploader_id, file_name, file_size, mime_type, storage_path, keep_hours, expires_at)
  values (p_conversation_id, v_uid, p_file_name, p_file_size, coalesce(p_mime_type, 'application/octet-stream'), p_storage_path, v_hours, v_expires)
  returning * into v_row;

  return jsonb_build_object(
    'id', v_row.id,
    'keep_hours', v_row.keep_hours,
    'expires_at', v_row.expires_at,
    'plan_code', case v_hours when 24 then 'day' when 168 then 'week' when 720 then 'month' else 'temp' end
  );
end;
$$;

grant execute on function public.group_file_retention_hours(uuid) to authenticated;
grant execute on function public.purchase_group_file_plan(uuid, text) to authenticated;
grant execute on function public.register_group_file(uuid, text, bigint, text, text) to authenticated;

select 'TeamFlow v2.1.17 patch applied' as result;
