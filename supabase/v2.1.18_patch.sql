-- TeamFlow v2.1.18 — 表情回应服务端持久化、大群默认最高存储等级、群文件升级权限收敛（可重复执行）

-- 0. 保证群文件套餐表存在（便于与 v2.1.17 一起重复执行）
create table if not exists public.group_file_plans (
  conversation_id uuid primary key references public.conversations(id) on delete cascade,
  plan_code text not null default 'temp' check (plan_code in ('temp', 'day', 'week', 'month')),
  paid_until timestamptz,
  purchased_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.group_file_plans enable row level security;
drop policy if exists "group file plans read" on public.group_file_plans;
create policy "group file plans read" on public.group_file_plans for select to authenticated
  using (public.is_conversation_member(conversation_id));

-- 1. 表情回应：普通成员可对同一会话内任意消息切换回应
--    （前端直接 UPDATE messages 会被 "messages update own" RLS 拒绝，改走 security definer RPC）
create or replace function public.toggle_message_reaction(p_message_id uuid, p_emoji text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_conv uuid;
  v_meta jsonb;
  v_reactions jsonb;
  v_ids jsonb;
  v_pos bigint;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if coalesce(p_emoji, '') = '' or length(p_emoji) > 8 then
    raise exception '表情不合法';
  end if;

  select conversation_id, coalesce(meta, '{}'::jsonb) into v_conv, v_meta
    from public.messages where id = p_message_id for update;
  if not found then raise exception '消息不存在'; end if;
  if not public.is_conversation_member(v_conv) then
    raise exception '只有本会话成员可以表情回应';
  end if;

  v_reactions := coalesce(v_meta->'reactions', '{}'::jsonb);
  v_ids := coalesce(v_reactions->p_emoji, '[]'::jsonb);
  v_pos := null;
  select t.ord into v_pos
    from jsonb_array_elements_text(v_ids) with ordinality as t(val, ord)
    where t.val = v_uid::text limit 1;
  if v_pos is not null then
    v_ids := v_ids - (v_pos - 1);
  else
    v_ids := v_ids || to_jsonb(v_uid::text);
  end if;
  if jsonb_array_length(v_ids) = 0 then
    v_reactions := v_reactions - p_emoji;
  else
    v_reactions := jsonb_set(v_reactions, array[p_emoji], v_ids, true);
  end if;
  v_meta := jsonb_set(v_meta, array['reactions'], v_reactions, true);
  update public.messages set meta = v_meta where id = p_message_id;
  return v_reactions;
end;
$$;

-- 2. 大群默认最高等级（一月存储 / 720 小时），管理员可免费任意调整
insert into public.group_file_plans (conversation_id, plan_code, paid_until, purchased_by)
values ('00000000-0000-4000-8000-000000000001', 'month', now() + interval '100 years', null)
on conflict (conversation_id) do nothing;

-- 保留时长：大群按管理员设定档位长期生效；其他群仅有效订阅期内生效，否则 3 小时免费档
create or replace function public.group_file_retention_hours(p_conversation_id uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_plan text;
  v_until timestamptz;
  v_lobby boolean;
  v_hours integer;
begin
  select coalesce(c.is_lobby, false), p.plan_code, p.paid_until
    into v_lobby, v_plan, v_until
    from public.conversations c
    left join public.group_file_plans p on p.conversation_id = c.id
    where c.id = p_conversation_id;
  if not found then return 3; end if;
  v_hours := case coalesce(v_plan, '')
    when 'day' then 24 when 'week' then 168 when 'month' then 720 else 3 end;
  if v_lobby then
    return v_hours;
  end if;
  if v_plan is null or v_until is null or v_until <= now() then
    return 3;
  end if;
  return v_hours;
end;
$$;

-- 3. 普通群升级权限收敛：仅群主 / 群管理员可付费升级；大群不售卖，由管理员免费调整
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
  if exists (select 1 from public.conversations where id = p_conversation_id and coalesce(is_lobby, false)) then
    raise exception '大群存储默认最高等级，由管理员免费调整，无需购买';
  end if;
  if not public.is_group_admin(p_conversation_id) then
    raise exception '只有群主或群管理员可以升级群文件存储方案';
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

-- 4. 主管理员免费调整大群存储档位（含临时 / 24 小时 / 7 天 / 30 天，不扣金币）
create or replace function public.admin_set_lobby_file_plan(p_plan_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_until timestamptz;
  v_hours integer;
  v_label text;
begin
  if v_uid is null or not public.is_admin() then
    raise exception '只有主管理员可以免费调整大群存储方案';
  end if;
  if p_plan_code not in ('temp', 'day', 'week', 'month') then
    raise exception '无效的群文件存储方案';
  end if;
  v_hours := case p_plan_code when 'day' then 24 when 'week' then 168 when 'month' then 720 else 3 end;
  v_label := case p_plan_code when 'temp' then '临时存储（3小时）' when 'day' then '24 小时存储'
    when 'week' then '一周存储' else '一月存储' end;
  v_until := case when p_plan_code = 'temp' then null else now() + interval '100 years' end;

  insert into public.group_file_plans (conversation_id, plan_code, paid_until, purchased_by, created_at, updated_at)
  values ('00000000-0000-4000-8000-000000000001', p_plan_code, v_until, v_uid, now(), now())
  on conflict (conversation_id) do update
    set plan_code = excluded.plan_code,
        paid_until = excluded.paid_until,
        purchased_by = excluded.purchased_by,
        updated_at = now();

  perform public.admin_write_log('大群文件存储调整', '免费设为 ' || v_label);
  return jsonb_build_object('ok', true, 'plan_code', p_plan_code, 'keep_hours', v_hours, 'paid_until', v_until);
end;
$$;

grant execute on function public.toggle_message_reaction(uuid, text) to authenticated;
grant execute on function public.group_file_retention_hours(uuid) to authenticated;
grant execute on function public.purchase_group_file_plan(uuid, text) to authenticated;
grant execute on function public.admin_set_lobby_file_plan(text) to authenticated;

select 'TeamFlow v2.1.18 patch applied' as result;
