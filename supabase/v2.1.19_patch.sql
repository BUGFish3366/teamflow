-- TeamFlow v2.1.19 — 群精华（按存储等级配额）与聊群等级头衔佩戴（可重复执行）

-- 0. 聊群是否佩戴等级头衔（默认佩戴）
alter table public.conversations add column if not exists show_level_badge boolean not null default true;

-- 1. 群精华：每个群的消息精华清单
create table if not exists public.group_essences (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  message_id uuid not null references public.messages(id) on delete cascade,
  added_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (conversation_id, message_id)
);
create index if not exists idx_group_essences_conv on public.group_essences (conversation_id, created_at desc);

alter table public.group_essences enable row level security;
drop policy if exists "group essences read" on public.group_essences;
create policy "group essences read" on public.group_essences for select to authenticated
  using (public.is_conversation_member(conversation_id) or public.is_manager());

-- 2. 群精华配额跟随存储等级：普通群 20 / 24小时 50 / 一周 100 / 一月 300
create or replace function public.group_essence_quota(p_conversation_id uuid)
returns integer language plpgsql stable security definer set search_path = public as $$
declare
  v_lobby boolean;
  v_plan text;
  v_until timestamptz;
begin
  select coalesce(c.is_lobby, false), p.plan_code, p.paid_until
    into v_lobby, v_plan, v_until
    from public.conversations c
    left join public.group_file_plans p on p.conversation_id = c.id
    where c.id = p_conversation_id;
  if not found then return 20; end if;
  if not v_lobby and (v_plan is null or v_until is null or v_until <= now()) then
    return 20;
  end if;
  return case coalesce(v_plan, '')
    when 'day' then 50
    when 'week' then 100
    when 'month' then 300
    else 20
  end;
end;
$$;

-- 3. 设置/取消群精华：仅群主、群管理员或平台管理员操作，服务端强校验配额
create or replace function public.toggle_group_essence(p_conversation_id uuid, p_message_id uuid, p_add boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_conv uuid;
  v_count integer;
  v_quota integer;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not exists (select 1 from public.conversations where id = p_conversation_id and coalesce(is_assistant, false) = false) then
    raise exception '只有聊群可以设置群精华';
  end if;
  if not public.is_conversation_member(p_conversation_id) then
    raise exception '只有本群成员可以设置群精华';
  end if;
  if not (public.is_group_admin(p_conversation_id) or public.is_admin()) then
    raise exception '只有群主或群管理员可以设置群精华';
  end if;

  select conversation_id into v_conv from public.messages where id = p_message_id;
  if v_conv is null or v_conv <> p_conversation_id then
    raise exception '消息不存在或不属于本群';
  end if;

  v_quota := public.group_essence_quota(p_conversation_id);

  if coalesce(p_add, false) then
    if not exists (select 1 from public.group_essences where conversation_id = p_conversation_id and message_id = p_message_id) then
      select count(*) into v_count from public.group_essences where conversation_id = p_conversation_id;
      if v_count >= v_quota then
        raise exception '本群精华已达上限 % 条，升级群存储等级可提升配额', v_quota;
      end if;
      insert into public.group_essences (conversation_id, message_id, added_by)
      values (p_conversation_id, p_message_id, v_uid)
      on conflict (conversation_id, message_id) do nothing;
    end if;
  else
    delete from public.group_essences
      where conversation_id = p_conversation_id and message_id = p_message_id;
  end if;

  select count(*) into v_count from public.group_essences where conversation_id = p_conversation_id;
  return jsonb_build_object('ok', true, 'added', coalesce(p_add, false), 'count', v_count, 'quota', v_quota);
end;
$$;

-- 4. 管理员逐群开关「佩戴群等级头衔」：平台管理员或群主/群管理可操作
create or replace function public.admin_set_group_level_badge(p_conversation_id uuid, p_show boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_name text;
  v_manager boolean;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  select name into v_name from public.conversations where id = p_conversation_id and type = 'group';
  if not found then raise exception '只能设置聊群的等级头衔'; end if;
  v_manager := public.is_manager();
  if not (v_manager or public.is_group_admin(p_conversation_id)) then
    raise exception '只有平台管理员或群主/群管理员可以设置等级头衔';
  end if;

  update public.conversations
    set show_level_badge = coalesce(p_show, true)
    where id = p_conversation_id;

  if v_manager then
    perform public.admin_write_log('群等级头衔设置',
      '「' || coalesce(v_name, '聊群') || '」' || case when coalesce(p_show, true) then '佩戴' else '隐藏' end || '等级头衔');
  end if;
  return jsonb_build_object('ok', true, 'conversation_id', p_conversation_id, 'show_level_badge', coalesce(p_show, true));
end;
$$;

grant execute on function public.group_essence_quota(uuid) to authenticated;
grant execute on function public.toggle_group_essence(uuid, uuid, boolean) to authenticated;
grant execute on function public.admin_set_group_level_badge(uuid, boolean) to authenticated;

select 'TeamFlow v2.1.19 patch applied' as result;
