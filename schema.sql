-- TeamFlow · 即时通讯 · Supabase 免费版建表脚本
-- 用法：Supabase 控制台 → SQL Editor → 完整运行一次（可重复运行，兼容旧版结构）

create extension if not exists pgcrypto;

-- 账号与个人资料（密码由 Supabase Auth 托管，此表不存密码）
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text not null default '用户',
  group_name text not null default '未分组',
  bio text not null default '',
  color text not null default '#3370ff',
  online_status text not null default 'online' check (online_status in ('online', 'busy', 'away', 'invisible')),
  role text not null default 'member' check (role in ('admin', 'member')),
  coins integer not null default 0 check (coins >= 0),
  is_banned boolean not null default false,
  ban_reason text not null default '',
  last_login_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists group_name text not null default '未分组';
alter table public.profiles add column if not exists bio text not null default '';
alter table public.profiles add column if not exists online_status text not null default 'online';
alter table public.profiles add column if not exists role text not null default 'member';
alter table public.profiles add column if not exists coins integer not null default 0;
alter table public.profiles add column if not exists is_banned boolean not null default false;
alter table public.profiles add column if not exists ban_reason text not null default '';
alter table public.profiles add column if not exists last_login_at timestamptz;
alter table public.profiles add column if not exists show_email_to_others boolean not null default true;
alter table public.profiles add column if not exists show_email_to_admin boolean not null default true;
alter table public.profiles drop constraint if exists profiles_online_status_check;
alter table public.profiles add constraint profiles_online_status_check check (online_status in ('online', 'busy', 'away', 'invisible'));
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('admin', 'member'));
alter table public.profiles add column if not exists chat_background text not null default '';
alter table public.profiles add column if not exists avatar_url text not null default '';

-- 主管理员判定须早于所有引用它的 RLS 策略
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and not is_banned
  );
$$;

-- 成员唯一编号：A0001..A9999 → B0001..B9999 → … → Z9999（按注册顺序发号，最多 259,974 人）
alter table public.profiles add column if not exists member_code text;
create unique index if not exists idx_profiles_member_code on public.profiles (member_code) where member_code is not null;

create table if not exists public.member_seq (
  id integer primary key check (id = 1),
  last_no integer not null default 0
);
insert into public.member_seq (id, last_no) values (1, 0) on conflict (id) do nothing;
alter table public.member_seq enable row level security;
drop policy if exists "member seq admin read" on public.member_seq;
create policy "member seq admin read" on public.member_seq for select to authenticated
  using (public.is_admin());

create or replace function public.assign_member_code()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_no integer;
begin
  update public.member_seq set last_no = last_no + 1 where id = 1 returning last_no into v_no;
  if v_no > 26 * 9999 then
    raise exception 'Member ID space exhausted';
  end if;
  new.member_code := chr(65 + ((v_no - 1) / 9999)) || lpad((((v_no - 1) % 9999) + 1)::text, 4, '0');
  return new;
end;
$$;
drop trigger if exists trg_assign_member_code on public.profiles;
create trigger trg_assign_member_code before insert on public.profiles
  for each row execute function public.assign_member_code();

-- 兼容旧库：为已有成员按注册顺序补齐编号，并同步计数器
do $$
declare
  v_max integer := 0;
  v_no integer;
  r record;
begin
  for r in select member_code from public.profiles where member_code is not null loop
    if r.member_code ~ '^[A-Z][0-9]{4}$' then
      v_no := (ascii(left(r.member_code, 1)) - 65) * 9999 + right(r.member_code, 4)::integer;
      if v_no > v_max then v_max := v_no; end if;
    end if;
  end loop;
  update public.member_seq set last_no = greatest(last_no, v_max) where id = 1;
  perform set_config('teamflow.system_write', '1', true);
  for r in select id from public.profiles where member_code is null order by created_at asc, id asc loop
    update public.member_seq set last_no = last_no + 1 where id = 1 returning last_no into v_no;
    update public.profiles set member_code =
      chr(65 + ((v_no - 1) / 9999)) || lpad((((v_no - 1) % 9999) + 1)::text, 4, '0')
    where id = r.id;
  end loop;
  perform set_config('teamflow.system_write', '', true);
end $$;

-- 兼容旧字段迁移（仅当旧列存在时执行）
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='department') then
    execute 'update public.profiles set group_name = department where group_name = ''未分组'' and department is not null and department <> ''协作团队''';
  end if;
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='title') then
    execute 'update public.profiles set bio = title where bio = '''' and title is not null and title <> ''成员''';
  end if;
end $$;

-- 会话与群聊
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null default 'group' check (type in ('direct', 'group')),
  created_by uuid references public.profiles(id) on delete set null,
  pinned boolean not null default false,
  muted boolean not null default false,
  slow_mode boolean not null default false,
  announcement text not null default '',
  announcement_urgent boolean not null default false,
  announcement_acks uuid[] not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.conversations add column if not exists pinned boolean not null default false;
alter table public.conversations add column if not exists muted boolean not null default false;
alter table public.conversations add column if not exists slow_mode boolean not null default false;
alter table public.conversations add column if not exists announcement text not null default '';
alter table public.conversations add column if not exists announcement_urgent boolean not null default false;
alter table public.conversations add column if not exists announcement_acks uuid[] not null default '{}';
alter table public.conversations add column if not exists description text not null default '';
alter table public.conversations add column if not exists allow_invite boolean not null default true;
alter table public.conversations add column if not exists mute_all boolean not null default false;
alter table public.conversations add column if not exists invite_confirm boolean not null default false;
alter table public.conversations add column if not exists is_lobby boolean not null default false;
alter table public.conversations add column if not exists is_assistant boolean not null default false;
alter table public.conversations add column if not exists is_temp boolean not null default false;
alter table public.conversations add column if not exists avatar_url text not null default '';
alter table public.conversations add column if not exists avatar_color text not null default '#3370ff';
create unique index if not exists idx_conversations_single_lobby on public.conversations ((is_lobby)) where is_lobby;

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  group_nickname text,
  last_read_at timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
alter table public.conversation_members add column if not exists role text not null default 'member';
alter table public.conversation_members add column if not exists group_nickname text;
alter table public.conversation_members add column if not exists is_muted boolean not null default false;
alter table public.conversation_members add column if not exists muted_until timestamptz;
alter table public.conversation_members add column if not exists group_title text not null default '';

-- 消息：text / file / system / poll / todo / forward / gift / redpacket / celebrate
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null default '',
  kind text not null default 'text' check (kind in ('text', 'file', 'system', 'poll', 'todo', 'forward', 'gift', 'redpacket', 'celebrate', 'announcement', 'card')),
  meta jsonb,
  created_at timestamptz not null default now()
);
alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check
  check (kind in ('text', 'file', 'system', 'poll', 'todo', 'forward', 'gift', 'redpacket', 'celebrate', 'announcement', 'card'));

-- 项目与待办
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  color text not null default '#3370ff',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  project_id uuid references public.projects(id) on delete set null,
  assignee_id uuid references public.profiles(id) on delete set null,
  creator_id uuid references public.profiles(id) on delete set null,
  due_date date,
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  created_at timestamptz not null default now()
);

-- 通知与强提醒
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null default 'mention',
  title text not null,
  body text not null default '',
  conv_id uuid references public.conversations(id) on delete set null,
  urgent boolean not null default false,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 虚拟金币钱包、流水、背包
create table if not exists public.wallets (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  coins integer not null default 0 check (coins >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.coin_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  delta integer not null,
  reason text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.shop_bag (
  user_id uuid not null references public.profiles(id) on delete cascade,
  item_id text not null,
  qty integer not null default 0 check (qty >= 0),
  primary key (user_id, item_id)
);

-- 管理后台：封禁、举报受理、审计日志
create table if not exists public.bans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  reporter_name text not null default '',
  conv_id uuid,
  conv_name text not null default '',
  target_type text not null default 'message',
  target_id text not null,
  target_name text not null default '',
  snippet text not null default '',
  reason text not null default '',
  detail text not null default '',
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);
alter table public.reports add column if not exists reporter_name text not null default '';
alter table public.reports add column if not exists conv_id uuid;
alter table public.reports add column if not exists conv_name text not null default '';
alter table public.reports add column if not exists target_name text not null default '';
alter table public.reports add column if not exists snippet text not null default '';
alter table public.reports add column if not exists detail text not null default '';
alter table public.reports add column if not exists target_user_id uuid;
-- 举报审批上下文与处置闭环（v26）
alter table public.reports add column if not exists msg_time text not null default '';
alter table public.reports add column if not exists context_before text not null default '[]';
alter table public.reports add column if not exists context_after text not null default '[]';
alter table public.reports add column if not exists resolution text not null default '';
alter table public.reports add column if not exists review_note text not null default '';
alter table public.reports add column if not exists reviewed_by uuid references public.profiles(id) on delete set null;
alter table public.reports add column if not exists reviewed_at timestamptz;

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);

-- 全站公告：管理员面向所有成员发布
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  urgent boolean not null default false,
  pinned boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  acked_by uuid[] not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.announcements add column if not exists urgent boolean not null default false;
alter table public.announcements add column if not exists pinned boolean not null default false;
alter table public.announcements add column if not exists acked_by uuid[] not null default '{}';

-- 公告回复（所有成员可回复）
create table if not exists public.announcement_comments (
  id uuid primary key default gen_random_uuid(),
  announcement_id uuid not null references public.announcements(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  author_name text not null default '成员',
  content text not null,
  created_at timestamptz not null default now()
);

-- 商城定价（管理员后台实时调整，所有成员共享）
create table if not exists public.shop_prices (
  item_id text primary key,
  price integer not null default 0 check (price >= 0),
  updated_at timestamptz not null default now()
);

-- 群签到（每日每人每群一次）
create table if not exists public.group_checkins (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  checkin_date date not null default current_date,
  coins_awarded integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (conversation_id, user_id, checkin_date)
);

-- CCW 作品投币 1:1 核验：绑定共创账号、申请记录、累计已入账投币数
alter table public.profiles add column if not exists ccw_verified_donated integer not null default 0 check (ccw_verified_donated >= 0);

create table if not exists public.ccw_bindings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  ccw_uid text not null unique,
  ccw_name text not null default '',
  verified_donated integer not null default 0 check (verified_donated >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.ccw_donation_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  ccw_uid text not null default '',
  claimed_donated integer not null default 0 check (claimed_donated >= 0),
  approved_donated integer not null default 0 check (approved_donated >= 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  note text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists idx_ccw_verifications_status on public.ccw_donation_verifications(status, created_at desc);

alter table public.group_checkins alter column coins_awarded set default 0;
create index if not exists idx_messages_conv_time on public.messages(conversation_id, created_at);
create index if not exists idx_messages_created_at on public.messages(created_at);
create index if not exists idx_announcements_time on public.announcements(created_at desc);
create index if not exists idx_ann_comments_ann on public.announcement_comments(announcement_id, created_at);
create index if not exists idx_checkins_conv_date on public.group_checkins(conversation_id, checkin_date);
create index if not exists idx_members_user on public.conversation_members(user_id);
create index if not exists idx_notices_user_time on public.notifications(user_id, created_at desc);
create index if not exists idx_todos_status on public.todos(status);
create index if not exists idx_ledger_user_time on public.coin_ledger(user_id, created_at desc);

-- 权限判定函数（security definer 避免 RLS 递归）
create or replace function public.is_conversation_member(cid uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.conversation_members
    where conversation_id = cid and user_id = auth.uid()
  );
$$;

create or replace function public.is_first_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not exists (select 1 from public.profiles where role = 'admin');
$$;

create or replace function public.is_group_admin(cid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.conversation_members
    where conversation_id = cid and user_id = auth.uid() and role in ('owner', 'admin')
  );
$$;

-- 首位注册用户自动成为管理员；金币不赠送，只来自共创世界投币 1:1 核验入账
create or replace function public.init_first_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.profiles where role = 'admin') then
    new.role := 'admin';
    new.coins := coalesce(new.coins, 0);
  end if;
  return new;
end;
$$;
drop trigger if exists trg_init_first_profile on public.profiles;
create trigger trg_init_first_profile before insert on public.profiles
  for each row execute function public.init_first_profile();

-- 统一大群（固定 UUID）：所有注册成员自动加入，管理员为群管理员，其他人为普通成员
create or replace function public.ensure_lobby()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lobby uuid := '00000000-0000-4000-8000-000000000001'::uuid;
  v_admin uuid;
begin
  if not exists (select 1 from public.conversations where id = v_lobby) then
    select id into v_admin from public.profiles where role = 'admin' order by created_at asc limit 1;
    insert into public.conversations (id, name, type, created_by, is_lobby, pinned, description, allow_invite)
    values (v_lobby, 'TeamFlow 大群', 'group', v_admin, true, true, '所有成员加入后自动进入的统一大群', false)
    on conflict (id) do nothing;
  end if;
  return v_lobby;
end;
$$;

create or replace function public.join_lobby_on_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lobby uuid;
begin
  v_lobby := public.ensure_lobby();
  insert into public.conversation_members (conversation_id, user_id, role)
  values (v_lobby, new.id, case when new.role = 'admin' then 'admin' else 'member' end)
  on conflict (conversation_id, user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists trg_join_lobby_on_signup on public.profiles;
create trigger trg_join_lobby_on_signup after insert on public.profiles
  for each row execute function public.join_lobby_on_signup();

-- 兼容旧库：重跑脚本时把已注册成员补齐进统一大群
do $$
declare v_lobby uuid;
begin
  v_lobby := public.ensure_lobby();
  insert into public.conversation_members (conversation_id, user_id, role)
  select v_lobby, p.id, case when p.role = 'admin' then 'admin' else 'member' end
  from public.profiles p
  on conflict (conversation_id, user_id) do nothing;
end $$;

-- 统一大群不可被普通成员退出或改名解散
create or replace function public.protect_lobby()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' and (old.is_lobby or old.is_assistant) and not public.is_admin() then
    raise exception 'System conversations cannot be deleted';
  end if;
  if tg_op = 'UPDATE' and (old.is_lobby or old.is_assistant)
     and (new.is_lobby is distinct from old.is_lobby or new.is_assistant is distinct from old.is_assistant or new.name is distinct from old.name)
     and not public.is_admin() then
    raise exception 'System conversations cannot be modified';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
drop trigger if exists trg_protect_lobby on public.conversations;
create trigger trg_protect_lobby before delete or update on public.conversations
  for each row execute function public.protect_lobby();

-- TeamFlow 小助手：每位新成员注册后自动建立与管理员对接的助手会话
create or replace function public.ensure_assistant_on_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid;
  v_cid uuid;
begin
  if new.role = 'admin' then return new; end if;
  select id into v_admin from public.profiles where role = 'admin' and id <> new.id order by created_at asc limit 1;
  if v_admin is null then return new; end if;
  if exists (
    select 1 from public.conversations c
    join public.conversation_members m on m.conversation_id = c.id
    where c.is_assistant and m.user_id = new.id
  ) then return new; end if;
  insert into public.conversations (name, type, created_by, is_assistant, description)
  values ('TeamFlow 小助手', 'direct', v_admin, true, '由主管理员在管理后台以 TeamFlow 小助手身份代发回复的官方客服会话')
  returning id into v_cid;
  insert into public.conversation_members (conversation_id, user_id, role)
  values (v_cid, new.id, 'member'), (v_cid, v_admin, 'admin');
  insert into public.messages (conversation_id, sender_id, content, kind, meta)
  values (v_cid, v_admin, '欢迎加入 TeamFlow！我是 TeamFlow 小助手，有任何问题可以直接在这里留言，管理员会在后台逐条回复。', 'text', jsonb_build_object('assistant', true));
  return new;
end;
$$;
drop trigger if exists trg_ensure_assistant_on_signup on public.profiles;
create trigger trg_ensure_assistant_on_signup after insert on public.profiles
  for each row execute function public.ensure_assistant_on_signup();

-- 兼容旧库：重跑脚本时为尚未拥有助手会话的成员补齐
do $$
declare v_admin uuid; v_user record; v_cid uuid;
begin
  select id into v_admin from public.profiles where role = 'admin' order by created_at asc limit 1;
  if v_admin is null then return; end if;
  for v_user in select id from public.profiles where id <> v_admin and role <> 'admin' loop
    if not exists (
      select 1 from public.conversations c
      join public.conversation_members m on m.conversation_id = c.id
      where c.is_assistant and m.user_id = v_user.id
    ) then
      insert into public.conversations (name, type, created_by, is_assistant, description)
      values ('TeamFlow 小助手', 'direct', v_admin, true, '由主管理员在管理后台以 TeamFlow 小助手身份代发回复的官方客服会话')
      returning id into v_cid;
      insert into public.conversation_members (conversation_id, user_id, role)
      values (v_cid, v_user.id, 'member'), (v_cid, v_admin, 'admin');
      insert into public.messages (conversation_id, sender_id, content, kind, meta)
      values (v_cid, v_admin, '欢迎加入 TeamFlow！我是 TeamFlow 小助手，有任何问题可以直接在这里留言，管理员会在后台逐条回复。', 'text', jsonb_build_object('assistant', true));
    end if;
  end loop;
end $$;

-- 阻止客户端自行提权、改金币或解除封禁
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('teamflow.system_write', true) = '1' then
    return new;
  end if;
  new.member_code := old.member_code;
  -- 官方头衔仅允许主管理员通过 admin_set_official_title() 发放/撤销
  new.member_title := old.member_title;
  if not public.is_admin() then
    new.role := old.role;
    new.coins := old.coins;
    new.is_banned := old.is_banned;
    new.ban_reason := old.ban_reason;
    new.last_login_at := old.last_login_at;
    new.ccw_verified_donated := old.ccw_verified_donated;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_protect_profile_fields on public.profiles;
create trigger trg_protect_profile_fields before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- 原子金币变动：仅本人或管理员可调用，防客户端直接篡改钱包
create or replace function public.apply_coin_delta(p_user_id uuid, p_delta integer, p_reason text default '')
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_current integer;
  v_next integer;
  v_actual integer;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  if auth.uid() <> p_user_id and not public.is_admin() then raise exception 'Forbidden'; end if;
  insert into public.wallets(user_id, coins) values (p_user_id, 0) on conflict do nothing;
  select coins into v_current from public.wallets where user_id = p_user_id for update;
  v_next := greatest(0, coalesce(v_current, 0) + coalesce(p_delta, 0));
  v_actual := v_next - coalesce(v_current, 0);
  if v_actual = 0 then return 0; end if;
  perform set_config('teamflow.coin_rpc', '1', true);
  update public.wallets set coins = v_next, updated_at = now() where user_id = p_user_id;
  perform set_config('teamflow.coin_rpc', '', true);
  update public.profiles set coins = v_next where id = p_user_id;
  insert into public.coin_ledger(user_id, delta, reason) values (p_user_id, v_actual, coalesce(p_reason, '金币变动'));
  return v_actual;
end;
$$;
-- 多人合力庆祝：群成员点击参与，达到目标人数后原子激活并回传最新进度
create or replace function public.join_celebration(p_message_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_msg public.messages%rowtype;
  v_c jsonb;
  v_uid uuid := auth.uid();
  v_list jsonb;
  v_target integer;
  v_before_active boolean;
  v_active boolean;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  select * into v_msg from public.messages where id = p_message_id for update;
  if not found then raise exception 'Celebration message not found'; end if;
  if not public.is_conversation_member(v_msg.conversation_id) then raise exception 'Forbidden'; end if;
  v_c := coalesce(v_msg.meta -> 'celebrate', '{}'::jsonb);
  if coalesce(v_c ->> 'mode', '') <> 'group' then raise exception 'Not a group celebration'; end if;
  v_before_active := coalesce((v_c ->> 'status') = 'active', false);
  v_list := coalesce(v_c -> 'participants', '[]'::jsonb);
  if not (v_list ? (v_uid::text)) then
    v_list := v_list || to_jsonb(v_uid::text);
  end if;
  v_target := greatest(1, coalesce((v_c ->> 'target')::integer, 3));
  v_active := v_before_active or jsonb_array_length(v_list) >= v_target;
  v_c := jsonb_set(v_c, '{participants}', v_list);
  v_c := jsonb_set(v_c, '{status}', to_jsonb(case when v_active then 'active' else 'pending' end));
  update public.messages set meta = jsonb_set(meta, '{celebrate}', v_c) where id = p_message_id;
  return jsonb_build_object(
    'status', case when v_active then 'active' else 'pending' end,
    'count', jsonb_array_length(v_list),
    'target', v_target,
    'participants', v_list,
    'justActivated', (not v_before_active) and v_active
  );
end;
$$;

-- 全站公告已读确认（仅成员本人追加，不开放整表更新权限）
create or replace function public.ack_announcement(p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  update public.announcements
    set acked_by = array_append(acked_by, v_uid)
    where id = p_id and not (acked_by @> array[v_uid]);
  return found;
end;
$$;

-- 管理员按 CCW 作品投币榜单核准 1:1 入账，只补累计差额，写入金币流水并防重复
create or replace function public.approve_ccw_donation(p_request_id uuid, p_approved_donated integer, p_note text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req public.ccw_donation_verifications%rowtype;
  v_existing integer;
  v_delta integer;
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not public.is_admin() then raise exception 'Forbidden'; end if;
  if p_approved_donated is null or p_approved_donated < 0 then raise exception 'Invalid amount'; end if;
  select * into v_req from public.ccw_donation_verifications where id = p_request_id for update;
  if not found then raise exception 'Verification not found'; end if;
  if v_req.status <> 'pending' then raise exception 'Already reviewed'; end if;
  if exists (select 1 from public.ccw_bindings where user_id = v_req.user_id and ccw_uid <> v_req.ccw_uid) then
    raise exception 'CCW account cannot be rebound';
  end if;
  select coalesce(verified_donated, 0) into v_existing
    from public.ccw_bindings where user_id = v_req.user_id;
  v_delta := greatest(0, p_approved_donated - coalesce(v_existing, 0));
  insert into public.ccw_bindings(user_id, ccw_uid, verified_donated, updated_at)
  values (v_req.user_id, v_req.ccw_uid, p_approved_donated, now())
  on conflict (user_id) do update
    set verified_donated = greatest(public.ccw_bindings.verified_donated, excluded.verified_donated),
        updated_at = now();
  update public.profiles
    set ccw_verified_donated = greatest(coalesce(ccw_verified_donated, 0), p_approved_donated)
    where id = v_req.user_id;
  if v_delta > 0 then
    perform public.apply_coin_delta(v_req.user_id, v_delta, 'CCW 作品投币 1:1 核验' || case when coalesce(p_note, '') <> '' then ' · ' || p_note else '' end);
  end if;
  update public.ccw_donation_verifications
    set status = 'approved', approved_donated = p_approved_donated,
        note = coalesce(nullif(p_note, ''), note),
        reviewed_by = v_uid, reviewed_at = now()
    where id = p_request_id;
  return jsonb_build_object('granted', v_delta, 'total', p_approved_donated, 'user_id', v_req.user_id);
end;
$$;

-- 群资料与群规则仅群主/群管理员或平台管理员可修改
create or replace function public.protect_group_settings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() and not public.is_group_admin(new.id) then
    new.name := old.name;
    new.description := old.description;
    new.announcement := old.announcement;
    new.announcement_urgent := old.announcement_urgent;
    new.announcement_acks := old.announcement_acks;
    new.slow_mode := old.slow_mode;
    new.mute_all := old.mute_all;
    new.allow_invite := old.allow_invite;
    new.invite_confirm := old.invite_confirm;
    new.created_by := old.created_by;
    new.avatar_url := old.avatar_url;
    new.avatar_color := old.avatar_color;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_protect_group_settings on public.conversations;
create trigger trg_protect_group_settings before update on public.conversations
  for each row execute function public.protect_group_settings();

-- 只有群主可授予群管理员或转让群主
create or replace function public.protect_member_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role in ('owner', 'admin') and coalesce(old.role, 'member') not in ('owner', 'admin') then
    if not exists (
      select 1 from public.conversation_members
      where conversation_id = new.conversation_id and user_id = auth.uid() and role = 'owner'
    ) then
      new.role := coalesce(old.role, 'member');
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_protect_member_role on public.conversation_members;
create trigger trg_protect_member_role before update on public.conversation_members
  for each row execute function public.protect_member_role();

-- 群头衔仅群主/群管理员（或站点管理员）可改；禁言同理（v2.0.2 起取消本人自改头衔例外）
create or replace function public.protect_member_extras()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() and not public.is_group_admin(new.conversation_id) then
    new.group_title := old.group_title;
    if new.user_id <> auth.uid() then
      new.is_muted := old.is_muted;
      new.muted_until := old.muted_until;
    end if;
    if new.is_muted <> old.is_muted or new.muted_until is distinct from old.muted_until then
      new.is_muted := old.is_muted;
      new.muted_until := old.muted_until;
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_protect_member_extras on public.conversation_members;
create trigger trg_protect_member_extras before update on public.conversation_members
  for each row execute function public.protect_member_extras();

grant execute on function public.apply_coin_delta(uuid, integer, text) to authenticated;
grant execute on function public.is_first_user() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_conversation_member(uuid) to authenticated;
grant execute on function public.is_group_admin(uuid) to authenticated;
grant execute on function public.join_celebration(uuid) to authenticated;
grant execute on function public.ack_announcement(uuid) to authenticated;
grant execute on function public.approve_ccw_donation(uuid, integer, text) to authenticated;

-- 禁止客户端直接改钱包余额，必须走 apply_coin_delta
create or replace function public.protect_wallet_coins()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(current_setting('teamflow.coin_rpc', true), '') <> '1' and not public.is_admin() then
    new.coins := old.coins;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_protect_wallet_coins on public.wallets;
create trigger trg_protect_wallet_coins before update on public.wallets
  for each row execute function public.protect_wallet_coins();

-- 公开资料视图：普通用户只能通过它查看通讯录，不暴露邮箱、金币、封禁与角色
drop view if exists public.public_profiles;
create view public.public_profiles as
  select id, display_name, group_name, bio, color, online_status, member_code, created_at
  from public.profiles;
grant select on public.public_profiles to authenticated;

alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.projects enable row level security;
alter table public.todos enable row level security;
alter table public.notifications enable row level security;
alter table public.wallets enable row level security;
alter table public.coin_ledger enable row level security;
alter table public.shop_bag enable row level security;
alter table public.bans enable row level security;
alter table public.reports enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.announcements enable row level security;
alter table public.announcement_comments enable row level security;
alter table public.shop_prices enable row level security;
alter table public.group_checkins enable row level security;
alter table public.ccw_bindings enable row level security;
alter table public.ccw_donation_verifications enable row level security;

-- profiles（管理员可查全量；普通用户仅本人）
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated
  using (auth.uid() = id or public.is_admin());
drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles for insert to authenticated
  with check (auth.uid() = id);
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated
  using (auth.uid() = id or public.is_admin());

-- conversations（管理员可查全部群用于管理）
drop policy if exists "conversations read member" on public.conversations;
create policy "conversations read member" on public.conversations for select to authenticated
  using (public.is_conversation_member(id) or public.is_admin());
drop policy if exists "conversations create" on public.conversations;
create policy "conversations create" on public.conversations for insert to authenticated
  with check (auth.uid() = created_by);
drop policy if exists "conversations update member" on public.conversations;
create policy "conversations update member" on public.conversations for update to authenticated
  using (public.is_conversation_member(id) or public.is_admin());
drop policy if exists "conversations delete admin" on public.conversations;
create policy "conversations delete admin" on public.conversations for delete to authenticated
  using (public.is_admin());

-- conversation_members
drop policy if exists "members read" on public.conversation_members;
create policy "members read" on public.conversation_members for select to authenticated
  using (auth.uid() = user_id or public.is_conversation_member(conversation_id) or public.is_admin());
drop policy if exists "members join" on public.conversation_members;
create policy "members join" on public.conversation_members for insert to authenticated
  with check (auth.uid() = user_id or public.is_conversation_member(conversation_id));
drop policy if exists "members leave" on public.conversation_members;
create policy "members leave" on public.conversation_members for delete to authenticated
  using (public.is_admin() or public.is_group_admin(conversation_id)
    or (auth.uid() = user_id and not exists (select 1 from public.conversations where id = conversation_id and (is_lobby or is_assistant))));
drop policy if exists "members update nickname" on public.conversation_members;
create policy "members update nickname" on public.conversation_members for update to authenticated
  using (auth.uid() = user_id or public.is_group_admin(conversation_id) or public.is_admin())
  with check (auth.uid() = user_id or public.is_group_admin(conversation_id) or public.is_admin());

-- messages
drop policy if exists "messages read member" on public.messages;
create policy "messages read member" on public.messages for select to authenticated
  using (public.is_conversation_member(conversation_id) or public.is_admin());
drop policy if exists "messages insert member" on public.messages;
create policy "messages insert member" on public.messages for insert to authenticated
  with check (auth.uid() = sender_id and public.is_conversation_member(conversation_id));
drop policy if exists "messages update own" on public.messages;
create policy "messages update own" on public.messages for update to authenticated
  using ((auth.uid() = sender_id and public.is_conversation_member(conversation_id)) or public.is_admin());

-- projects / todos / notifications
drop policy if exists "projects read" on public.projects;
create policy "projects read" on public.projects for select to authenticated using (true);
drop policy if exists "projects create" on public.projects;
create policy "projects create" on public.projects for insert to authenticated with check (auth.uid() = created_by);

drop policy if exists "todos read" on public.todos;
create policy "todos read" on public.todos for select to authenticated using (true);
drop policy if exists "todos create" on public.todos;
create policy "todos create" on public.todos for insert to authenticated with check (auth.uid() = creator_id);
drop policy if exists "todos update" on public.todos;
create policy "todos update" on public.todos for update to authenticated using (true);
drop policy if exists "todos delete" on public.todos;
create policy "todos delete" on public.todos for delete to authenticated using (true);

drop policy if exists "notices read own" on public.notifications;
create policy "notices read own" on public.notifications for select to authenticated using (auth.uid() = user_id);
drop policy if exists "notices insert" on public.notifications;
create policy "notices insert" on public.notifications for insert to authenticated with check (true);
drop policy if exists "notices update own" on public.notifications;
create policy "notices update own" on public.notifications for update to authenticated using (auth.uid() = user_id);

-- 钱包：本人可读写自己的金币，管理员可读写全部
drop policy if exists "wallets read" on public.wallets;
create policy "wallets read" on public.wallets for select to authenticated
  using (auth.uid() = user_id or public.is_admin());
drop policy if exists "wallets write" on public.wallets;
create policy "wallets write" on public.wallets for insert to authenticated
  with check (auth.uid() = user_id or public.is_admin());
drop policy if exists "wallets update" on public.wallets;
create policy "wallets update" on public.wallets for update to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "ledger read" on public.coin_ledger;
create policy "ledger read" on public.coin_ledger for select to authenticated
  using (auth.uid() = user_id or public.is_admin());
drop policy if exists "ledger insert" on public.coin_ledger;
create policy "ledger insert" on public.coin_ledger for insert to authenticated
  with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "bag read" on public.shop_bag;
create policy "bag read" on public.shop_bag for select to authenticated
  using (auth.uid() = user_id or public.is_admin());
drop policy if exists "bag write" on public.shop_bag;
create policy "bag write" on public.shop_bag for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "bag update" on public.shop_bag;
create policy "bag update" on public.shop_bag for update to authenticated
  using (auth.uid() = user_id);

-- 后台表：仅管理员可访问
drop policy if exists "bans admin" on public.bans;
create policy "bans admin" on public.bans for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "reports read own" on public.reports;
create policy "reports read own" on public.reports for select to authenticated
  using (auth.uid() = reporter_id or public.is_admin());
drop policy if exists "reports insert" on public.reports;
create policy "reports insert" on public.reports for insert to authenticated
  with check (auth.uid() = reporter_id);
drop policy if exists "reports update admin" on public.reports;
create policy "reports update admin" on public.reports for update to authenticated
  using (public.is_admin());
drop policy if exists "audit admin" on public.admin_audit_logs;
create policy "audit admin" on public.admin_audit_logs for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 全站公告：所有人可读，仅管理员可写
drop policy if exists "announcements read" on public.announcements;
create policy "announcements read" on public.announcements for select to authenticated using (true);
drop policy if exists "announcements admin write" on public.announcements;
create policy "announcements admin write" on public.announcements for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 公告回复 / 商城定价 / 群签到
drop policy if exists "ann comments read" on public.announcement_comments;
create policy "ann comments read" on public.announcement_comments for select to authenticated using (true);
drop policy if exists "ann comments insert" on public.announcement_comments;
create policy "ann comments insert" on public.announcement_comments for insert to authenticated
  with check (auth.uid() = author_id);
drop policy if exists "ann comments delete own" on public.announcement_comments;
create policy "ann comments delete own" on public.announcement_comments for delete to authenticated
  using (auth.uid() = author_id or public.is_admin());

drop policy if exists "shop prices read" on public.shop_prices;
create policy "shop prices read" on public.shop_prices for select to authenticated using (true);
drop policy if exists "shop prices admin write" on public.shop_prices;
create policy "shop prices admin write" on public.shop_prices for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "checkins read" on public.group_checkins;
create policy "checkins read" on public.group_checkins for select to authenticated
  using (auth.uid() = user_id or public.is_conversation_member(conversation_id) or public.is_admin());
drop policy if exists "checkins insert own" on public.group_checkins;
create policy "checkins insert own" on public.group_checkins for insert to authenticated
  with check (auth.uid() = user_id and public.is_conversation_member(conversation_id));

-- CCW 投币绑定与核验：本人可读/提交，管理员核准入账
drop policy if exists "ccw bindings read" on public.ccw_bindings;
create policy "ccw bindings read" on public.ccw_bindings for select to authenticated
  using (auth.uid() = user_id or public.is_admin());
drop policy if exists "ccw bindings admin write" on public.ccw_bindings;
create policy "ccw bindings admin write" on public.ccw_bindings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "ccw verifications read" on public.ccw_donation_verifications;
create policy "ccw verifications read" on public.ccw_donation_verifications for select to authenticated
  using (auth.uid() = user_id or public.is_admin());
drop policy if exists "ccw verifications insert own" on public.ccw_donation_verifications;
create policy "ccw verifications insert own" on public.ccw_donation_verifications for insert to authenticated
  with check (auth.uid() = user_id and status = 'pending');
drop policy if exists "ccw verifications admin update" on public.ccw_donation_verifications;
create policy "ccw verifications admin update" on public.ccw_donation_verifications for update to authenticated
  using (public.is_admin());

-- 实时订阅（Supabase 免费版包含 Postgres Changes）
do $$
declare t text;
begin
  foreach t in array array['messages', 'notifications', 'todos', 'conversations', 'profiles', 'conversation_members', 'wallets', 'coin_ledger', 'reports', 'bans', 'shop_bag', 'announcements', 'announcement_comments', 'shop_prices', 'group_checkins', 'ccw_bindings', 'ccw_donation_verifications'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = t) then
      execute 'alter publication supabase_realtime add table public.' || t;
    end if;
  end loop;
end $$;

-- 文件存储桶（免费版 1 GB，单文件上限 50 MB）
insert into storage.buckets (id, name, public, file_size_limit)
values ('chat', 'chat', false, 52428800)
on conflict (id) do nothing;

drop policy if exists "chat files read" on storage.objects;
create policy "chat files read" on storage.objects for select to authenticated
  using (bucket_id = 'chat');
drop policy if exists "chat files upload" on storage.objects;
create policy "chat files upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'chat' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "chat files read own folder" on storage.objects;
drop policy if exists "chat files delete own folder" on storage.objects;
create policy "chat files delete own folder" on storage.objects for delete to authenticated
  using (bucket_id = 'chat' and (storage.foldername(name))[1] = auth.uid()::text);

/* ============================================================================
 * 扩展模块（可重复运行）：副管理员权限 / 公告提醒 / 团队认证 / 圈子 / 反馈 / 90 天保留
 * 角色约定：profiles.role = 'admin' 且仅此一人为「主管理员」；
 *          副管理员通过 sub_admin_grants 授权，按细粒度权限履职，主管理员可查全部日志。
 * 权限清单：
 *   announcement.publish 发布与编辑全站公告
 *   user.coins 调整金币   user.ban 封禁解封   user.manage 查看成员资料
 *   group.manage 群聊管理  report.handle 举报与反馈受理
 *   shop.price 商城定价   assistant.reply 小助手代发
 *   ccw.approve CCW 投币核验  team.approve 团队审批与申请编号
 *   audit.view 查看全部管理员操作日志
 * ========================================================================== */

alter table public.profiles add column if not exists member_title text not null default '';
alter table public.profiles add column if not exists terms_accepted_at timestamptz;
create index if not exists idx_profiles_member_code_lookup on public.profiles (member_code);

create table if not exists public.sub_admin_grants (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  granted_by uuid references public.profiles(id) on delete set null,
  permissions text[] not null default '{}',
  note text not null default '',
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_by uuid references public.profiles(id) on delete set null
);

create table if not exists public.team_application_codes (
  code text primary key,
  created_by uuid references public.profiles(id) on delete set null,
  note text not null default '',
  used_by uuid references public.profiles(id) on delete set null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  avatar_color text not null default '#3370ff',
  avatar_url text not null default '',
  owner_id uuid not null references public.profiles(id) on delete cascade,
  application_code text not null references public.team_application_codes(code),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  official boolean not null default false,
  badge_title text not null default '',
  review_note text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists idx_teams_owner on public.teams(owner_id, status);

-- 允许成员直接向管理员提交团队创建申请（无申请编号），并支持自定义企业头像与背景
alter table public.teams alter column application_code drop not null;
alter table public.teams add column if not exists banner_url text not null default '';

create table if not exists public.team_members (
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  title text not null default '',
  joined_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

create table if not exists public.moments (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null default '',
  images jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_moments_time on public.moments(created_at desc);

create table if not exists public.moment_likes (
  moment_id uuid not null references public.moments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (moment_id, user_id)
);

create table if not exists public.moment_comments (
  id uuid primary key default gen_random_uuid(),
  moment_id uuid not null references public.moments(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  author_name text not null default '成员',
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_moment_comments_moment on public.moment_comments(moment_id, created_at);

create table if not exists public.feedbacks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null default 'feedback' check (type in ('feedback', 'appeal')),
  subject text not null default '',
  content text not null,
  status text not null default 'open' check (status in ('open', 'processing', 'resolved')),
  reply text not null default '',
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  seen_at timestamptz
);
create index if not exists idx_feedbacks_user on public.feedbacks(user_id, created_at desc);

alter table public.admin_audit_logs add column if not exists actor_role text not null default 'owner';
alter table public.admin_audit_logs add column if not exists actor_code text not null default '';
create index if not exists idx_audit_time on public.admin_audit_logs(created_at desc);
create index if not exists idx_audit_admin on public.admin_audit_logs(admin_id, created_at desc);

-- 细粒度权限判定（security definer 避免 RLS 递归）
create or replace function public.is_manager()
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.sub_admin_grants
    where user_id = auth.uid() and revoked_at is null
  );
$$;

create or replace function public.has_permission(p_perm text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.sub_admin_grants
    where user_id = auth.uid() and revoked_at is null and p_perm = any(permissions)
  );
$$;

-- 按成员唯一编号解析登录邮箱（仅返回邮箱，供 ID+密码 / ID+验证码登录使用）
create or replace function public.login_email_by_code(p_code text)
returns text language plpgsql security definer set search_path = public as $$
declare v_email text;
begin
  if p_code is null or upper(p_code) !~ '^[A-Z][0-9]{4}$' then
    raise exception '成员 ID 格式应为 A0001';
  end if;
  select email into v_email from public.profiles where member_code = upper(p_code) limit 1;
  if v_email is null or v_email = '' then raise exception '成员 ID 不存在'; end if;
  return v_email;
end;
$$;

-- 统一写审计日志：副管理员的任何后台动作都经此函数落库，主管理员可随时查看
create or replace function public.admin_write_log(p_action text, p_detail text default '')
returns uuid language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_id uuid; v_role text; v_code text;
begin
  if v_uid is null or not public.is_manager() then raise exception 'Forbidden'; end if;
  select case when role = 'admin' then 'owner' else 'sub_admin' end, coalesce(member_code, '')
    into v_role, v_code from public.profiles where id = v_uid;
  insert into public.admin_audit_logs (admin_id, action, detail, actor_role, actor_code)
  values (v_uid, coalesce(p_action, '操作'), coalesce(p_detail, ''), coalesce(v_role, 'sub_admin'), coalesce(v_code, ''))
  returning id into v_id;
  return v_id;
end;
$$;

-- 主管理员任命/改权/撤销副管理员
create or replace function public.grant_sub_admin(p_code text, p_permissions text[], p_note text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid; v_allowed text[] := array[
  'announcement.publish','user.coins','user.ban','user.manage','group.manage',
  'report.handle','shop.price','assistant.reply','ccw.approve','team.approve','audit.view'
]; v_clean text[]; v_name text;
begin
  if not public.is_admin() then raise exception '只有主管理员可以任命副管理员'; end if;
  if p_code is null or upper(p_code) !~ '^[A-Z][0-9]{4}$' then raise exception '成员 ID 格式应为 A0001'; end if;
  select id, display_name into v_uid, v_name from public.profiles where member_code = upper(p_code);
  if v_uid is null then raise exception '成员 ID 不存在'; end if;
  if v_uid = auth.uid() then raise exception '不能将主管理员设为副管理员'; end if;
  select coalesce(array_agg(x), '{}'::text[]) into v_clean
    from unnest(coalesce(p_permissions, '{}'::text[])) x where x = any(v_allowed);
  if coalesce(array_length(v_clean, 1), 0) = 0 then raise exception '请至少授予一项有效权限'; end if;
  insert into public.sub_admin_grants (user_id, granted_by, permissions, note, created_at)
  values (v_uid, auth.uid(), v_clean, coalesce(p_note, ''), now())
  on conflict (user_id) do update
    set granted_by = excluded.granted_by, permissions = excluded.permissions,
        note = excluded.note, revoked_at = null, revoked_by = null;
  insert into public.notifications (user_id, type, title, body, urgent)
  values (v_uid, 'role', '任命通知：副管理员',
    '主管理员已任命你为 TeamFlow 副管理员，授予权限：' || array_to_string(v_clean, '、') ||
    case when coalesce(p_note, '') <> '' then '。备注：' || p_note else '' end, true);
  perform public.admin_write_log('任命副管理员', upper(p_code) || ' ' || coalesce(v_name, '') || ' · 权限 ' || array_to_string(v_clean, '、'));
  return jsonb_build_object('user_id', v_uid, 'code', upper(p_code), 'permissions', to_jsonb(v_clean));
end;
$$;

create or replace function public.revoke_sub_admin(p_code text)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_uid uuid; v_name text;
begin
  if not public.is_admin() then raise exception '只有主管理员可以撤销副管理员'; end if;
  if p_code is null or upper(p_code) !~ '^[A-Z][0-9]{4}$' then raise exception '成员 ID 格式应为 A0001'; end if;
  select id, display_name into v_uid, v_name from public.profiles where member_code = upper(p_code);
  if v_uid is null then raise exception '成员 ID 不存在'; end if;
  update public.sub_admin_grants set revoked_at = now(), revoked_by = auth.uid()
    where user_id = v_uid and revoked_at is null;
  insert into public.notifications (user_id, type, title, body)
  values (v_uid, 'role', '权限变更通知', '主管理员已撤销你的副管理员权限。');
  perform public.admin_write_log('撤销副管理员', upper(p_code) || ' ' || coalesce(v_name, ''));
  return found;
end;
$$;

-- 团队申请编号发放（可指定接收成员 ID，发放后在消息与公告提醒中通知本人）
drop function if exists public.issue_team_application_code(text, text);
create or replace function public.issue_team_application_code(p_code text, p_note text default '', p_target_code text default '')
returns text language plpgsql security definer set search_path = public as $$
declare
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_target text := upper(btrim(coalesce(p_target_code, '')));
  v_uid uuid;
  v_admin uuid := auth.uid();
  v_conv uuid;
begin
  if not public.has_permission('team.approve') then raise exception '无团队审批权限'; end if;
  if v_code !~ '^[A-Z0-9_-]{4,24}$' then raise exception '申请编号需为 4–24 位字母、数字、下划线或连字符'; end if;
  insert into public.team_application_codes (code, created_by, note)
  values (v_code, v_admin, coalesce(p_note, ''))
  on conflict (code) do nothing;
  if not found then raise exception '该申请编号已存在'; end if;
  if v_target <> '' then
    if v_target !~ '^[A-Z][0-9]{4}$' then raise exception '接收成员 ID 格式应为 A0001'; end if;
    select id into v_uid from public.profiles where member_code = v_target;
    if v_uid is null then raise exception '接收成员 ID 不存在'; end if;
    insert into public.notifications (user_id, type, title, body, urgent)
    values (v_uid, 'team', '团队申请编号已下发',
      '管理员向你发放了申请编号「' || v_code || '」，请前往「团队」页填写团队信息并提交认证。' ||
      case when coalesce(p_note, '') <> '' then ' 备注：' || p_note else '' end, true);
    select c.id into v_conv from public.conversations c
      join public.conversation_members m on m.conversation_id = c.id
      where c.is_assistant and m.user_id = v_uid limit 1;
    if v_conv is not null then
      insert into public.messages (conversation_id, sender_id, content, kind, meta)
      values (v_conv, v_admin, '【团队申请编号通知】管理员已为你下发编号 ' || v_code ||
        '，请在左侧「团队」页点击「填写申请编号」，填好团队名称、简介与头像配色后提交认证。', 'text', jsonb_build_object('assistant', true, 'team_notice', v_code));
    end if;
  end if;
  perform public.admin_write_log('发放团队申请编号',
    v_code || case when v_target <> '' then ' → ' || v_target else '' end ||
    case when coalesce(p_note, '') <> '' then ' · ' || p_note else '' end);
  return v_code;
end;
$$;

-- 成员直接向管理员提交团队创建申请（无需编号，管理员可见名称/简介/头像与背景）
create or replace function public.submit_team_request(p_name text, p_description text default '', p_avatar_color text default '#3370ff', p_avatar_url text default '', p_banner_url text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_name text := btrim(coalesce(p_name, ''));
  v_color text := coalesce(nullif(btrim(coalesce(p_avatar_color, '')), ''), '#3370ff');
  v_team public.teams%rowtype;
  v_code text;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if v_name = '' then raise exception '请填写团队名称'; end if;
  insert into public.teams (name, description, avatar_color, avatar_url, banner_url, owner_id, application_code, status, created_by)
  values (v_name, coalesce(p_description, ''), v_color, coalesce(p_avatar_url, ''), coalesce(p_banner_url, ''), v_uid, null, 'pending', v_uid)
  returning * into v_team;
  insert into public.team_members (team_id, user_id, role) values (v_team.id, v_uid, 'owner');
  select coalesce(member_code, '') into v_code from public.profiles where id = v_uid;
  insert into public.notifications (user_id, type, title, body, urgent)
  select p.id, 'team', '新的团队创建申请',
    '成员 ' || coalesce(v_code, '未知编号') || ' 申请创建团队「' || v_name || '」：' ||
    left(coalesce(v_team.description, ''), 80) || '（头像配色 ' || v_color ||
    case when coalesce(v_team.avatar_url, '') <> '' then ' · 已上传企业头像' else '' end ||
    case when coalesce(v_team.banner_url, '') <> '' then ' · 已上传企业背景' else '' end || '）', true
  from public.profiles p where p.role = 'admin' and not p.is_banned;
  perform public.admin_write_log('收到团队创建申请', v_code || ' · ' || v_name || ' · ' || v_color);
  return to_jsonb(v_team);
end;
$$;

create or replace function public.apply_for_team(p_code text, p_name text, p_description text default '', p_avatar_color text default '#3370ff', p_avatar_url text default '', p_banner_url text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_code text := upper(btrim(coalesce(p_code, ''))); v_uid uuid := auth.uid(); v_team public.teams%rowtype;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if btrim(coalesce(p_name, '')) = '' then raise exception '请填写团队名称'; end if;
  update public.team_application_codes set used_by = v_uid, used_at = now()
    where code = v_code and used_by is null;
  if not found then raise exception '申请编号不存在或已被使用'; end if;
  insert into public.teams (name, description, avatar_color, avatar_url, banner_url, owner_id, application_code, status, created_by)
  values (btrim(p_name), coalesce(p_description, ''), coalesce(p_avatar_color, '#3370ff'), coalesce(p_avatar_url, ''), coalesce(p_banner_url, ''), v_uid, v_code, 'pending', v_uid)
  returning * into v_team;
  insert into public.team_members (team_id, user_id, role) values (v_team.id, v_uid, 'owner');
  perform public.admin_write_log('提交团队创建申请', v_code || ' · ' || btrim(p_name));
  return to_jsonb(v_team);
end;
$$;

create or replace function public.review_team_application(p_team_id uuid, p_approve boolean, p_title text default '', p_note text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_team public.teams%rowtype; v_title text := btrim(coalesce(p_title, ''));
begin
  if not public.has_permission('team.approve') then raise exception '无团队审批权限'; end if;
  select * into v_team from public.teams where id = p_team_id for update;
  if not found then raise exception '团队申请不存在'; end if;
  if v_team.status <> 'pending' then raise exception '该申请已处理'; end if;
  if p_approve and v_title = '' then raise exception '请填写团队认证名称'; end if;
  update public.teams
    set status = case when p_approve then 'approved' else 'rejected' end,
        official = p_approve,
        badge_title = case when p_approve then v_title else '' end,
        review_note = coalesce(p_note, ''), reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_team_id
    returning * into v_team;
  if p_approve then
    update public.team_members set title = v_title where team_id = v_team.id and user_id = v_team.owner_id;
    insert into public.notifications (user_id, type, title, body, urgent)
    values (v_team.owner_id, 'team', '团队认证通过', '「' || v_team.name || '」已通过审核，认证名称「' || v_title || '」（不作为个人头衔显示）。', true);
  else
    insert into public.notifications (user_id, type, title, body)
    values (v_team.owner_id, 'team', '团队申请未通过', '「' || v_team.name || '」未通过审核' || case when coalesce(p_note, '') <> '' then '：' || p_note else '' end);
  end if;
  perform public.admin_write_log(case when p_approve then '通过团队认证' else '驳回团队申请' end,
    v_team.name || case when p_approve then ' · 头衔 ' || v_title else '' end);
  return to_jsonb(v_team);
end;
$$;

-- 意见反馈 / 处罚申诉统一受理接口
create or replace function public.submit_feedback(p_type text, p_subject text, p_content text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_id uuid;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if btrim(coalesce(p_content, '')) = '' then raise exception '请填写内容'; end if;
  insert into public.feedbacks (user_id, type, subject, content)
  values (v_uid, case when p_type = 'appeal' then 'appeal' else 'feedback' end,
    coalesce(btrim(p_subject), '用户反馈'), btrim(p_content))
  returning id into v_id;
  return v_id;
end;
$$;

-- 消息保留策略：默认 90 天，主管理员可手动或每日触发一次自动清理
create or replace function public.cleanup_old_messages(p_days integer default 90)
returns integer language plpgsql security definer set search_path = public as $$
declare v_days integer := greatest(30, coalesce(p_days, 90)); v_count integer;
begin
  if not public.is_admin() then raise exception '只有主管理员可以清理历史消息'; end if;
  delete from public.messages where created_at < now() - (v_days || ' days')::interval;
  get diagnostics v_count = row_count;
  perform public.admin_write_log('清理过期消息', v_days || ' 天前消息已清理 ' || v_count || ' 条');
  return v_count;
end;
$$;

create or replace function public.record_terms_acceptance()
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  perform set_config('teamflow.system_write', '1', true);
  update public.profiles set terms_accepted_at = now()
    where id = auth.uid() and terms_accepted_at is null;
  perform set_config('teamflow.system_write', '', true);
  return true;
end;
$$;

-- 覆盖旧版权限函数副管理员可用的部分
create or replace function public.apply_coin_delta(p_user_id uuid, p_delta integer, p_reason text default '')
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_current integer;
  v_next integer;
  v_actual integer;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  if auth.uid() <> p_user_id and not public.has_permission('user.coins') then raise exception 'Forbidden'; end if;
  insert into public.wallets(user_id, coins) values (p_user_id, 0) on conflict do nothing;
  select coins into v_current from public.wallets where user_id = p_user_id for update;
  v_next := greatest(0, coalesce(v_current, 0) + coalesce(p_delta, 0));
  v_actual := v_next - coalesce(v_current, 0);
  if v_actual = 0 then return 0; end if;
  perform set_config('teamflow.coin_rpc', '1', true);
  update public.wallets set coins = v_next, updated_at = now() where user_id = p_user_id;
  perform set_config('teamflow.coin_rpc', '', true);
  update public.profiles set coins = v_next where id = p_user_id;
  insert into public.coin_ledger(user_id, delta, reason) values (p_user_id, v_actual, coalesce(p_reason, '金币变动'));
  return v_actual;
end;
$$;

create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('teamflow.system_write', true) = '1' then
    return new;
  end if;
  new.member_code := old.member_code;
  -- 官方头衔仅允许主管理员通过 admin_set_official_title() 发放/撤销
  new.member_title := old.member_title;
  if not public.is_admin() then
    new.role := old.role;
    new.coins := old.coins;
    new.member_title := old.member_title;
    new.terms_accepted_at := old.terms_accepted_at;
    new.last_login_at := old.last_login_at;
    new.ccw_verified_donated := old.ccw_verified_donated;
  end if;
  if not public.has_permission('user.ban') then
    new.is_banned := old.is_banned;
    new.ban_reason := old.ban_reason;
  end if;
  return new;
end;
$$;

create or replace function public.protect_lobby()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' and (old.is_lobby or old.is_assistant) and not public.has_permission('group.manage') then
    raise exception 'System conversations cannot be deleted';
  end if;
  if tg_op = 'UPDATE' and (old.is_lobby or old.is_assistant)
     and (new.is_lobby is distinct from old.is_lobby or new.is_assistant is distinct from old.is_assistant or new.name is distinct from old.name)
     and not public.has_permission('group.manage') then
    raise exception 'System conversations cannot be modified';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create or replace function public.protect_group_settings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_permission('group.manage') and not public.is_group_admin(new.id) then
    new.name := old.name;
    new.description := old.description;
    new.announcement := old.announcement;
    new.announcement_urgent := old.announcement_urgent;
    new.announcement_acks := old.announcement_acks;
    new.slow_mode := old.slow_mode;
    new.mute_all := old.mute_all;
    new.allow_invite := old.allow_invite;
    new.invite_confirm := old.invite_confirm;
    new.created_by := old.created_by;
  end if;
  return new;
end;
$$;

create or replace function public.protect_member_extras()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_permission('group.manage') and not public.is_group_admin(new.conversation_id) then
    if new.user_id <> auth.uid() then
      new.group_title := old.group_title;
      new.is_muted := old.is_muted;
      new.muted_until := old.muted_until;
    end if;
    if new.is_muted <> old.is_muted or new.muted_until is distinct from old.muted_until then
      new.is_muted := old.is_muted;
      new.muted_until := old.muted_until;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.approve_ccw_donation(p_request_id uuid, p_approved_donated integer, p_note text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req public.ccw_donation_verifications%rowtype;
  v_existing integer;
  v_delta integer;
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not public.has_permission('ccw.approve') then raise exception 'Forbidden'; end if;
  if p_approved_donated is null or p_approved_donated < 0 then raise exception 'Invalid amount'; end if;
  select * into v_req from public.ccw_donation_verifications where id = p_request_id for update;
  if not found then raise exception 'Verification not found'; end if;
  if v_req.status <> 'pending' then raise exception 'Already reviewed'; end if;
  if exists (select 1 from public.ccw_bindings where user_id = v_req.user_id and ccw_uid <> v_req.ccw_uid) then
    raise exception 'CCW account cannot be rebound';
  end if;
  select coalesce(verified_donated, 0) into v_existing
    from public.ccw_bindings where user_id = v_req.user_id;
  v_delta := greatest(0, p_approved_donated - coalesce(v_existing, 0));
  insert into public.ccw_bindings(user_id, ccw_uid, verified_donated, updated_at)
  values (v_req.user_id, v_req.ccw_uid, p_approved_donated, now())
  on conflict (user_id) do update
    set verified_donated = greatest(public.ccw_bindings.verified_donated, excluded.verified_donated),
        updated_at = now();
  update public.profiles
    set ccw_verified_donated = greatest(coalesce(ccw_verified_donated, 0), p_approved_donated)
    where id = v_req.user_id;
  if v_delta > 0 then
    perform public.apply_coin_delta(v_req.user_id, v_delta, 'CCW 作品投币 1:1 核验' || case when coalesce(p_note, '') <> '' then ' · ' || p_note else '' end);
  end if;
  update public.ccw_donation_verifications
    set status = 'approved', approved_donated = p_approved_donated,
        note = coalesce(nullif(p_note, ''), note),
        reviewed_by = v_uid, reviewed_at = now()
    where id = p_request_id;
  return jsonb_build_object('granted', v_delta, 'total', p_approved_donated, 'user_id', v_req.user_id);
end;
$$;

-- 公开资料视图增加官方认证头衔
drop view if exists public.public_profiles;
create view public.public_profiles as
  select id, display_name, group_name, bio, color, online_status, member_code, member_title, avatar_url, created_at
  from public.profiles;
grant select on public.public_profiles to authenticated;

-- 新表 RLS
alter table public.sub_admin_grants enable row level security;
alter table public.team_application_codes enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.moments enable row level security;
alter table public.moment_likes enable row level security;
alter table public.moment_comments enable row level security;
alter table public.feedbacks enable row level security;

drop policy if exists "sub admin grants read" on public.sub_admin_grants;
create policy "sub admin grants read" on public.sub_admin_grants for select to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "team codes read" on public.team_application_codes;
create policy "team codes read" on public.team_application_codes for select to authenticated
  using (auth.uid() = used_by or public.has_permission('team.approve'));

drop policy if exists "teams read" on public.teams;
create policy "teams read" on public.teams for select to authenticated using (true);

drop policy if exists "team members read" on public.team_members;
create policy "team members read" on public.team_members for select to authenticated using (true);

drop policy if exists "moments read" on public.moments;
create policy "moments read" on public.moments for select to authenticated using (true);
drop policy if exists "moments insert own" on public.moments;
create policy "moments insert own" on public.moments for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "moments delete own" on public.moments;
create policy "moments delete own" on public.moments for delete to authenticated
  using (auth.uid() = author_id or public.is_manager());

drop policy if exists "moment likes read" on public.moment_likes;
create policy "moment likes read" on public.moment_likes for select to authenticated using (true);
drop policy if exists "moment likes insert own" on public.moment_likes;
create policy "moment likes insert own" on public.moment_likes for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "moment likes delete own" on public.moment_likes;
create policy "moment likes delete own" on public.moment_likes for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "moment comments read" on public.moment_comments;
create policy "moment comments read" on public.moment_comments for select to authenticated using (true);
drop policy if exists "moment comments insert own" on public.moment_comments;
create policy "moment comments insert own" on public.moment_comments for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "moment comments delete own" on public.moment_comments;
create policy "moment comments delete own" on public.moment_comments for delete to authenticated
  using (auth.uid() = author_id or public.is_manager());

drop policy if exists "feedbacks read" on public.feedbacks;
create policy "feedbacks read" on public.feedbacks for select to authenticated
  using (auth.uid() = user_id or public.has_permission('report.handle'));
drop policy if exists "feedbacks update manager" on public.feedbacks;
create policy "feedbacks update manager" on public.feedbacks for update to authenticated
  using (public.has_permission('report.handle'));

-- 覆盖旧有管理员相关策略，按细粒度权限放行
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated
  using (auth.uid() = id or public.is_manager());
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated
  using (auth.uid() = id or public.is_manager());
drop policy if exists "conversations read member" on public.conversations;
create policy "conversations read member" on public.conversations for select to authenticated
  using (public.is_conversation_member(id) or public.is_manager());
drop policy if exists "conversations update member" on public.conversations;
create policy "conversations update member" on public.conversations for update to authenticated
  using (public.is_conversation_member(id) or public.has_permission('group.manage'));
drop policy if exists "conversations delete admin" on public.conversations;
create policy "conversations delete admin" on public.conversations for delete to authenticated
  using (public.has_permission('group.manage'));
drop policy if exists "members read" on public.conversation_members;
create policy "members read" on public.conversation_members for select to authenticated
  using (auth.uid() = user_id or public.is_conversation_member(conversation_id) or public.is_manager());
drop policy if exists "members leave" on public.conversation_members;
create policy "members leave" on public.conversation_members for delete to authenticated
  using (public.has_permission('group.manage') or public.is_group_admin(conversation_id)
    or (auth.uid() = user_id and not exists (select 1 from public.conversations where id = conversation_id and (is_lobby or is_assistant))));
drop policy if exists "messages read member" on public.messages;
create policy "messages read member" on public.messages for select to authenticated
  using (public.is_conversation_member(conversation_id) or public.is_manager());
drop policy if exists "wallets read" on public.wallets;
create policy "wallets read" on public.wallets for select to authenticated
  using (auth.uid() = user_id or public.has_permission('user.coins'));
drop policy if exists "ledger read" on public.coin_ledger;
create policy "ledger read" on public.coin_ledger for select to authenticated
  using (auth.uid() = user_id or public.has_permission('user.coins'));
drop policy if exists "bans admin" on public.bans;
create policy "bans admin" on public.bans for all to authenticated
  using (public.has_permission('user.ban')) with check (public.has_permission('user.ban'));
drop policy if exists "reports read own" on public.reports;
create policy "reports read own" on public.reports for select to authenticated
  using (auth.uid() = reporter_id or public.has_permission('report.handle'));
drop policy if exists "reports update admin" on public.reports;
create policy "reports update admin" on public.reports for update to authenticated
  using (public.has_permission('report.handle'));
drop policy if exists "audit admin" on public.admin_audit_logs;
create policy "audit admin" on public.admin_audit_logs for select to authenticated
  using (public.is_admin() or admin_id = auth.uid() or public.has_permission('audit.view'));
drop policy if exists "audit insert manager" on public.admin_audit_logs;
create policy "audit insert manager" on public.admin_audit_logs for insert to authenticated
  with check (admin_id = auth.uid() and public.is_manager());
drop policy if exists "announcements admin write" on public.announcements;
create policy "announcements admin write" on public.announcements for all to authenticated
  using (public.has_permission('announcement.publish')) with check (public.has_permission('announcement.publish'));
drop policy if exists "shop prices admin write" on public.shop_prices;
create policy "shop prices admin write" on public.shop_prices for all to authenticated
  using (public.has_permission('shop.price')) with check (public.has_permission('shop.price'));
drop policy if exists "ccw bindings admin write" on public.ccw_bindings;
create policy "ccw bindings admin write" on public.ccw_bindings for all to authenticated
  using (public.has_permission('ccw.approve')) with check (public.has_permission('ccw.approve'));
drop policy if exists "ccw verifications admin update" on public.ccw_donation_verifications;
create policy "ccw verifications admin update" on public.ccw_donation_verifications for update to authenticated
  using (public.has_permission('ccw.approve'));

-- 存储目录读取策略（依赖 is_manager，须在函数定义之后创建）
drop policy if exists "chat files read own folder" on storage.objects;
create policy "chat files read own folder" on storage.objects for select to authenticated
  using (bucket_id = 'chat' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_manager()));

grant execute on function public.is_manager() to authenticated;
grant execute on function public.has_permission(text) to authenticated;
grant execute on function public.login_email_by_code(text) to anon, authenticated;
grant execute on function public.admin_write_log(text, text) to authenticated;
grant execute on function public.grant_sub_admin(text, text[], text) to authenticated;
grant execute on function public.revoke_sub_admin(text) to authenticated;
grant execute on function public.issue_team_application_code(text, text, text) to authenticated;
grant execute on function public.apply_for_team(text, text, text, text, text, text) to authenticated;
grant execute on function public.submit_team_request(text, text, text, text, text) to authenticated;
grant execute on function public.review_team_application(uuid, boolean, text, text) to authenticated;
grant execute on function public.cleanup_old_messages(integer) to authenticated;
grant execute on function public.record_terms_acceptance() to authenticated;

-- 新表加入实时订阅
do $$
declare t text;
begin
  foreach t in array array['sub_admin_grants', 'team_application_codes', 'teams', 'team_members', 'moments', 'moment_likes', 'moment_comments', 'feedbacks', 'admin_audit_logs'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = t) then
      execute 'alter publication supabase_realtime add table public.' || t;
    end if;
  end loop;
end $$;

/* ============================================================================
 * v28：主/副管理员任期；团队审批时间段与团队任期；审批通过后发编号、凭编号建团；
 *      待定 / 撤回 / 驳回 / 延期；创建者身份验证后解散团队；到期自动失效
 * ========================================================================== */

-- 1) 任期字段
alter table public.profiles add column if not exists admin_term_start timestamptz not null default now();
alter table public.profiles add column if not exists admin_term_end timestamptz;
alter table public.sub_admin_grants add column if not exists expires_at timestamptz;
alter table public.sub_admin_grants add column if not exists term_days integer not null default 0;

-- 2) 团队详细信息 / 审批时间段 / 团队任期 / 编号有效期 / 解散记录
alter table public.team_application_codes add column if not exists expires_at timestamptz;
alter table public.team_application_codes add column if not exists team_id uuid;
alter table public.team_application_codes add column if not exists issued_to uuid references public.profiles(id) on delete set null;
alter table public.team_application_codes add column if not exists revoked_at timestamptz;

alter table public.teams drop constraint if exists teams_status_check;
alter table public.teams add constraint teams_status_check
  check (status in ('pending', 'on_hold', 'approved', 'rejected', 'withdrawn', 'active', 'expired', 'dissolved'));
alter table public.teams add column if not exists contact text not null default '';
alter table public.teams add column if not exists purpose text not null default '';
alter table public.teams add column if not exists scale text not null default '';
alter table public.teams add column if not exists review_window_days integer not null default 30;
alter table public.teams add column if not exists review_deadline timestamptz;
alter table public.teams add column if not exists term_days integer not null default 365;
alter table public.teams add column if not exists code_expires_at timestamptz;
alter table public.teams add column if not exists expires_at timestamptz;
alter table public.teams add column if not exists approved_at timestamptz;
alter table public.teams add column if not exists dissolved_at timestamptz;
alter table public.teams add column if not exists dissolved_by uuid references public.profiles(id) on delete set null;
create index if not exists idx_teams_lifecycle on public.teams (status, review_deadline, code_expires_at, expires_at);

-- 3) 任期生效判定：主管理员与副管理员均受任期约束
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and not is_banned
      and (admin_term_end is null or admin_term_end > now())
  );
$$;

create or replace function public.is_manager()
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.sub_admin_grants
    where user_id = auth.uid() and revoked_at is null
      and (expires_at is null or expires_at > now())
  );
$$;

create or replace function public.has_permission(p_perm text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.sub_admin_grants
    where user_id = auth.uid() and revoked_at is null
      and (expires_at is null or expires_at > now())
      and p_perm = any(permissions)
  );
$$;

-- 4) 主管理员设置自身任期（0 或 null = 长期有效）
create or replace function public.set_main_admin_term(p_days integer default 365)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_days integer := greatest(0, coalesce(p_days, 0)); v_end timestamptz; v_start timestamptz := now();
begin
  if not public.is_admin() then raise exception '只有任期内的主管理员可以设置任期'; end if;
  if v_days > 3650 then raise exception '任期不能超过 3650 天'; end if;
  if v_days > 0 then v_end := v_start + (v_days || ' days')::interval; end if;
  update public.profiles set admin_term_start = v_start, admin_term_end = v_end where id = auth.uid();
  perform public.admin_write_log('设置主管理员任期',
    case when v_end is null then '长期有效' else v_days || ' 天（到期 ' || to_char(v_end, 'YYYY-MM-DD HH24:MI') || '）' end);
  return jsonb_build_object('admin_term_start', v_start, 'admin_term_end', v_end, 'term_days', v_days);
end;
$$;

-- 5) 副管理员任命/改权（可设任期，0 = 长期有效）
drop function if exists public.grant_sub_admin(text, text[], text);
create or replace function public.grant_sub_admin(p_code text, p_permissions text[], p_note text default '', p_term_days integer default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid; v_allowed text[] := array[
    'announcement.publish','user.coins','user.ban','user.manage','group.manage',
    'report.handle','shop.price','assistant.reply','ccw.approve','team.approve','official.title','audit.view'
  ]; v_clean text[]; v_name text;
  v_days integer := greatest(0, coalesce(p_term_days, 0)); v_end timestamptz;
begin
  if not public.is_admin() then raise exception '只有任期内的主管理员可以任命副管理员'; end if;
  if p_code is null or upper(p_code) !~ '^[A-Z][0-9]{4}$' then raise exception '成员 ID 格式应为 A0001'; end if;
  if v_days > 3650 then raise exception '任期不能超过 3650 天'; end if;
  select id, display_name into v_uid, v_name from public.profiles where member_code = upper(p_code);
  if v_uid is null then raise exception '成员 ID 不存在'; end if;
  if v_uid = auth.uid() then raise exception '不能将主管理员设为副管理员'; end if;
  select coalesce(array_agg(x), '{}'::text[]) into v_clean
    from unnest(coalesce(p_permissions, '{}'::text[])) x where x = any(v_allowed);
  if coalesce(array_length(v_clean, 1), 0) = 0 then raise exception '请至少授予一项有效权限'; end if;
  if v_days > 0 then v_end := now() + (v_days || ' days')::interval; end if;
  insert into public.sub_admin_grants (user_id, granted_by, permissions, note, term_days, expires_at, created_at)
  values (v_uid, auth.uid(), v_clean, coalesce(p_note, ''), v_days, v_end, now())
  on conflict (user_id) do update
    set granted_by = excluded.granted_by, permissions = excluded.permissions,
        note = excluded.note, term_days = excluded.term_days, expires_at = excluded.expires_at,
        revoked_at = null, revoked_by = null;
  insert into public.notifications (user_id, type, title, body, urgent)
  values (v_uid, 'role', '任命通知：副管理员',
    '主管理员已任命你为 TeamFlow 副管理员，授予权限：' || array_to_string(v_clean, '、') ||
    '。任期：' || case when v_end is null then '长期有效' else v_days || ' 天（至 ' || to_char(v_end, 'YYYY-MM-DD') || '）' end ||
    case when coalesce(p_note, '') <> '' then '。备注：' || p_note else '' end, true);
  perform public.admin_write_log('任命副管理员', upper(p_code) || ' ' || coalesce(v_name, '') ||
    ' · 权限 ' || array_to_string(v_clean, '、') ||
    ' · 任期 ' || case when v_end is null then '长期' else v_days || ' 天' end);
  return jsonb_build_object('user_id', v_uid, 'code', upper(p_code), 'permissions', to_jsonb(v_clean),
    'term_days', v_days, 'expires_at', v_end);
end;
$$;

-- 6) 发放团队申请编号（可设有效期与指定接收人）
drop function if exists public.issue_team_application_code(text, text, text);
create or replace function public.issue_team_application_code(p_code text, p_note text default '', p_target_code text default '', p_expires_days integer default 30)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_target text := upper(btrim(coalesce(p_target_code, '')));
  v_days integer := greatest(0, coalesce(p_expires_days, 30));
  v_uid uuid; v_admin uuid := auth.uid(); v_conv uuid; v_end timestamptz;
begin
  if not public.has_permission('team.approve') then raise exception '无团队审批权限'; end if;
  if v_code !~ '^[A-Z0-9_-]{4,24}$' then raise exception '申请编号需为 4–24 位字母、数字、下划线或连字符'; end if;
  if v_days > 0 then v_end := now() + (v_days || ' days')::interval; end if;
  insert into public.team_application_codes (code, created_by, note, issued_to, expires_at)
  values (v_code, v_admin, coalesce(p_note, ''), null, v_end)
  on conflict (code) do nothing;
  if not found then raise exception '该申请编号已存在'; end if;
  if v_target <> '' then
    if v_target !~ '^[A-Z][0-9]{4}$' then raise exception '接收成员 ID 格式应为 A0001'; end if;
    select id into v_uid from public.profiles where member_code = v_target;
    if v_uid is null then raise exception '接收成员 ID 不存在'; end if;
    update public.team_application_codes set issued_to = v_uid where code = v_code;
    insert into public.notifications (user_id, type, title, body, urgent)
    values (v_uid, 'team', '团队申请编号已下发',
      '管理员向你发放了申请编号「' || v_code || '」，请前往「团队」页填写团队信息并提交认证。' ||
      case when v_end is not null then ' 编号有效期至 ' || to_char(v_end, 'YYYY-MM-DD') || '。' else '' end ||
      case when coalesce(p_note, '') <> '' then ' 备注：' || p_note else '' end, true);
    select c.id into v_conv from public.conversations c
      join public.conversation_members m on m.conversation_id = c.id
      where c.is_assistant and m.user_id = v_uid limit 1;
    if v_conv is not null then
      insert into public.messages (conversation_id, sender_id, content, kind, meta)
      values (v_conv, v_admin, '【团队申请编号通知】管理员已为你下发编号 ' || v_code ||
        '，请在左侧「团队」页点击「填写申请编号」，填好团队名称、简介与头像配色后提交认证。' ||
        case when v_end is not null then ' 有效期至 ' || to_char(v_end, 'YYYY-MM-DD') || '。' else '' end,
        'text', jsonb_build_object('assistant', true, 'team_notice', v_code));
    end if;
  end if;
  perform public.admin_write_log('发放团队申请编号',
    v_code || case when v_target <> '' then ' → ' || v_target else '' end ||
    case when coalesce(p_note, '') <> '' then ' · ' || p_note else '' end);
  return v_code;
end;
$$;

-- 7) 成员提交详细团队申请（进入审批时间段；此时还不是官方团队，也不发头衔）
drop function if exists public.submit_team_request(text, text, text, text, text);
create or replace function public.submit_team_request(
  p_name text, p_description text default '', p_avatar_color text default '#3370ff',
  p_avatar_url text default '', p_banner_url text default '',
  p_contact text default '', p_purpose text default '', p_scale text default '',
  p_term_days integer default 365, p_review_window_days integer default 30, p_code text default ''
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_name text := btrim(coalesce(p_name, ''));
  v_color text := coalesce(nullif(btrim(coalesce(p_avatar_color, '')), ''), '#3370ff');
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_term integer := coalesce(p_term_days, 365);
  v_window integer := greatest(1, least(365, coalesce(p_review_window_days, 30)));
  v_team public.teams%rowtype; v_mcode text;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if v_name = '' then raise exception '请填写团队名称'; end if;
  if v_term < 0 or v_term > 3650 then raise exception '团队任期需在 0–3650 天之间'; end if;
  if v_code <> '' then
    if not exists (select 1 from public.team_application_codes c
      where c.code = v_code and c.used_by is null and c.revoked_at is null
        and (c.expires_at is null or c.expires_at > now())
        and (c.issued_to is null or c.issued_to = v_uid)) then
      raise exception '申请编号无效、已过期或已被使用';
    end if;
  end if;
  insert into public.teams (
    name, description, avatar_color, avatar_url, banner_url, contact, purpose, scale,
    owner_id, application_code, status, term_days, review_window_days, review_deadline, created_by
  ) values (
    v_name, coalesce(p_description, ''), v_color, coalesce(p_avatar_url, ''), coalesce(p_banner_url, ''),
    coalesce(p_contact, ''), coalesce(p_purpose, ''), coalesce(p_scale, ''),
    v_uid, nullif(v_code, ''), 'pending', v_term, v_window, now() + (v_window || ' days')::interval, v_uid
  ) returning * into v_team;
  insert into public.team_members (team_id, user_id, role) values (v_team.id, v_uid, 'owner')
    on conflict do nothing;
  select coalesce(member_code, '') into v_mcode from public.profiles where id = v_uid;
  insert into public.notifications (user_id, type, title, body, urgent)
  select p.id, 'team', '新的团队创建申请',
    '成员 ' || coalesce(v_mcode, '未知编号') || ' 申请创建团队「' || v_name || '」：' ||
    left(coalesce(v_team.description, ''), 80) ||
    case when coalesce(v_team.contact, '') <> '' then ' · 联系 ' || v_team.contact else '' end ||
    case when coalesce(v_team.purpose, '') <> '' then ' · 用途 ' || left(v_team.purpose, 60) else '' end ||
    case when coalesce(v_team.scale, '') <> '' then ' · 规模 ' || v_team.scale else '' end ||
    ' · 期望任期 ' || case when v_term = 0 then '长期' else v_term || ' 天' end ||
    ' · 审批截止 ' || to_char(v_team.review_deadline, 'YYYY-MM-DD'), true
  from public.profiles p where p.role = 'admin' and not p.is_banned;
  perform public.admin_write_log('收到团队创建申请', v_mcode || ' · ' || v_name || ' · 审批截止 ' || to_char(v_team.review_deadline, 'YYYY-MM-DD'));
  return to_jsonb(v_team);
end;
$$;

-- 8) 管理员审批通过：不直接建团，改为下发团队申请编号（消息 + 强提醒）给申请人
create or replace function public.approve_team_application(
  p_team_id uuid, p_title text, p_note text default '',
  p_term_days integer default 365, p_code_days integer default 7, p_code text default ''
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_team public.teams%rowtype;
  v_title text := btrim(coalesce(p_title, ''));
  v_term integer := greatest(0, coalesce(p_term_days, 365));
  v_days integer := greatest(1, coalesce(p_code_days, 7));
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_end timestamptz := now() + (v_days || ' days')::interval;
  v_conv uuid; v_admin uuid := auth.uid(); v_try integer := 0; v_old_code text;
begin
  if not public.has_permission('team.approve') then raise exception '无团队审批权限'; end if;
  if v_title = '' then raise exception '请填写官方认证头衔'; end if;
  if v_term > 3650 then raise exception '团队任期不能超过 3650 天'; end if;
  select * into v_team from public.teams where id = p_team_id for update;
  if not found then raise exception '团队申请不存在'; end if;
  if v_team.status not in ('pending', 'on_hold') then raise exception '该申请当前状态不可审批'; end if;
  if v_team.review_deadline is not null and v_team.review_deadline <= now() then
    raise exception '审批时间段已过，需重新提交申请';
  end if;

  -- 优先复用申请人已领取且未使用的编号，否则生成新编号
  v_old_code := v_team.application_code;
  if v_old_code is not null and exists (
    select 1 from public.team_application_codes c
    where c.code = v_old_code and c.used_by is null and c.revoked_at is null
      and (c.issued_to is null or c.issued_to = v_team.owner_id)
  ) then
    v_code := v_old_code;
    update public.team_application_codes set expires_at = v_end, team_id = v_team.id, issued_to = v_team.owner_id
      where code = v_code;
  elsif v_code = '' then
    loop
      v_try := v_try + 1;
      v_code := 'TF-' || to_char(now(), 'YYYY') || '-' || upper(substr(md5(random()::text || p_team_id::text || v_try::text), 1, 6));
      exit when not exists (select 1 from public.team_application_codes where code = v_code);
      if v_try > 20 then raise exception '编号生成失败，请重试'; end if;
    end loop;
    insert into public.team_application_codes (code, created_by, note, team_id, issued_to, expires_at)
    values (v_code, v_admin, '审批通过发放 · ' || v_title, v_team.id, v_team.owner_id, v_end);
  else
    if v_code !~ '^[A-Z0-9_-]{4,24}$' then raise exception '申请编号需为 4–24 位字母、数字、下划线或连字符'; end if;
    insert into public.team_application_codes (code, created_by, note, team_id, issued_to, expires_at)
    values (v_code, v_admin, '审批通过发放 · ' || v_title, v_team.id, v_team.owner_id, v_end)
    on conflict (code) do update set revoked_at = null, expires_at = excluded.expires_at,
      team_id = excluded.team_id, issued_to = excluded.issued_to
    where public.team_application_codes.used_by is null;
    if not found then raise exception '该编号已被使用'; end if;
  end if;

  update public.teams
    set status = 'approved', official = false, badge_title = v_title, review_note = coalesce(p_note, ''),
        application_code = v_code, term_days = v_term, code_expires_at = v_end,
        approved_at = now(), reviewed_by = v_admin, reviewed_at = now(), expires_at = null
    where id = p_team_id
    returning * into v_team;

  -- 申请人收到强提醒与小助手消息；此时团队尚未生效，必须凭编号创建
  insert into public.notifications (user_id, type, title, body, urgent)
  values (v_team.owner_id, 'team', '团队申请已通过 · 请凭编号创建团队',
    '「' || v_team.name || '」审批已通过，认证头衔「' || v_title || '」，团队任期 ' ||
    case when v_term = 0 then '长期' else v_term || ' 天' end ||
    '。你的专属申请编号为 ' || v_code || '，有效期至 ' || to_char(v_end, 'YYYY-MM-DD HH24:MI') ||
    '。请前往「团队」页点击「填写申请编号」输入编号完成创建，创建后团队与头衔才会生效。' ||
    case when coalesce(p_note, '') <> '' then ' 审核备注：' || p_note else '' end, true);

  select c.id into v_conv from public.conversations c
    join public.conversation_members m on m.conversation_id = c.id
    where c.is_assistant and m.user_id = v_team.owner_id limit 1;
  if v_conv is null then
    insert into public.conversations (name, type, created_by, is_assistant, description)
    values ('TeamFlow 小助手', 'direct', v_admin, true, '官方系统通知与身份服务')
    returning id into v_conv;
    insert into public.conversation_members (conversation_id, user_id, role)
    values (v_conv, v_team.owner_id, 'member'), (v_conv, v_admin, 'admin') on conflict do nothing;
  end if;
  insert into public.messages (conversation_id, sender_id, content, kind, meta)
  values (v_conv, v_admin,
    '【团队申请编号通知】你的团队「' || v_team.name || '」已通过审批。专属申请编号：' || v_code ||
    '（有效期至 ' || to_char(v_end, 'YYYY-MM-DD HH24:MI') || '，认证头衔：' || v_title ||
    '，团队任期：' || case when v_term = 0 then '长期' else v_term || ' 天' end || '）。' ||
    '请前往左侧「团队」页点击「填写申请编号」输入该编号，完成创建后团队与官方头衔才会生效。',
    'text', jsonb_build_object('assistant', true, 'team_code', v_code, 'team_id', v_team.id));

  perform public.admin_write_log('通过团队审批并发放编号',
    v_team.name || ' · ' || v_code || ' · 头衔 ' || v_title || ' · 任期 ' || case when v_term = 0 then '长期' else v_term || ' 天' end);
  return to_jsonb(v_team);
end;
$$;

-- 9) 审批待定 / 延期（审批过程中可随时操作）
create or replace function public.hold_team_application(p_team_id uuid, p_note text default '', p_extend_days integer default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_team public.teams%rowtype; v_ext integer := greatest(0, coalesce(p_extend_days, 0));
begin
  if not public.has_permission('team.approve') then raise exception '无团队审批权限'; end if;
  select * into v_team from public.teams where id = p_team_id for update;
  if not found then raise exception '团队申请不存在'; end if;
  if v_team.status not in ('pending', 'on_hold') then raise exception '该申请已进入终态，无法设为待定'; end if;
  update public.teams
    set status = 'on_hold', review_note = coalesce(p_note, ''),
        review_deadline = case when v_ext > 0
          then greatest(coalesce(v_team.review_deadline, now()), now()) + (v_ext || ' days')::interval
          else v_team.review_deadline end,
        reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_team_id returning * into v_team;
  insert into public.notifications (user_id, type, title, body)
  values (v_team.owner_id, 'team', '团队申请已设为待定',
    '「' || v_team.name || '」目前处于待定状态' ||
    case when coalesce(p_note, '') <> '' then '：' || p_note else '' end ||
    case when v_ext > 0 then '。审批截止时间已延长至 ' || to_char(v_team.review_deadline, 'YYYY-MM-DD') else '' end || '。');
  perform public.admin_write_log('团队审批设为待定', v_team.name || case when v_ext > 0 then ' · 延期 ' || v_ext || ' 天' else '' end);
  return to_jsonb(v_team);
end;
$$;

-- 10) 撤回：管理员可随时撤回审批结论/编号，申请人可撤回自己的申请
create or replace function public.withdraw_team_application(p_team_id uuid, p_note text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_team public.teams%rowtype; v_is_owner boolean;
begin
  select * into v_team from public.teams where id = p_team_id for update;
  if not found then raise exception '团队申请不存在'; end if;
  v_is_owner := auth.uid() = v_team.owner_id;
  if not v_is_owner and not public.has_permission('team.approve') then raise exception '无权撤回该申请'; end if;
  if v_team.status not in ('pending', 'on_hold', 'approved') then raise exception '当前状态不可撤回'; end if;
  update public.teams
    set status = 'withdrawn', official = false, review_note = coalesce(p_note, ''),
        reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_team_id returning * into v_team;
  update public.team_application_codes set revoked_at = now()
    where team_id = v_team.id and used_by is null and revoked_at is null;
  if v_is_owner then
    insert into public.notifications (user_id, type, title, body)
    select p.id, 'team', '成员撤回了团队申请', '「' || v_team.name || '」的申请已由创建者撤回' ||
      case when coalesce(p_note, '') <> '' then '：' || p_note else '' end || '。'
    from public.profiles p where p.role = 'admin' and not p.is_banned;
  else
    insert into public.notifications (user_id, type, title, body)
    values (v_team.owner_id, 'team', '团队审批已撤回',
      '「' || v_team.name || '」的审批结论与申请编号已被管理员撤回' ||
      case when coalesce(p_note, '') <> '' then '：' || p_note else '' end || '，如需继续请重新提交申请。');
  end if;
  if public.is_manager() then
    perform public.admin_write_log('撤回团队审批', v_team.name || case when coalesce(p_note, '') <> '' then ' · ' || p_note else '' end);
  end if;
  return to_jsonb(v_team);
end;
$$;

create or replace function public.reject_team_application(p_team_id uuid, p_note text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_team public.teams%rowtype;
begin
  if not public.has_permission('team.approve') then raise exception '无团队审批权限'; end if;
  select * into v_team from public.teams where id = p_team_id for update;
  if not found then raise exception '团队申请不存在'; end if;
  if v_team.status not in ('pending', 'on_hold') then raise exception '该申请当前状态不可驳回'; end if;
  update public.teams set status = 'rejected', official = false, badge_title = '',
    review_note = coalesce(p_note, ''), reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_team_id returning * into v_team;
  update public.team_application_codes set revoked_at = now()
    where team_id = v_team.id and used_by is null and revoked_at is null;
  insert into public.notifications (user_id, type, title, body)
  values (v_team.owner_id, 'team', '团队申请未通过',
    '「' || v_team.name || '」未通过审核' || case when coalesce(p_note, '') <> '' then '：' || p_note else '' end);
  perform public.admin_write_log('驳回团队申请', v_team.name || case when coalesce(p_note, '') <> '' then ' · ' || p_note else '' end);
  return to_jsonb(v_team);
end;
$$;

-- 兼容旧入口：review_team_application(true) 走「审批通过并发编号」，不再直接激活团队
create or replace function public.review_team_application(p_team_id uuid, p_approve boolean, p_title text default '', p_note text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if p_approve then
    return public.approve_team_application(p_team_id, p_title, p_note);
  end if;
  return public.reject_team_application(p_team_id, p_note);
end;
$$;

-- 11) 成员凭申请编号正式创建团队（此时才生效并授予官方头衔，按团队任期计时）
create or replace function public.create_team_with_code(
  p_code text, p_name text default '', p_description text default '',
  p_avatar_color text default '', p_avatar_url text default '', p_banner_url text default ''
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_code_row public.team_application_codes%rowtype;
  v_team public.teams%rowtype;
  v_expires timestamptz;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if v_code = '' then raise exception '请填写申请编号'; end if;
  select * into v_code_row from public.team_application_codes where code = v_code for update;
  if not found then raise exception '申请编号不存在'; end if;
  if v_code_row.revoked_at is not null then raise exception '申请编号已被撤回'; end if;
  if v_code_row.used_by is not null then raise exception '申请编号已被使用'; end if;
  if v_code_row.expires_at is not null and v_code_row.expires_at <= now() then
    raise exception '申请编号已过期，请重新申请审批';
  end if;
  if v_code_row.issued_to is not null and v_code_row.issued_to <> v_uid then
    raise exception '该申请编号不属于你';
  end if;

  select * into v_team from public.teams
    where (id = v_code_row.team_id or (v_code_row.team_id is null and application_code = v_code))
    for update;
  if not found then raise exception '未找到对应的团队审批记录'; end if;
  if v_team.owner_id <> v_uid then raise exception '只有申请人本人可以凭编号创建团队'; end if;
  if v_team.status <> 'approved' then raise exception '审批未通过或已被撤回，无法创建团队'; end if;
  if v_team.code_expires_at is not null and v_team.code_expires_at <= now() then
    raise exception '编号有效期已过，请重新提交审批';
  end if;

  if coalesce(v_team.term_days, 0) > 0 then
    v_expires := now() + (v_team.term_days || ' days')::interval;
  end if;

  update public.teams
    set status = 'active', official = true,
        name = case when btrim(coalesce(p_name, '')) <> '' then btrim(p_name) else name end,
        description = case when btrim(coalesce(p_description, '')) <> '' then btrim(p_description) else description end,
        avatar_color = case when btrim(coalesce(p_avatar_color, '')) <> '' then btrim(p_avatar_color) else avatar_color end,
        avatar_url = case when btrim(coalesce(p_avatar_url, '')) <> '' then btrim(p_avatar_url) else avatar_url end,
        banner_url = case when btrim(coalesce(p_banner_url, '')) <> '' then btrim(p_banner_url) else banner_url end,
        expires_at = v_expires
    where id = v_team.id returning * into v_team;

  update public.team_application_codes set used_by = v_uid, used_at = now() where code = v_code;
  insert into public.team_members (team_id, user_id, role, title)
  values (v_team.id, v_uid, 'owner', v_team.badge_title)
  on conflict (team_id, user_id) do update set role = 'owner', title = excluded.title;
  insert into public.notifications (user_id, type, title, body, urgent)
  values (v_uid, 'team', '团队已创建并获官方认证',
    '「' || v_team.name || '」已凭编号 ' || v_code || ' 正式创建，任期 ' ||
    case when v_expires is null then '长期' else '至 ' || to_char(v_expires, 'YYYY-MM-DD') end || '。', true);
  insert into public.notifications (user_id, type, title, body)
  select p.id, 'team', '成员已凭编号创建团队',
    coalesce(v_profile_code.member_code, '成员') || ' 的团队「' || v_team.name || '」已凭编号 ' || v_code || ' 正式创建并生效。'
  from public.profiles p
  cross join lateral (select member_code from public.profiles where id = v_uid) v_profile_code
  where p.role = 'admin' and not p.is_banned and p.id <> v_uid;
  perform public.admin_write_log('凭编号创建团队', v_team.name || ' · ' || v_code || ' · 认证名称 ' || v_team.badge_title);
  return to_jsonb(v_team);
end;
$$;

-- 12) 到期自动失效（审批时间段 / 编号有效期 / 团队任期）
create or replace function public.expire_team_lifecycle()
returns integer language plpgsql security definer set search_path = public as $$
declare v_count integer := 0; v_t record;
begin
  for v_t in select * from public.teams
    where (status in ('pending', 'on_hold') and (
        (review_deadline is not null and review_deadline <= now()) or
        (review_deadline is null and created_at < now() - interval '30 days')))
       or (status = 'approved' and code_expires_at is not null and code_expires_at <= now())
       or (status = 'active' and expires_at is not null and expires_at <= now())
  loop
    update public.teams
      set status = 'expired', official = false,
          review_note = case when status = 'active' then '团队任期已到期，需重新提交审批' else '审批或编号有效期已过，需重新提交审批' end,
          reviewed_at = now()
      where id = v_t.id;
    update public.team_application_codes set revoked_at = now()
      where team_id = v_t.id and used_by is null and revoked_at is null;
    insert into public.notifications (user_id, type, title, body, urgent)
    values (v_t.owner_id, 'team',
      case when v_t.status = 'active' then '团队任期已到期' else '团队审批已过期' end,
      '「' || v_t.name || '」' ||
      case when v_t.status = 'active' then '认证任期已到期，请重新提交审批。' else '审批/编号有效期已过，请重新提交团队创建申请。' end, true);
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

-- 13) 创建者解散团队：必须验证身份信息（成员编号 + 注册邮箱 + 团队名称 + 近期邮箱验证码）
create or replace function public.dissolve_team(p_team_id uuid, p_email text, p_code text, p_name text)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_team public.teams%rowtype;
  v_profile public.profiles%rowtype;
  v_auth_email text;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  select * into v_team from public.teams where id = p_team_id for update;
  if not found then raise exception '团队不存在'; end if;
  if v_team.owner_id <> v_uid then raise exception '只有团队创建者可以解散团队'; end if;
  if v_team.status not in ('active', 'approved', 'on_hold', 'pending') then raise exception '该团队当前不可解散'; end if;
  select * into v_profile from public.profiles where id = v_uid;
  select email into v_auth_email from auth.users where id = v_uid;
  if upper(btrim(coalesce(p_code, ''))) <> coalesce(v_profile.member_code, '') then
    raise exception '成员编号校验未通过';
  end if;
  if lower(btrim(coalesce(p_email, ''))) <> lower(coalesce(v_auth_email, v_profile.email, '')) then
    raise exception '注册邮箱校验未通过';
  end if;
  if btrim(coalesce(p_name, '')) <> v_team.name then
    raise exception '团队名称校验未通过';
  end if;
  if to_timestamp(coalesce((auth.jwt() ->> 'iat')::bigint, 0)) < now() - interval '15 minutes' then
    raise exception '身份验证已过期，请重新获取邮箱验证码';
  end if;

  update public.teams set status = 'dissolved', official = false, dissolved_at = now(), dissolved_by = v_uid,
    review_note = '创建者已通过身份验证后主动解散'
    where id = p_team_id;
  update public.team_application_codes set revoked_at = now()
    where team_id = p_team_id and used_by is null and revoked_at is null;
  delete from public.team_members where team_id = p_team_id;
  insert into public.notifications (user_id, type, title, body, urgent)
  values (v_uid, 'team', '团队已解散', '「' || v_team.name || '」已通过身份验证解散。', true);
  perform public.admin_write_log('解散团队（身份已核验）', v_team.name || ' · 创建者 ' || coalesce(v_profile.member_code, ''));
  return true;
end;
$$;

-- 14) RLS 与函数授权
drop policy if exists "team codes read" on public.team_application_codes;
create policy "team codes read" on public.team_application_codes for select to authenticated
  using (auth.uid() = used_by or auth.uid() = issued_to or public.has_permission('team.approve'));

grant execute on function public.set_main_admin_term(integer) to authenticated;
grant execute on function public.grant_sub_admin(text, text[], text, integer) to authenticated;
grant execute on function public.issue_team_application_code(text, text, text, integer) to authenticated;
grant execute on function public.submit_team_request(text, text, text, text, text, text, text, text, integer, integer, text) to authenticated;
grant execute on function public.approve_team_application(uuid, text, text, integer, integer, text) to authenticated;
grant execute on function public.hold_team_application(uuid, text, integer) to authenticated;
grant execute on function public.withdraw_team_application(uuid, text) to authenticated;
grant execute on function public.reject_team_application(uuid, text) to authenticated;
grant execute on function public.review_team_application(uuid, boolean, text, text) to authenticated;
grant execute on function public.create_team_with_code(text, text, text, text, text, text) to authenticated;
grant execute on function public.expire_team_lifecycle() to authenticated;
grant execute on function public.dissolve_team(uuid, text, text, text) to authenticated;

/* ===== v30：显式好友关系 / 屏蔽 / 临时对话 / 小助手客服检索 ===== */
alter table public.conversations add column if not exists is_temp boolean not null default false;

create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (requester_id <> addressee_id)
);
create unique index if not exists friendships_pair_uidx
  on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));

create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (blocker_id <> blocked_id)
);
create unique index if not exists blocks_pair_uidx on public.blocks (blocker_id, blocked_id);

alter table public.friendships enable row level security;
alter table public.blocks enable row level security;
drop policy if exists "friendships read own" on public.friendships;
create policy "friendships read own" on public.friendships for select to authenticated
  using (auth.uid() = requester_id or auth.uid() = addressee_id);
drop policy if exists "friendships insert own" on public.friendships;
create policy "friendships insert own" on public.friendships for insert to authenticated
  with check (auth.uid() = requester_id);
drop policy if exists "friendships respond addressee" on public.friendships;
create policy "friendships respond addressee" on public.friendships for update to authenticated
  using (auth.uid() = addressee_id) with check (auth.uid() = addressee_id);
drop policy if exists "friendships delete own" on public.friendships;
create policy "friendships delete own" on public.friendships for delete to authenticated
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

drop policy if exists "blocks read own" on public.blocks;
create policy "blocks read own" on public.blocks for select to authenticated
  using (auth.uid() = blocker_id);
drop policy if exists "blocks insert own" on public.blocks;
create policy "blocks insert own" on public.blocks for insert to authenticated
  with check (auth.uid() = blocker_id);
drop policy if exists "blocks delete own" on public.blocks;
create policy "blocks delete own" on public.blocks for delete to authenticated
  using (auth.uid() = blocker_id);

-- 屏蔽后禁止单聊 / 临时对话发消息（群聊由前端折叠显示）
create or replace function public.block_direct_message()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_conv public.conversations%rowtype;
begin
  select * into v_conv from public.conversations where id = new.conversation_id;
  if not found or coalesce(v_conv.is_assistant, false) or coalesce(v_conv.is_lobby, false) or v_conv.type <> 'direct' then
    return new;
  end if;
  if exists (
    select 1 from public.conversation_members m
    join public.blocks b on (b.blocker_id = m.user_id and b.blocked_id = new.sender_id)
      or (b.blocked_id = m.user_id and b.blocker_id = new.sender_id)
    where m.conversation_id = new.conversation_id and m.user_id <> new.sender_id
  ) then
    raise exception '对方已屏蔽消息，无法发送';
  end if;
  return new;
end;
$$;
drop trigger if exists trg_block_direct_message on public.messages;
create trigger trg_block_direct_message before insert on public.messages
  for each row execute function public.block_direct_message();

-- 按成员编号或注册邮箱解析用户
create or replace function public.resolve_member_by_code(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_key text := lower(btrim(coalesce(p_code, ''))); v_id uuid;
begin
  if v_key = '' then return null; end if;
  select id into v_id from public.profiles
    where lower(member_code) = v_key or lower(email) = v_key
    order by case when lower(member_code) = v_key then 0 else 1 end limit 1;
  return v_id;
end;
$$;

-- v45：好友关系达成后，临时对话自动转为普通会话；清除临时解释，仅保留「已添加好友」
create or replace function public.promote_temp_conversations(p_a uuid, p_b uuid, p_actor uuid default null)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_cid uuid;
  v_cnt integer := 0;
begin
  if p_a is null or p_b is null or p_a = p_b then return 0; end if;
  for v_cid in
    select c.id from public.conversations c
    where c.is_temp and c.type = 'direct'
      and exists (select 1 from public.conversation_members m where m.conversation_id = c.id and m.user_id = p_a)
      and exists (select 1 from public.conversation_members m where m.conversation_id = c.id and m.user_id = p_b)
  loop
    update public.conversations set is_temp = false, description = '' where id = v_cid;
    delete from public.messages
      where conversation_id = v_cid
        and (meta->>'system_event') in ('conversation.temp_created', 'friend.accepted');
    insert into public.messages (conversation_id, sender_id, content, kind, meta)
    values (v_cid, coalesce(p_actor, p_a), '已添加好友', 'system', jsonb_build_object('system_event', 'friend.accepted'));
    v_cnt := v_cnt + 1;
  end loop;
  return v_cnt;
end;
$$;

-- v45 一次性回填：已经互加好友、但仍留在临时状态的旧会话立即转正
do $$
declare v_rec record;
begin
  for v_rec in
    select c.id as cid, cm.user_id as a, other.user_id as b
    from public.conversations c
    join public.conversation_members cm on cm.conversation_id = c.id
    join public.conversation_members other on other.conversation_id = c.id and other.user_id <> cm.user_id
    where c.is_temp and c.type = 'direct' and cm.user_id < other.user_id
  loop
    if exists (
      select 1 from public.friendships
      where status = 'accepted'
        and least(requester_id, addressee_id) = v_rec.a
        and greatest(requester_id, addressee_id) = v_rec.b
    ) then
      perform public.promote_temp_conversations(v_rec.a, v_rec.b, v_rec.a);
    end if;
  end loop;
end $$;

-- 发送好友申请（互相申请则自动通过；被屏蔽则拒绝）
create or replace function public.send_friend_request(p_code text, p_note text default '')
returns text language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_target uuid := public.resolve_member_by_code(p_code);
  v_me public.profiles%rowtype;
  v_them public.profiles%rowtype;
  v_existing public.friendships%rowtype;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if v_target is null then raise exception '未找到该成员 ID 或邮箱'; end if;
  if v_target = v_uid then raise exception '不能向自己发送好友申请'; end if;
  if exists (select 1 from public.blocks where (blocker_id = v_uid and blocked_id = v_target) or (blocker_id = v_target and blocked_id = v_uid)) then
    raise exception '双方已屏蔽，无法发送好友申请';
  end if;
  select * into v_me from public.profiles where id = v_uid;
  select * into v_them from public.profiles where id = v_target;
  if exists (select 1 from public.friendships where status = 'accepted'
    and least(requester_id, addressee_id) = least(v_uid, v_target)
    and greatest(requester_id, addressee_id) = greatest(v_uid, v_target)) then
    return 'already';
  end if;
  select * into v_existing from public.friendships
    where status = 'pending' and requester_id = v_target and addressee_id = v_uid;
  if found then
    update public.friendships set status = 'accepted', responded_at = now() where id = v_existing.id;
    perform public.promote_temp_conversations(v_uid, v_target, v_uid);
    insert into public.notifications (user_id, type, title, body)
    values (v_target, 'friend', '好友申请已通过', v_me.display_name || '（' || coalesce(v_me.member_code, '') || '）已通过你的好友申请。');
    insert into public.notifications (user_id, type, title, body)
    values (v_uid, 'friend', '好友申请已通过', v_them.display_name || '（' || coalesce(v_them.member_code, '') || '）已与你互为好友。');
    return 'accepted';
  end if;
  if exists (select 1 from public.friendships where status = 'pending' and requester_id = v_uid and addressee_id = v_target) then
    return 'pending';
  end if;
  insert into public.friendships (requester_id, addressee_id, note)
  values (v_uid, v_target, left(coalesce(p_note, ''), 120));
  insert into public.notifications (user_id, type, title, body, urgent)
  values (v_target, 'friend', '新的好友申请',
    v_me.display_name || '（' || coalesce(v_me.member_code, '') || '）申请添加你为好友' ||
    case when coalesce(p_note, '') <> '' then '：' || left(p_note, 80) else '' end || '。', true);
  return 'sent';
end;
$$;

-- 处理收到的好友申请
create or replace function public.respond_friend_request(p_id uuid, p_accept boolean)
returns text language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_req public.friendships%rowtype; v_me public.profiles%rowtype;
begin
  select * into v_req from public.friendships where id = p_id and addressee_id = v_uid and status = 'pending';
  if not found then raise exception '好友申请不存在或已处理'; end if;
  select * into v_me from public.profiles where id = v_uid;
  if p_accept then
    update public.friendships set status = 'accepted', responded_at = now() where id = p_id;
    perform public.promote_temp_conversations(v_uid, v_req.requester_id, v_uid);
    insert into public.notifications (user_id, type, title, body)
    values (v_req.requester_id, 'friend', '好友申请已通过',
      v_me.display_name || '（' || coalesce(v_me.member_code, '') || '）已通过你的好友申请，现在可以在通讯录中发消息。');
    return 'accepted';
  else
    update public.friendships set status = 'declined', responded_at = now() where id = p_id;
    insert into public.notifications (user_id, type, title, body)
    values (v_req.requester_id, 'friend', '好友申请未通过', v_me.display_name || ' 未通过你的好友申请。');
    return 'declined';
  end if;
end;
$$;

create or replace function public.cancel_friend_request(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.friendships where id = p_id and requester_id = auth.uid() and status = 'pending';
end;
$$;

create or replace function public.remove_friend(p_code text)
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_target uuid := public.resolve_member_by_code(p_code);
begin
  if v_target is null then raise exception '未找到该成员'; end if;
  delete from public.friendships where status = 'accepted'
    and least(requester_id, addressee_id) = least(v_uid, v_target)
    and greatest(requester_id, addressee_id) = greatest(v_uid, v_target);
end;
$$;

create or replace function public.block_member(p_code text)
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_target uuid := public.resolve_member_by_code(p_code);
begin
  if v_target is null then raise exception '未找到该成员'; end if;
  if v_target = v_uid then raise exception '不能屏蔽自己'; end if;
  delete from public.friendships
    where least(requester_id, addressee_id) = least(v_uid, v_target)
      and greatest(requester_id, addressee_id) = greatest(v_uid, v_target);
  insert into public.blocks (blocker_id, blocked_id) values (v_uid, v_target)
    on conflict (blocker_id, blocked_id) do nothing;
end;
$$;

create or replace function public.unblock_member(p_code text)
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_target uuid := public.resolve_member_by_code(p_code);
begin
  if v_target is null then raise exception '未找到该成员'; end if;
  delete from public.blocks where blocker_id = v_uid and blocked_id = v_target;
end;
$$;

-- 从群成员个人主页发起临时对话：不会自动成为好友
create or replace function public.create_temp_conversation(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_target uuid := public.resolve_member_by_code(p_code);
  v_me public.profiles%rowtype;
  v_them public.profiles%rowtype;
  v_cid uuid;
begin
  if v_uid is null or v_target is null then raise exception '未找到该成员'; end if;
  if v_target = v_uid then raise exception '不能与自己创建临时对话'; end if;
  if exists (select 1 from public.blocks where (blocker_id = v_uid and blocked_id = v_target) or (blocker_id = v_target and blocked_id = v_uid)) then
    raise exception '已屏蔽该成员，无法发起临时对话';
  end if;
  select * into v_me from public.profiles where id = v_uid;
  select * into v_them from public.profiles where id = v_target;
  insert into public.conversations (name, type, created_by, is_temp, description)
  values (v_them.display_name, 'direct', v_uid, true, '临时对话 · 不自动成为好友')
  returning id into v_cid;
  insert into public.conversation_members (conversation_id, user_id, role)
  values (v_cid, v_uid, 'owner'), (v_cid, v_target, 'member');
  insert into public.messages (conversation_id, sender_id, content, kind, meta)
  values (v_cid, v_uid, '已创建与 ' || v_them.display_name || ' 的临时对话。临时对话不会自动成为好友，可点击对方头像发送好友申请。', 'system', jsonb_build_object('system_event', 'conversation.temp_created'));
  insert into public.notifications (user_id, type, title, body, conv_id)
  values (v_target, 'chat', '临时对话邀请', v_me.display_name || '（' || coalesce(v_me.member_code, '') || '）发起了与你的临时对话。', v_cid);
  return v_cid;
end;
$$;

-- 管理员按成员 ID 打开 / 建立小助手客服会话（不建立好友关系）
create or replace function public.assistant_open_for_code(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_target uuid := public.resolve_member_by_code(p_code);
  v_cid uuid;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not public.is_manager() or not public.has_permission('assistant.reply') then
    raise exception '仅获授小助手代发权限的管理员可操作';
  end if;
  if v_target is null then raise exception '未找到该成员 ID 或邮箱'; end if;
  select c.id into v_cid from public.conversations c
    join public.conversation_members m on m.conversation_id = c.id and m.user_id = v_target
    where c.is_assistant limit 1;
  if v_cid is null then
    insert into public.conversations (name, type, created_by, is_assistant, description)
    values ('TeamFlow 小助手', 'direct', v_uid, true, '由主管理员在管理后台以 TeamFlow 小助手身份代发回复的官方客服会话')
    returning id into v_cid;
    insert into public.conversation_members (conversation_id, user_id, role)
    values (v_cid, v_target, 'member'), (v_cid, v_uid, 'admin');
    insert into public.messages (conversation_id, sender_id, content, kind, meta)
    values (v_cid, v_uid, '欢迎加入 TeamFlow！我是 TeamFlow 小助手，有任何问题可以直接在这里留言，管理员会在后台逐条回复。', 'text', jsonb_build_object('assistant', true));
  else
    insert into public.conversation_members (conversation_id, user_id, role)
    values (v_cid, v_uid, 'admin') on conflict (conversation_id, user_id) do nothing;
  end if;
  return v_cid;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['friendships', 'blocks'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = t) then
      execute 'alter publication supabase_realtime add table public.' || t;
    end if;
  end loop;
end $$;

grant execute on function public.resolve_member_by_code(text) to authenticated;
grant execute on function public.send_friend_request(text, text) to authenticated;
grant execute on function public.respond_friend_request(uuid, boolean) to authenticated;
grant execute on function public.cancel_friend_request(uuid) to authenticated;
grant execute on function public.remove_friend(text) to authenticated;
grant execute on function public.block_member(text) to authenticated;
grant execute on function public.unblock_member(text) to authenticated;
grant execute on function public.create_temp_conversation(text) to authenticated;
grant execute on function public.assistant_open_for_code(text) to authenticated;

-- v35：小助手留言不再写入通知 / 强提醒，统一在管理后台「小助手消息」栏查看
drop trigger if exists trg_notify_assistant_message on public.messages;
create or replace function public.notify_assistant_message()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  return new;
end;
$$;
delete from public.notifications where type = 'assistant';

/* ============================================================================
 * v31：群头像自定义（可重复运行）
 * 群主 / 群管理员 / 平台管理员可在「群管理 → 群资料」上传群头像或更换配色；
 * 普通成员通过 protect_group_settings() 无法篡改头像字段。
 * ========================================================================== */
alter table public.conversations add column if not exists avatar_url text not null default '';
alter table public.conversations add column if not exists avatar_color text not null default '#3370ff';

/* ============================================================================
 * v34：清空团队 / 主管理员统一发放「官方」头衔（可重复运行）
 * 团队认证不再自动发放个人头衔；「官方」两字仅由主管理员发放，含 TeamFlow 小助手。
 * 立即清空现有团队请单独运行 supabase/clear-teams.sql（SQL Editor 无登录态）。
 * ========================================================================== */
create table if not exists public.official_titles (
  subject text primary key,                              -- 'assistant' 或成员 UUID
  granted_by uuid references public.profiles(id) on delete set null,
  granted_at timestamptz not null default now()
);
alter table public.official_titles enable row level security;
drop policy if exists "official titles read" on public.official_titles;
create policy "official titles read" on public.official_titles for select to authenticated using (true);

create or replace function public.admin_set_official_title(p_subject text, p_grant boolean)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_target uuid;
  v_key text := coalesce(btrim(p_subject), '');
begin
  if v_uid is null or not (public.is_admin() or public.has_permission('official.title')) then raise exception '无官方头衔发放权限'; end if;
  if v_key = '' then raise exception '请指定发放对象'; end if;
  if v_key = 'assistant' then
    if p_grant then
      insert into public.official_titles (subject, granted_by) values ('assistant', v_uid)
        on conflict (subject) do update set granted_by = excluded.granted_by, granted_at = now();
    else
      delete from public.official_titles where subject = 'assistant';
    end if;
    perform public.admin_write_log(case when p_grant then '授予 TeamFlow 小助手官方头衔' else '撤销 TeamFlow 小助手官方头衔' end, '官方');
    return p_grant;
  end if;
  select id into v_target from public.profiles
    where member_code = v_key or lower(email) = lower(v_key) or id::text = v_key limit 1;
  if v_target is null then raise exception '未找到该成员 ID、邮箱或账号'; end if;
  perform set_config('teamflow.system_write', '1', true);
  if p_grant then
    update public.profiles set member_title = '官方' where id = v_target;
    insert into public.official_titles (subject, granted_by) values (v_target::text, v_uid)
      on conflict (subject) do update set granted_by = excluded.granted_by, granted_at = now();
  else
    update public.profiles set member_title = '' where id = v_target;
    delete from public.official_titles where subject = v_target::text;
  end if;
  perform set_config('teamflow.system_write', '', true);
  perform public.admin_write_log(case when p_grant then '授予官方头衔' else '撤销官方头衔' end, v_key);
  return p_grant;
end;
$$;

-- 主管理员一键清空所有团队及团队头衔，保留小助手官方头衔授权
create or replace function public.admin_clear_all_teams()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_teams integer; v_codes integer; v_members integer;
begin
  if v_uid is null or not public.is_admin() then raise exception '仅主管理员可清空所有团队'; end if;
  select count(*) into v_teams from public.teams;
  select count(*) into v_codes from public.team_application_codes;
  select count(*) into v_members from public.team_members;
  delete from public.team_members;
  delete from public.teams;
  delete from public.team_application_codes;
  delete from public.notifications where type = 'team' or title like '%团队%' or body like '%团队%';
  perform set_config('teamflow.system_write', '1', true);
  update public.profiles set member_title = '' where member_title <> '';
  perform set_config('teamflow.system_write', '', true);
  delete from public.official_titles where subject <> 'assistant';
  perform public.admin_write_log('清空所有团队', '团队 ' || v_teams || ' 个 / 申请编号 ' || v_codes || ' 条 / 已清理所有团队头衔');
  return jsonb_build_object('teams', v_teams, 'codes', v_codes, 'members', v_members);
end;
$$;

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'official_titles') then
    execute 'alter publication supabase_realtime add table public.official_titles';
  end if;
end $$;

grant execute on function public.admin_set_official_title(text, boolean) to authenticated;
grant execute on function public.admin_clear_all_teams() to authenticated;

/* ============================================================================
 * v36：个人通讯录私有分组 / 反馈分级与状态与附件 / 举报申诉 / 小助手可配置快捷与关键词自动回复 / 团队彻底删除
 * ========================================================================== */

-- 1) 通讯录分组仅自己可见（不再把分组写在对方资料上公开给所有人）
create table if not exists public.contact_groups (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  member_id uuid not null references public.profiles(id) on delete cascade,
  group_name text not null default '未分组',
  updated_at timestamptz not null default now(),
  primary key (owner_id, member_id),
  check (owner_id <> member_id)
);
alter table public.contact_groups enable row level security;
drop policy if exists "contact groups own" on public.contact_groups;
create policy "contact groups own" on public.contact_groups for all to authenticated
  using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- 2) 意见反馈：Bug 等级、分类、电脑环境、图片附件、四档处理状态
alter table public.feedbacks add column if not exists feedback_type text not null default '版本建议';
alter table public.feedbacks add column if not exists bug_level text not null default '';
alter table public.feedbacks add column if not exists client_info text not null default '';
alter table public.feedbacks add column if not exists attachments jsonb not null default '[]'::jsonb;
alter table public.feedbacks drop constraint if exists feedbacks_bug_level_check;
alter table public.feedbacks add constraint feedbacks_bug_level_check check (bug_level in ('', 'level1', 'level2', 'level3'));
alter table public.feedbacks drop constraint if exists feedbacks_status_check;
alter table public.feedbacks add constraint feedbacks_status_check check (status in ('ignored', 'open', 'processing', 'resolved'));

drop function if exists public.submit_feedback(text, text, text);
create or replace function public.submit_feedback(
  p_type text, p_subject text, p_content text,
  p_bug_level text default '', p_feedback_type text default '版本建议',
  p_client_info text default '', p_attachments jsonb default '[]'::jsonb
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
  v_level text := case when coalesce(btrim(p_bug_level), '') in ('level1', 'level2', 'level3') then btrim(p_bug_level) else '' end;
  v_type text := case when p_type = 'appeal' then 'appeal' else 'feedback' end;
  v_subject text := btrim(coalesce(p_subject, ''));
  v_content text := btrim(coalesce(p_content, ''));
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if v_type = 'feedback' and v_subject = '' then raise exception '请填写反馈主题'; end if;
  if v_content = '' then raise exception '请填写详细内容'; end if;
  insert into public.feedbacks (user_id, type, subject, content, bug_level, feedback_type, client_info, attachments)
  values (v_uid, v_type,
    case when v_subject = '' then (case when v_type = 'appeal' then '账号申诉' else '用户反馈' end) else v_subject end,
    v_content, v_level, coalesce(nullif(btrim(coalesce(p_feedback_type, '')), ''), '版本建议'),
    left(coalesce(p_client_info, ''), 500),
    case when jsonb_typeof(p_attachments) = 'array' then p_attachments else '[]'::jsonb end)
  returning id into v_id;
  return v_id;
end;
$$;

-- 3) 小助手快捷回复与关键词自动回复（可由主管理员配置）
create table if not exists public.assistant_quick_replies (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope in ('admin', 'user')),
  label text not null,
  text text not null,
  sort_order integer not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.assistant_auto_replies (
  id uuid primary key default gen_random_uuid(),
  keyword text not null,
  reply text not null,
  enabled boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.assistant_quick_replies enable row level security;
alter table public.assistant_auto_replies enable row level security;
drop policy if exists "assistant quick replies read" on public.assistant_quick_replies;
create policy "assistant quick replies read" on public.assistant_quick_replies for select to authenticated using (true);
drop policy if exists "assistant quick replies manage" on public.assistant_quick_replies;
create policy "assistant quick replies manage" on public.assistant_quick_replies for all to authenticated
  using (public.is_manager() and public.has_permission('assistant.reply'))
  with check (public.is_manager() and public.has_permission('assistant.reply'));
drop policy if exists "assistant auto replies read" on public.assistant_auto_replies;
create policy "assistant auto replies read" on public.assistant_auto_replies for select to authenticated using (true);
drop policy if exists "assistant auto replies manage" on public.assistant_auto_replies;
create policy "assistant auto replies manage" on public.assistant_auto_replies for all to authenticated
  using (public.is_manager() and public.has_permission('assistant.reply'))
  with check (public.is_manager() and public.has_permission('assistant.reply'));

insert into public.assistant_quick_replies (scope, label, text, sort_order) select 'admin', '欢迎与指引', '你好，这里是 TeamFlow 官方客服。请问有什么可以帮你？', 1
  where not exists (select 1 from public.assistant_quick_replies where scope = 'admin' and label = '欢迎与指引');
insert into public.assistant_quick_replies (scope, label, text, sort_order) select 'admin', '团队认证流程', '团队认证需管理员发放申请编号；请在「团队」页填写编号并提交企业信息，审批通过后凭编号正式创建，并按团队任期生效。', 2
  where not exists (select 1 from public.assistant_quick_replies where scope = 'admin' and label = '团队认证流程');
insert into public.assistant_quick_replies (scope, label, text, sort_order) select 'admin', '举报与申诉', '如需举报或申诉，请提供成员 ID、发生时间与相关消息内容，管理员会在后台受理并反馈处理结果。', 3
  where not exists (select 1 from public.assistant_quick_replies where scope = 'admin' and label = '举报与申诉');
insert into public.assistant_quick_replies (scope, label, text, sort_order) select 'admin', '金币与充值', '金币通过 CCW 共创作品投币榜单核准后 1:1 入账，注册与签到均不赠送金币。', 4
  where not exists (select 1 from public.assistant_quick_replies where scope = 'admin' and label = '金币与充值');
insert into public.assistant_quick_replies (scope, label, text, sort_order) select 'admin', '好友与临时对话', '新成员加入不会自动互加好友。可在对方个人名片发起临时对话或发送好友申请，对方通过后才成为好友。', 5
  where not exists (select 1 from public.assistant_quick_replies where scope = 'admin' and label = '好友与临时对话');
insert into public.assistant_quick_replies (scope, label, text, sort_order) select 'admin', '稍后人工处理', '已收到你的留言，管理员会尽快核对并在此回复你。', 6
  where not exists (select 1 from public.assistant_quick_replies where scope = 'admin' and label = '稍后人工处理');
insert into public.assistant_quick_replies (scope, label, text, sort_order) select 'user', '如何创建认证团队？', '如何申请官方认证团队？需要准备什么？', 1
  where not exists (select 1 from public.assistant_quick_replies where scope = 'user' and label = '如何创建认证团队？');
insert into public.assistant_quick_replies (scope, label, text, sort_order) select 'user', '金币怎么获得？', '金币可以通过哪些方式获得？', 2
  where not exists (select 1 from public.assistant_quick_replies where scope = 'user' and label = '金币怎么获得？');
insert into public.assistant_quick_replies (scope, label, text, sort_order) select 'user', '怎么添加好友？', '如何添加好友？为什么同群成员不是好友？', 3
  where not exists (select 1 from public.assistant_quick_replies where scope = 'user' and label = '怎么添加好友？');
insert into public.assistant_quick_replies (scope, label, text, sort_order) select 'user', '如何举报违规？', '遇到违规消息应该怎么举报？', 4
  where not exists (select 1 from public.assistant_quick_replies where scope = 'user' and label = '如何举报违规？');

insert into public.assistant_auto_replies (keyword, reply, sort_order) select '反馈', '建议你在「版本反馈」中心提交详细意见或问题，并附上截图与系统信息，管理员会更快受理，你也能随时查看处理状态。', 1
  where not exists (select 1 from public.assistant_auto_replies where keyword = '反馈');
insert into public.assistant_auto_replies (keyword, reply, sort_order) select 'bug', '遇到异常请使用「版本反馈 → 问题反馈」选择对应的 Bug 等级，并附上截图和电脑版本信息，方便管理员快速定位修复。', 2
  where not exists (select 1 from public.assistant_auto_replies where keyword = 'bug');
insert into public.assistant_auto_replies (keyword, reply, sort_order) select '金币', '金币仅通过共创世界作品的投币榜单由管理员 1:1 核准入账，注册与签到均不赠送。', 3
  where not exists (select 1 from public.assistant_auto_replies where keyword = '金币');
insert into public.assistant_auto_replies (keyword, reply, sort_order) select '好友', '新成员加入不会自动成为好友；在对方名片可发送好友申请或发起临时对话。', 4
  where not exists (select 1 from public.assistant_auto_replies where keyword = '好友');
insert into public.assistant_auto_replies (keyword, reply, sort_order) select '团队', '认证团队需由主管理员发放申请编号，填写编号并提交企业信息，审批通过后凭编号创建。', 5
  where not exists (select 1 from public.assistant_auto_replies where keyword = '团队');

create or replace function public.auto_reply_assistant_message()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_conv public.conversations%rowtype;
  v_rule public.assistant_auto_replies%rowtype;
  v_sender uuid;
begin
  if new.kind = 'system' or coalesce(new.meta ->> 'assistant', 'false') = 'true' or coalesce(new.meta ->> 'auto', 'false') = 'true' then
    return new;
  end if;
  select * into v_conv from public.conversations where id = new.conversation_id;
  if not found or not coalesce(v_conv.is_assistant, false) then return new; end if;
  if exists (select 1 from public.profiles p where p.id = new.sender_id and (p.role = 'admin' or public.has_permission('assistant.reply'))) then
    return new;
  end if;
  select * into v_rule from public.assistant_auto_replies r
    where r.enabled and position(lower(btrim(r.keyword)) in lower(coalesce(new.content, ''))) > 0
    order by length(btrim(r.keyword)) desc, r.sort_order asc, r.created_at asc limit 1;
  if not found then return new; end if;
  v_sender := coalesce(v_conv.created_by, new.sender_id);
  insert into public.messages (conversation_id, sender_id, content, kind, meta)
  values (new.conversation_id, v_sender, v_rule.reply, 'text',
    jsonb_build_object('assistant', true, 'auto', true, 'keyword', v_rule.keyword));
  return new;
end;
$$;
drop trigger if exists trg_auto_reply_assistant_message on public.messages;
create trigger trg_auto_reply_assistant_message after insert on public.messages
  for each row execute function public.auto_reply_assistant_message();

do $$
declare t text;
begin
  foreach t in array array['contact_groups', 'assistant_quick_replies', 'assistant_auto_replies'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = t) then
      execute 'alter publication supabase_realtime add table public.' || t;
    end if;
  end loop;
end $$;

grant execute on function public.submit_feedback(text, text, text, text, text, text, jsonb) to authenticated;
grant execute on function public.auto_reply_assistant_message() to authenticated;

-- 4) 团队删除：物理清除团队、成员与全部申请编号记录，确保不留任何团队申请痕迹
create or replace function public.dissolve_team(p_team_id uuid, p_email text, p_code text, p_name text)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_team public.teams%rowtype;
  v_profile public.profiles%rowtype;
  v_auth_email text;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  select * into v_team from public.teams where id = p_team_id for update;
  if not found then raise exception '团队不存在'; end if;
  if v_team.owner_id <> v_uid then raise exception '只有团队创建者可以解散团队'; end if;
  if v_team.status not in ('active', 'approved', 'on_hold', 'pending') then raise exception '该团队当前不可解散'; end if;
  select * into v_profile from public.profiles where id = v_uid;
  select email into v_auth_email from auth.users where id = v_uid;
  if upper(btrim(coalesce(p_code, ''))) <> coalesce(v_profile.member_code, '') then
    raise exception '成员编号校验未通过';
  end if;
  if lower(btrim(coalesce(p_email, ''))) <> lower(coalesce(v_auth_email, v_profile.email, '')) then
    raise exception '注册邮箱校验未通过';
  end if;
  if btrim(coalesce(p_name, '')) <> v_team.name then
    raise exception '团队名称校验未通过';
  end if;
  if to_timestamp(coalesce((auth.jwt() ->> 'iat')::bigint, 0)) < now() - interval '15 minutes' then
    raise exception '身份验证已过期，请重新获取邮箱验证码';
  end if;

  delete from public.team_members where team_id = p_team_id;
  delete from public.team_application_codes where team_id = p_team_id or used_by = v_uid;
  delete from public.teams where id = p_team_id;
  delete from public.notifications where user_id = v_uid and type = 'team';
  insert into public.notifications (user_id, type, title, body, urgent)
  values (v_uid, 'team', '团队已删除', '「' || v_team.name || '」已通过身份验证删除，团队申请记录已一并清除。', true);
  perform public.admin_write_log('删除团队（身份已核验）', v_team.name || ' · 创建者 ' || coalesce(v_profile.member_code, '') || ' · 已清除申请记录');
  return true;
end;
$$;

/* ============================================================================
 * v37：通知页只保留重要事项（举报受理 / 礼物与金币 / 待办 / 团队 / @ / 强提醒 / 公告）
 * ========================================================================== */
drop policy if exists "notices delete own" on public.notifications;
create policy "notices delete own" on public.notifications for delete to authenticated
  using (auth.uid() = user_id);

-- 清理历史次要互动通知（戳一戳 / 特别关心 / 庆祝 / 投票 / 震动提醒 / 小助手留言 / 已收下礼物）
delete from public.notifications
where type in ('poke', 'special', 'celebrate', 'vote', 'shake', 'assistant')
   or title = '已收下礼物';

/* ============================================================================
 * v44：警告与封禁经服务端 RPC 真实生效（含通知、封禁原因、审计日志）
 * ========================================================================== */
create or replace function public.admin_warn_member(p_user_id uuid, p_reason text, p_note text default '')
returns boolean language plpgsql security definer set search_path = public as $$
declare v_target public.profiles%rowtype;
begin
  if auth.uid() is null or not public.is_manager() or not public.has_permission('user.ban') then
    raise exception '仅管理员可执行警告';
  end if;
  select * into v_target from public.profiles where id = p_user_id;
  if not found then raise exception '目标成员不存在'; end if;
  insert into public.notifications (user_id, type, title, body, urgent)
  values (p_user_id, 'warning', '管理员警告',
    '你发送的消息被举报（' || coalesce(nullif(trim(p_reason), ''), '违规内容') || '），请注意发言规范。' ||
    case when coalesce(nullif(trim(p_note), ''), '') <> '' then ' 管理员说明：' || trim(p_note) else '' end, true);
  perform public.admin_write_log('警告用户', coalesce(v_target.display_name, '') || ' · ' || coalesce(p_reason, ''));
  return true;
end;
$$;

create or replace function public.admin_ban_member(p_user_id uuid, p_banned boolean, p_reason text default '')
returns boolean language plpgsql security definer set search_path = public as $$
declare v_target public.profiles%rowtype; v_reason text := coalesce(nullif(trim(p_reason), ''), '违规封禁');
begin
  if auth.uid() is null or not public.is_manager() or not public.has_permission('user.ban') then
    raise exception '仅管理员可执行封禁或解封';
  end if;
  if p_user_id = auth.uid() then raise exception '不能封禁当前登录的管理员账号'; end if;
  select * into v_target from public.profiles where id = p_user_id;
  if not found then raise exception '目标成员不存在'; end if;
  if p_banned then
    update public.profiles set is_banned = true, ban_reason = v_reason where id = p_user_id;
    insert into public.bans (user_id, reason, created_by) values (p_user_id, v_reason, auth.uid());
    insert into public.notifications (user_id, type, title, body, urgent)
    values (p_user_id, 'warning', '账号已被封禁',
      '你的账号已被封禁，原因：' || v_reason || '。登录后可查看封禁说明并提交申诉。', true);
    perform public.admin_write_log('封禁账号', coalesce(v_target.display_name, '') || ' · ' || v_reason);
  else
    update public.profiles set is_banned = false, ban_reason = '' where id = p_user_id;
    insert into public.notifications (user_id, type, title, body, urgent)
    values (p_user_id, 'warning', '账号已解除封禁', '管理员已解除对你的封禁，你可以正常使用 TeamFlow。', true);
    perform public.admin_write_log('解封账号', coalesce(v_target.display_name, '') || ' · ' || v_reason);
  end if;
  return true;
end;
$$;

grant execute on function public.admin_warn_member(uuid, text, text) to authenticated;
grant execute on function public.admin_ban_member(uuid, boolean, text) to authenticated;

/* ============================================================================
 * v45：会话已读状态持久化（含小助手客服会话），打开即视为已读，红点不重复出现
 * ========================================================================== */
create table if not exists public.conversation_reads (
  user_id uuid not null references public.profiles(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (user_id, conversation_id)
);
alter table public.conversation_reads enable row level security;
drop policy if exists "conversation_reads select own" on public.conversation_reads;
create policy "conversation_reads select own" on public.conversation_reads for select to authenticated
  using (user_id = auth.uid());

-- 首次建表时把历史消息视为已读，避免重新登录后旧消息重新冒出红点
insert into public.conversation_reads (user_id, conversation_id, last_read_at)
select cm.user_id, cm.conversation_id, coalesce(max(m.created_at), now())
from public.conversation_members cm
left join public.messages m on m.conversation_id = cm.conversation_id
group by cm.user_id, cm.conversation_id
on conflict (user_id, conversation_id) do nothing;

create or replace function public.mark_conversation_read(p_conversation_id uuid, p_last_read_at timestamptz default now())
returns timestamptz language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_at timestamptz := coalesce(p_last_read_at, now()); v_out timestamptz;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not exists (select 1 from public.conversation_members where conversation_id = p_conversation_id and user_id = v_uid) then
    raise exception '无权标记该会话已读';
  end if;
  insert into public.conversation_reads (user_id, conversation_id, last_read_at)
  values (v_uid, p_conversation_id, v_at)
  on conflict (user_id, conversation_id) do update
    set last_read_at = greatest(public.conversation_reads.last_read_at, excluded.last_read_at)
  returning last_read_at into v_out;
  return v_out;
end;
$$;
grant execute on function public.mark_conversation_read(uuid, timestamptz) to authenticated;

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'conversation_reads') then
    alter publication supabase_realtime add table public.conversation_reads;
  end if;
end $$;

/* ============================================================================
 * v48：修复创建群聊触发 conversation_members RLS 报错
 * 原因：批量插入成员时，同一条 INSERT 内creator 自身那一行尚未提交，
 * is_conversation_member(conversation_id) 对其余成员行返回 false，导致 42501。
 * 解决：以 security definer RPC 原子创建会话与成员，并校验群成员均为好友。
 * ========================================================================== */
drop policy if exists "members join" on public.conversation_members;
create policy "members join" on public.conversation_members for insert to authenticated
  with check (
    (auth.uid() = user_id and (
      public.is_conversation_member(conversation_id)
      or exists (select 1 from public.conversations c where c.id = conversation_id and c.created_by = auth.uid())
      or public.is_manager()
    ))
    or (auth.uid() <> user_id and (
      public.is_conversation_member(conversation_id)
      or exists (select 1 from public.conversations c where c.id = conversation_id and c.created_by = auth.uid())
    ))
  );

create or replace function public.create_conversation_with_members(p_conversation jsonb, p_members uuid[])
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid := coalesce(nullif(p_conversation->>'id', '')::uuid, gen_random_uuid());
  v_type text := coalesce(p_conversation->>'type', 'group');
  v_member uuid;
  v_cnt int;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if p_members is null or array_length(p_members, 1) is null then raise exception '请选择会话成员'; end if;

  -- 建群仅能邀请已是好友的成员；单聊成员由客户端控制（好友或临时对话）
  if v_type = 'group' then
    foreach v_member in array p_members loop
      continue when v_member = v_uid;
      if not exists (
        select 1 from public.friendships f
        where f.status = 'accepted'
          and ((f.requester_id = v_uid and f.addressee_id = v_member)
            or (f.requester_id = v_member and f.addressee_id = v_uid))
      ) then
        raise exception '只能邀请已是好友的成员创建群聊';
      end if;
    end loop;
  else
    foreach v_member in array p_members loop
      if v_member <> v_uid and not exists (select 1 from public.profiles p where p.id = v_member) then
        raise exception '会话成员不存在';
      end if;
    end loop;
  end if;

  insert into public.conversations (
    id, name, type, created_by, pinned, muted, slow_mode, announcement, announcement_urgent,
    announcement_acks, description, allow_invite, mute_all, invite_confirm, is_temp, avatar_url, avatar_color
  ) values (
    v_id,
    coalesce(nullif(p_conversation->>'name', ''), '新会话'),
    v_type,
    v_uid,
    coalesce((p_conversation->>'pinned')::boolean, false),
    coalesce((p_conversation->>'muted')::boolean, false),
    coalesce((p_conversation->>'slow_mode')::boolean, false),
    coalesce(p_conversation->>'announcement', ''),
    coalesce((p_conversation->>'announcement_urgent')::boolean, false),
    coalesce(array(select jsonb_array_elements_text(coalesce(p_conversation->'announcement_acks', '[]'::jsonb))::uuid), '{}'::uuid[]),
    coalesce(p_conversation->>'description', ''),
    coalesce((p_conversation->>'allow_invite')::boolean, true),
    coalesce((p_conversation->>'mute_all')::boolean, false),
    coalesce((p_conversation->>'invite_confirm')::boolean, false),
    coalesce((p_conversation->>'is_temp')::boolean, false),
    coalesce(p_conversation->>'avatar_url', ''),
    coalesce(p_conversation->>'avatar_color', '#3370ff')
  );

  select count(*) into v_cnt from (
    select distinct x from unnest(p_members || array[v_uid]) as x
  ) t;
  if v_cnt > 500 then raise exception '单次会话成员过多'; end if;

  insert into public.conversation_members (conversation_id, user_id, role)
  select v_id, distinct_uid, case when distinct_uid = v_uid then 'owner' else 'member' end
  from (select distinct x as distinct_uid from unnest(p_members || array[v_uid]) as x) t;

  return v_id;
end;
$$;
grant execute on function public.create_conversation_with_members(jsonb, uuid[]) to authenticated;

/* ============================================================================
 * v49：红包领取服务端原子校验（每人每个红包限领一次、并发安全、金币服务端入账）
 * 原实现由客户端直接 UPDATE messages.meta，普通成员会被 "messages update own" RLS 拒绝，
 * 且已领取时仍返回旧份额触发开红包动画，造成「重复领取」错觉与余额不一致。
 * ========================================================================== */
create or replace function public.claim_red_packet(p_message_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_key text;
  v_conversation_id uuid;
  v_sender uuid;
  v_kind text;
  v_packet jsonb;
  v_claims jsonb;
  v_shares jsonb;
  v_count int;
  v_total int;
  v_mode text;
  v_idx int;
  v_share int;
  v_claimed_sum int;
  v_left int;
  v_slots_left int;
  v_rest int;
  v_pos int;
  i int;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  v_key := lower(v_uid::text);

  -- 行锁保证同一红包并发点击/多端同时领取不会重复入账
  select conversation_id, sender_id, kind, coalesce(meta->'packet', '{}'::jsonb)
    into v_conversation_id, v_sender, v_kind, v_packet
    from public.messages where id = p_message_id for update;
  if not found then raise exception '红包消息不存在'; end if;
  if v_kind <> 'redpacket' or v_packet is null or v_packet = '{}'::jsonb then
    raise exception '这不是一个红包';
  end if;
  if not public.is_conversation_member(v_conversation_id) then
    raise exception '无权领取该会话的红包';
  end if;

  v_count := greatest(1, coalesce((v_packet->>'count')::integer, 1));
  v_total := greatest(v_count, coalesce((v_packet->>'total')::integer, v_count));
  v_mode := coalesce(v_packet->>'mode', 'lucky');

  -- 规范化历史领取记录键名（大小写兼容）
  select coalesce(jsonb_object_agg(lower(t.k), t.v), '{}'::jsonb)
    into v_claims
    from jsonb_each(coalesce(v_packet->'claims', '{}'::jsonb)) as t(k, v);

  if v_claims ? v_key then
    return jsonb_build_object(
      'status', 'already',
      'amount', greatest(0, coalesce((v_claims->>v_key)::integer, 0)),
      'claims', v_claims, 'count', v_count, 'total', v_total
    );
  end if;

  select count(*) into v_idx from jsonb_object_keys(v_claims);
  if v_idx >= v_count then
    return jsonb_build_object('status', 'sold_out', 'amount', 0,
      'claims', v_claims, 'count', v_count, 'total', v_total);
  end if;

  -- 兼容历史红包：若未预生成整数份额则按总额与份数即时生成并落库
  v_shares := v_packet->'shares';
  if v_shares is null or jsonb_typeof(v_shares) <> 'array' or jsonb_array_length(v_shares) <> v_count then
    v_shares := '[]'::jsonb;
    for i in 1..v_count loop
      v_shares := v_shares || to_jsonb(greatest(1, v_total / v_count));
    end loop;
    if v_mode = 'equal' then
      v_rest := v_total - (v_total / v_count) * v_count;
      for i in 1..v_rest loop
        v_shares := jsonb_set(v_shares, array[(i - 1)::text],
          to_jsonb(coalesce((v_shares->>(i - 1))::integer, 0) + 1));
      end loop;
    else
      v_rest := greatest(0, v_total - v_count);
      while v_rest > 0 loop
        v_pos := 1 + floor(random() * v_count)::int;
        v_shares := jsonb_set(v_shares, array[(v_pos - 1)::text],
          to_jsonb(coalesce((v_shares->>(v_pos - 1))::integer, 0) + 1));
        v_rest := v_rest - 1;
      end loop;
    end if;
  end if;

  select coalesce(sum(coalesce((t.v)::integer, 0)), 0) into v_claimed_sum
    from jsonb_each_text(v_claims) as t(k, v);
  v_left := v_total - v_claimed_sum;
  if v_left <= 0 then
    return jsonb_build_object('status', 'sold_out', 'amount', 0,
      'claims', v_claims, 'count', v_count, 'total', v_total);
  end if;

  v_share := greatest(1, coalesce((v_shares->>v_idx)::integer, 1));
  v_slots_left := v_count - v_idx - 1;
  if v_slots_left > 0 then
    v_share := least(v_share, greatest(1, v_left - v_slots_left));
  else
    v_share := least(v_share, v_left);
  end if;
  if v_share <= 0 then
    return jsonb_build_object('status', 'sold_out', 'amount', 0,
      'claims', v_claims, 'count', v_count, 'total', v_total);
  end if;

  v_claims := jsonb_set(v_claims, array[v_key], to_jsonb(v_share), true);
  update public.messages
     set meta = jsonb_set(jsonb_set(meta, '{packet,shares}', v_shares), '{packet,claims}', v_claims)
   where id = p_message_id;

  perform public.apply_coin_delta(v_uid, v_share,
    '领取红包：' || coalesce((select display_name from public.profiles where id = v_sender), '成员'));

  return jsonb_build_object(
    'status', 'ok', 'amount', v_share,
    'claims', v_claims, 'count', v_count, 'total', v_total,
    'balance', coalesce((select coins from public.wallets where user_id = v_uid), 0)
  );
end;
$$;
grant execute on function public.claim_red_packet(uuid) to authenticated;

/* ============================================================================
 * v50：群公告置顶 + 仅群主/群管理员可发布群公告
 * ========================================================================== */
alter table public.conversations add column if not exists announcement_pinned boolean not null default false;

create or replace function public.protect_group_announcement()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.announcement is distinct from old.announcement
     or new.announcement_urgent is distinct from old.announcement_urgent
     or new.announcement_pinned is distinct from old.announcement_pinned then
    if not (
      public.is_admin()
      or old.created_by = auth.uid()
      or exists (
        select 1 from public.conversation_members
        where conversation_id = old.id and user_id = auth.uid() and role = 'admin'
      )
    ) then
      raise exception '仅群主或群管理员可发布群公告';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_protect_group_announcement on public.conversations;
create trigger trg_protect_group_announcement before update on public.conversations
for each row execute function public.protect_group_announcement();

/* ============================================================================
 * v2.0.1：群公告作为聊天消息 + 钉钉式确认已读
 * ========================================================================== */
alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check
  check (kind in ('text', 'file', 'system', 'poll', 'todo', 'forward', 'gift', 'redpacket', 'celebrate', 'announcement', 'card'));

create or replace function public.publish_group_announcement(
  p_conversation_id uuid,
  p_content text,
  p_urgent boolean default false,
  p_pinned boolean default false
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_conv public.conversations%rowtype;
  v_msg_id uuid;
  v_created timestamptz;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  select * into v_conv from public.conversations where id = p_conversation_id for update;
  if not found then raise exception '会话不存在'; end if;
  if v_conv.type <> 'group' then raise exception '仅群聊支持群公告'; end if;
  if not (
    public.is_admin()
    or v_conv.created_by = v_uid
    or exists (
      select 1 from public.conversation_members
      where conversation_id = v_conv.id and user_id = v_uid and role = 'admin'
    )
  ) then
    raise exception '仅群主或群管理员可发布群公告';
  end if;

  update public.conversations
     set announcement = coalesce(p_content, ''),
         announcement_urgent = coalesce(p_urgent, false),
         announcement_pinned = coalesce(p_pinned, false),
         announcement_acks = '{}'
   where id = v_conv.id;

  insert into public.messages (conversation_id, sender_id, content, kind, meta)
  values (
    v_conv.id, v_uid, '[群公告] ' || left(coalesce(p_content, ''), 60), 'announcement',
    jsonb_build_object('announcement', coalesce(p_content, ''), 'urgent', coalesce(p_urgent, false),
                       'pinned', coalesce(p_pinned, false), 'acks', '[]'::jsonb)
  )
  returning id, created_at into v_msg_id, v_created;

  if coalesce(p_urgent, false) then
    insert into public.notifications (user_id, type, title, body, urgent)
    select cm.user_id, 'announcement', '群公告强提醒',
           '「' || coalesce(v_conv.name, '群聊') || '」发布了需确认已读的群公告', true
      from public.conversation_members cm
     where cm.conversation_id = v_conv.id and cm.user_id <> v_uid;
  end if;

  return jsonb_build_object('id', v_msg_id, 'created_at', v_created);
end;
$$;
grant execute on function public.publish_group_announcement(uuid, text, boolean, boolean) to authenticated;

create or replace function public.ack_group_announcement(p_conversation_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_acks uuid[];
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if not exists (
    select 1 from public.conversation_members
    where conversation_id = p_conversation_id and user_id = v_uid
  ) then
    raise exception '无权确认该群公告';
  end if;
  select announcement_acks into v_acks from public.conversations
   where id = p_conversation_id for update;
  if not found then raise exception '会话不存在'; end if;
  if not (v_acks @> array[v_uid]) then
    update public.conversations
       set announcement_acks = array_append(announcement_acks, v_uid)
     where id = p_conversation_id;
    v_acks := array_append(v_acks, v_uid);
  end if;
  return jsonb_build_object('acks', to_jsonb(v_acks));
end;
$$;
grant execute on function public.ack_group_announcement(uuid) to authenticated;

/* ============================================================
 * v2.0.2：群头衔权限、字数限制与清除落库
 * 群头衔仅群主 / 群管理员 / 站点管理员可设置或清除；最多 12 字。
 * ============================================================ */
update public.conversation_members
   set group_title = left(group_title, 12)
 where char_length(group_title) > 12;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'conversation_members_group_title_len') then
    alter table public.conversation_members
      add constraint conversation_members_group_title_len check (char_length(group_title) <= 12);
  end if;
end $$;

create or replace function public.set_group_member_title(
  p_conversation_id uuid,
  p_user_id uuid,
  p_title text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_title text := coalesce(trim(p_title), '');
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not (public.is_admin() or public.is_group_admin(p_conversation_id)) then
    raise exception '仅群主和群管理员可设置群头衔';
  end if;
  if char_length(v_title) > 12 then
    raise exception '群头衔最多 12 个字';
  end if;
  if not exists (
    select 1 from public.conversation_members
     where conversation_id = p_conversation_id and user_id = p_user_id
  ) then
    raise exception '该用户不是本群成员';
  end if;
  update public.conversation_members
     set group_title = v_title
   where conversation_id = p_conversation_id and user_id = p_user_id;
  return jsonb_build_object('conversation_id', p_conversation_id, 'user_id', p_user_id, 'group_title', v_title);
end;
$$;
grant execute on function public.set_group_member_title(uuid, uuid, text) to authenticated;

/* ============================================================
 * v2.0.3：共创世界编程作品推荐广场
 * 自动读取封面并剪切；点赞 / 评论 / 每日 Star（每人每天限 1 个作品）
 * ============================================================ */
create table if not exists public.ccw_showcase (
  id uuid primary key default gen_random_uuid(),
  oid text not null unique,
  url text not null default '',
  title text not null,
  author_name text not null default '',
  author_avatar text not null default '',
  description text not null default '',
  cover_url text not null default '',
  cover_cropped text not null default '',
  crop_pos text not null default 'center',
  recommend_note text not null default '',
  creator_id uuid not null references public.profiles(id) on delete cascade,
  like_count integer not null default 0 check (like_count >= 0),
  star_count integer not null default 0 check (star_count >= 0),
  created_at timestamptz not null default now()
);
create index if not exists idx_ccw_showcase_created on public.ccw_showcase(created_at desc);

create table if not exists public.ccw_showcase_likes (
  work_id uuid not null references public.ccw_showcase(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (work_id, user_id)
);

create table if not exists public.ccw_showcase_stars (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.ccw_showcase(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  star_date date not null default ((now() at time zone 'Asia/Shanghai')::date),
  created_at timestamptz not null default now(),
  unique (user_id, star_date)
);

create table if not exists public.ccw_showcase_comments (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.ccw_showcase(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(trim(content)) between 1 and 300),
  created_at timestamptz not null default now()
);
create index if not exists idx_ccw_showcase_comments_work on public.ccw_showcase_comments(work_id, created_at asc);

alter table public.ccw_showcase enable row level security;
alter table public.ccw_showcase_likes enable row level security;
alter table public.ccw_showcase_stars enable row level security;
alter table public.ccw_showcase_comments enable row level security;

drop policy if exists "showcase read" on public.ccw_showcase;
create policy "showcase read" on public.ccw_showcase for select to authenticated using (true);
drop policy if exists "showcase delete" on public.ccw_showcase;
create policy "showcase delete" on public.ccw_showcase for delete to authenticated
  using (creator_id = auth.uid());

drop policy if exists "showcase likes read" on public.ccw_showcase_likes;
create policy "showcase likes read" on public.ccw_showcase_likes for select to authenticated using (true);
drop policy if exists "showcase stars read" on public.ccw_showcase_stars;
create policy "showcase stars read" on public.ccw_showcase_stars for select to authenticated using (true);
drop policy if exists "showcase comments read" on public.ccw_showcase_comments;
create policy "showcase comments read" on public.ccw_showcase_comments for select to authenticated using (true);
drop policy if exists "showcase comments delete" on public.ccw_showcase_comments;
create policy "showcase comments delete" on public.ccw_showcase_comments for delete to authenticated
  using (public.is_admin() or user_id = auth.uid());

create or replace function public.publish_ccw_showcase(
  p_oid text,
  p_url text,
  p_title text,
  p_author_name text default '',
  p_author_avatar text default '',
  p_description text default '',
  p_cover_url text default '',
  p_cover_cropped text default '',
  p_crop_pos text default 'center',
  p_recommend_note text default ''
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_oid text := lower(coalesce(trim(p_oid), ''));
  v_title text := coalesce(trim(p_title), '');
  v_cover text := coalesce(p_cover_cropped, '');
  v_note text := coalesce(trim(p_recommend_note), '');
  v_pos text := coalesce(p_crop_pos, 'center');
  v_row public.ccw_showcase%rowtype;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if v_oid !~ '^[a-f0-9]{24}$' then raise exception '共创世界作品 OID 格式不正确'; end if;
  if char_length(v_title) < 1 or char_length(v_title) > 120 then raise exception '作品标题需为 1–120 字'; end if;
  if char_length(v_note) > 200 then raise exception '推荐语最多 200 字'; end if;
  if v_cover <> '' and (left(v_cover, 11) <> 'data:image/' or char_length(v_cover) > 320000) then
    raise exception '封面图片数据无效或过大';
  end if;
  if v_pos not in ('center', 'top', 'bottom') then v_pos := 'center'; end if;
  if exists (select 1 from public.ccw_showcase where oid = v_oid) then
    raise exception '该作品已在推荐广场中';
  end if;
  insert into public.ccw_showcase (
    oid, url, title, author_name, author_avatar, description, cover_url, cover_cropped, crop_pos, recommend_note, creator_id
  ) values (
    v_oid, 'https://www.ccw.site/detail/' || v_oid, v_title,
    coalesce(trim(p_author_name), ''), coalesce(trim(p_author_avatar), ''),
    left(coalesce(p_description, ''), 1000), coalesce(trim(p_cover_url), ''), v_cover, v_pos, v_note, v_uid
  ) returning * into v_row;
  return to_jsonb(v_row);
end;
$$;
grant execute on function public.publish_ccw_showcase(text, text, text, text, text, text, text, text, text, text) to authenticated;

create or replace function public.toggle_ccw_showcase_like(p_work_id uuid, p_like boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_count integer;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not exists (select 1 from public.ccw_showcase where id = p_work_id) then raise exception '作品不存在'; end if;
  if p_like then
    insert into public.ccw_showcase_likes(work_id, user_id) values (p_work_id, v_uid) on conflict do nothing;
  else
    delete from public.ccw_showcase_likes where work_id = p_work_id and user_id = v_uid;
  end if;
  update public.ccw_showcase s
     set like_count = (select count(*) from public.ccw_showcase_likes l where l.work_id = s.id)
   where s.id = p_work_id
  returning like_count into v_count;
  return jsonb_build_object('liked', p_like, 'like_count', v_count);
end;
$$;
grant execute on function public.toggle_ccw_showcase_like(uuid, boolean) to authenticated;

create or replace function public.star_ccw_showcase(p_work_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_date date := (now() at time zone 'Asia/Shanghai')::date;
  v_existing record;
  v_count integer;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not exists (select 1 from public.ccw_showcase where id = p_work_id) then raise exception '作品不存在'; end if;
  select work_id into v_existing from public.ccw_showcase_stars where user_id = v_uid and star_date = v_date;
  if found then
    raise exception '今天已经 Star 过其他作品了，每人每天只能 Star 一个作品';
  end if;
  insert into public.ccw_showcase_stars(work_id, user_id, star_date) values (p_work_id, v_uid, v_date);
  update public.ccw_showcase s
     set star_count = (select count(*) from public.ccw_showcase_stars st where st.work_id = s.id)
   where s.id = p_work_id
  returning star_count into v_count;
  return jsonb_build_object('starred', true, 'star_count', v_count, 'star_date', v_date, 'work_id', p_work_id);
end;
$$;
grant execute on function public.star_ccw_showcase(uuid) to authenticated;

create or replace function public.add_ccw_showcase_comment(p_work_id uuid, p_content text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_text text := coalesce(trim(p_content), '');
  v_row public.ccw_showcase_comments%rowtype;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not exists (select 1 from public.ccw_showcase where id = p_work_id) then raise exception '作品不存在'; end if;
  if char_length(v_text) < 1 or char_length(v_text) > 300 then raise exception '评论需为 1–300 字'; end if;
  insert into public.ccw_showcase_comments(work_id, user_id, content) values (p_work_id, v_uid, v_text)
    returning * into v_row;
  return to_jsonb(v_row);
end;
$$;
grant execute on function public.add_ccw_showcase_comment(uuid, text) to authenticated;

/* ============================================================
 * v2.0.5：小助手客服会话统一初始化（一次性迁移，可重复重跑 SQL）
 * 清空所有小助手会话历史消息与旧通知，为每个会话写入统一欢迎语；
 * 之后每位新成员注册仍由 trg_ensure_assistant_on_signup 自动建会话并发同一句欢迎语。
 * ============================================================ */
create table if not exists public.schema_migrations (
  key text primary key,
  applied_at timestamptz not null default now()
);

do $$
declare
  v_admin uuid;
  v_conv record;
  v_member record;
begin
  if exists (select 1 from public.schema_migrations where key = 'assistant_welcome_reset_v2_0_5') then
    return;
  end if;
  select id into v_admin from public.profiles where role = 'admin' order by created_at asc limit 1;
  if v_admin is null then return; end if;

  for v_conv in select id from public.conversations where is_assistant loop
    delete from public.messages where conversation_id = v_conv.id;
    delete from public.notifications where conv_id = v_conv.id;
    insert into public.messages (conversation_id, sender_id, content, kind, meta)
    values (v_conv.id, v_admin,
      '欢迎加入 TeamFlow！我是 TeamFlow 小助手，有任何问题可以直接在这里留言，管理员会在后台逐条回复。',
      'text', jsonb_build_object('assistant', true));
    for v_member in select user_id from public.conversation_members where conversation_id = v_conv.id loop
      insert into public.conversation_reads (user_id, conversation_id, last_read_at)
      values (v_member.user_id, v_conv.id, now())
      on conflict (user_id, conversation_id) do update set last_read_at = excluded.last_read_at;
    end loop;
  end loop;

  insert into public.schema_migrations (key) values ('assistant_welcome_reset_v2_0_5') on conflict do nothing;
end $$;

/* ============================================================
 * v2.1.0：共创广场互动升级（评论头像/回复/点赞/删除） + 可操作卡片消息
 * ============================================================ */
alter table public.ccw_showcase_comments
  add column if not exists reply_to uuid,
  add column if not exists like_count integer not null default 0;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'ccw_showcase_comments_reply_fk') then
    alter table public.ccw_showcase_comments
      add constraint ccw_showcase_comments_reply_fk
      foreign key (reply_to) references public.ccw_showcase_comments(id) on delete set null;
  end if;
end $$;

create table if not exists public.ccw_showcase_comment_likes (
  comment_id uuid not null references public.ccw_showcase_comments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);
alter table public.ccw_showcase_comment_likes enable row level security;
drop policy if exists "showcase comment likes read" on public.ccw_showcase_comment_likes;
create policy "showcase comment likes read" on public.ccw_showcase_comment_likes
  for select to authenticated using (true);

drop function if exists public.add_ccw_showcase_comment(uuid, text);
create or replace function public.add_ccw_showcase_comment(
  p_work_id uuid, p_content text, p_reply_to uuid default null
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_text text := coalesce(trim(p_content), '');
  v_row public.ccw_showcase_comments%rowtype;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not exists (select 1 from public.ccw_showcase where id = p_work_id) then raise exception '作品不存在'; end if;
  if char_length(v_text) < 1 or char_length(v_text) > 300 then raise exception '评论需为 1–300 字'; end if;
  if p_reply_to is not null and not exists (
    select 1 from public.ccw_showcase_comments where id = p_reply_to and work_id = p_work_id
  ) then raise exception '被回复的评论不属于该作品'; end if;
  insert into public.ccw_showcase_comments(work_id, user_id, content, reply_to)
  values (p_work_id, v_uid, v_text, p_reply_to) returning * into v_row;
  return to_jsonb(v_row);
end;
$$;
grant execute on function public.add_ccw_showcase_comment(uuid, text, uuid) to authenticated;

create or replace function public.toggle_ccw_showcase_comment_like(p_comment_id uuid, p_like boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_count integer;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not exists (select 1 from public.ccw_showcase_comments where id = p_comment_id) then raise exception '评论不存在'; end if;
  if p_like then
    insert into public.ccw_showcase_comment_likes(comment_id, user_id) values (p_comment_id, v_uid) on conflict do nothing;
  else
    delete from public.ccw_showcase_comment_likes where comment_id = p_comment_id and user_id = v_uid;
  end if;
  update public.ccw_showcase_comments c
     set like_count = (select count(*) from public.ccw_showcase_comment_likes l where l.comment_id = c.id)
   where c.id = p_comment_id returning like_count into v_count;
  return jsonb_build_object('liked', p_like, 'like_count', v_count);
end;
$$;
grant execute on function public.toggle_ccw_showcase_comment_like(uuid, boolean) to authenticated;

create or replace function public.delete_ccw_showcase_comment(p_comment_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.ccw_showcase_comments%rowtype;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  select * into v_row from public.ccw_showcase_comments where id = p_comment_id;
  if not found then raise exception '评论不存在'; end if;
  if not (public.is_admin() or v_row.user_id = v_uid) then raise exception '只能删除自己的评论'; end if;
  delete from public.ccw_showcase_comments where id = p_comment_id;
  return jsonb_build_object('deleted', true, 'id', p_comment_id);
end;
$$;
grant execute on function public.delete_ccw_showcase_comment(uuid) to authenticated;

create or replace function public.delete_ccw_showcase(p_work_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.ccw_showcase%rowtype;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  select * into v_row from public.ccw_showcase where id = p_work_id;
  if not found then raise exception '作品不存在'; end if;
  if v_row.creator_id <> v_uid then raise exception '只能删除自己推荐的作品'; end if;
  delete from public.ccw_showcase where id = p_work_id;
  return jsonb_build_object('deleted', true, 'id', p_work_id);
end;
$$;
grant execute on function public.delete_ccw_showcase(uuid) to authenticated;

-- 可操作卡片消息模板（官方金币发放通知 / 账号异常提示 / 作品分享等）
create table if not exists public.card_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 60),
  card_type text not null default 'notice' check (card_type in ('notice', 'coins', 'warning', 'showcase')),
  title text not null check (char_length(trim(title)) between 1 and 120),
  body text not null default '' check (char_length(body) <= 1000),
  accent text not null default 'blue' check (accent in ('blue', 'amber', 'red', 'green')),
  action_label text not null default '' check (char_length(action_label) <= 40),
  action_url text not null default '' check (char_length(action_url) <= 600),
  enabled boolean not null default true,
  sort_order integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.card_templates enable row level security;
drop policy if exists "card templates read" on public.card_templates;
create policy "card templates read" on public.card_templates for select to authenticated using (true);
drop policy if exists "card templates admin write" on public.card_templates;
create policy "card templates admin write" on public.card_templates for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into public.card_templates (name, card_type, title, body, accent, action_label, action_url, sort_order)
select '金币发放通知', 'coins', '恭喜你收获官方发放的 {{coins}} 个金币',
       '金币已由管理员核准入账，可在个人资料中查看余额与流水。', 'amber', '查看我的金币', 'nav:settings', 1
 where not exists (select 1 from public.card_templates where name = '金币发放通知');
insert into public.card_templates (name, card_type, title, body, accent, action_label, action_url, sort_order)
select '账号异常提示', 'warning', '你的账号遇到了需要确认的问题',
       '请查看账号提示并尽快处理；如有疑问可在「版本反馈」或「进行申诉」联系管理员。', 'red', '前往查看', 'nav:feedback', 2
 where not exists (select 1 from public.card_templates where name = '账号异常提示');
-- v2.1.2：示例模板，演示按钮直达「设置 → 账号与安全 → 修改密码」
insert into public.card_templates (name, card_type, title, body, accent, action_label, action_url, sort_order)
select '账号安全提醒', 'warning', '账号安全提醒：建议尽快更新登录密码',
       '{{name}}，为保障账号安全，请前往「设置 → 账号与安全」修改密码，并核对注册邮箱。', 'red', '前往修改密码', 'nav:settings#password', 3
 where not exists (select 1 from public.card_templates where name = '账号安全提醒');

create or replace function public.send_card_message(
  p_conversation_id uuid,
  p_template_id uuid,
  p_vars jsonb default '{}'::jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_tpl public.card_templates%rowtype;
  v_title text;
  v_body text;
  v_card jsonb;
  v_msg public.messages%rowtype;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not (public.is_admin() or public.is_manager()) then raise exception '仅管理员可发送卡片消息'; end if;
  select * into v_tpl from public.card_templates where id = p_template_id and enabled;
  if not found then raise exception '卡片模板不存在或已停用'; end if;
  if not exists (select 1 from public.conversations where id = p_conversation_id) then raise exception '会话不存在'; end if;
  v_title := v_tpl.title;
  v_body := v_tpl.body;
  if p_vars is not null then
    v_title := replace(v_title, '{{coins}}', coalesce(p_vars ->> 'coins', '0'));
    v_body := replace(v_body, '{{coins}}', coalesce(p_vars ->> 'coins', '0'));
    v_title := replace(v_title, '{{name}}', coalesce(p_vars ->> 'name', ''));
    v_body := replace(v_body, '{{name}}', coalesce(p_vars ->> 'name', ''));
  end if;
  v_card := jsonb_build_object(
    'type', v_tpl.card_type, 'title', v_title, 'body', v_body, 'accent', v_tpl.accent,
    'actionLabel', v_tpl.action_label, 'actionUrl', v_tpl.action_url,
    'templateId', v_tpl.id, 'templateName', v_tpl.name
  );
  insert into public.messages (conversation_id, sender_id, content, kind, meta)
  values (p_conversation_id, v_uid, v_title, 'card', jsonb_build_object('card', v_card))
  returning * into v_msg;
  return to_jsonb(v_msg);
end;
$$;
grant execute on function public.send_card_message(uuid, uuid, jsonb) to authenticated;

create or replace function public.send_card_to_user(
  p_user_id uuid, p_template_id uuid, p_vars jsonb default '{}'::jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_cid uuid;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not (public.is_admin() or public.is_manager()) then raise exception '仅管理员可发送卡片消息'; end if;
  select c.id into v_cid from public.conversations c
    join public.conversation_members m on m.conversation_id = c.id and m.user_id = p_user_id
   where c.is_assistant limit 1;
  if v_cid is null then raise exception '未找到该成员的小助手会话'; end if;
  return public.send_card_message(v_cid, p_template_id, p_vars);
end;
$$;
grant execute on function public.send_card_to_user(uuid, uuid, jsonb) to authenticated;

do $$
declare t text;
begin
  foreach t in array array['ccw_showcase_comment_likes', 'card_templates'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = t) then
      execute 'alter publication supabase_realtime add table public.' || t;
    end if;
  end loop;
end $$;

-- ===== v2.1.4：反馈已读标记 + 邮箱展示开关 =====
alter table public.feedbacks add column if not exists seen_at timestamptz;
alter table public.feedbacks drop constraint if exists feedbacks_status_check;
alter table public.feedbacks add constraint feedbacks_status_check
  check (status in ('ignored', 'open', 'processing', 'resolved'));
alter table public.profiles add column if not exists show_email_to_others boolean not null default true;
alter table public.profiles add column if not exists show_email_to_admin boolean not null default true;

drop view if exists public.public_profiles;
create view public.public_profiles as
  select id, display_name, group_name, bio, color, online_status, member_code,
         member_title, avatar_url, created_at,
         show_email_to_others, show_email_to_admin,
         case when coalesce(show_email_to_others, true) and coalesce(show_email_to_admin, true)
              then email else null end as email
  from public.profiles;
grant select on public.public_profiles to authenticated;
/* ============================================================
 * TeamFlow v2.1.5 增量补丁（可重复执行，不删任何业务数据）
 * 同一用户在同一聊群，每天（Asia/Shanghai）最多 20 次强提醒，
 * 覆盖：强提醒消息、@全体成员、强提醒群公告，防止刷屏。
 * 用法：Supabase 控制台 → SQL Editor → 全文粘贴后点 Run
 * ============================================================ */

create or replace function public.enforce_urge_daily_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_day_start timestamptz := ((now() at time zone 'Asia/Shanghai')::date)::timestamp at time zone 'Asia/Shanghai';
  v_used int;
begin
  if new.sender_id is null or new.conversation_id is null then return new; end if;

  if not (
    coalesce((new.meta ->> 'urgent')::boolean, false)
    or coalesce((new.meta ->> 'atAll')::boolean, false)
    or (new.kind in ('text', 'system') and (new.content ~ '@全体成员' or new.content ~ '@所有人'))
  ) then return new; end if;

  select count(*) into v_used
    from public.messages m
   where m.sender_id = new.sender_id
     and m.conversation_id = new.conversation_id
     and m.created_at >= v_day_start
     and m.created_at < v_day_start + interval '1 day'
     and (
       coalesce((m.meta ->> 'urgent')::boolean, false)
       or coalesce((m.meta ->> 'atAll')::boolean, false)
       or (m.kind in ('text', 'system') and (m.content ~ '@全体成员' or m.content ~ '@所有人'))
     );

  if v_used >= 20 then
    raise exception 'URGE_DAILY_LIMIT: 你今天在该群已用满 20 次强提醒，请明天再试';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_urge_daily_limit on public.messages;
create trigger trg_urge_daily_limit before insert on public.messages
  for each row execute function public.enforce_urge_daily_limit();

select 'TeamFlow v2.1.5 patch applied' as status;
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
/* ============================================================
 * TeamFlow v2.1.8 增量补丁（可重复执行，不删任何业务数据）
 * 共创世界投币自动检测：按已绑定共创账号汇总作品投币榜，
 * 服务端只补累计差额 1:1 入账，无需管理员审批，不重复发放。
 * 用法：Supabase 控制台 → SQL Editor → 全文粘贴后点 Run
 * ============================================================ */

create or replace function public.sync_ccw_donation_auto(
  p_ccw_uid text,
  p_detected_donated integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_oid text := lower(btrim(coalesce(p_ccw_uid, '')));
  v_total integer := coalesce(p_detected_donated, 0);
  v_bind public.ccw_bindings%rowtype;
  v_delta integer;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if v_oid !~ '^[a-f0-9]{24}$' then raise exception '共创账号 ID 格式不正确'; end if;
  if v_total < 0 then raise exception '投币数不能为负数'; end if;

  select * into v_bind from public.ccw_bindings where user_id = v_uid for update;
  if not found then raise exception '请先绑定共创世界账号'; end if;
  if v_bind.ccw_uid <> v_oid then raise exception '共创账号与已绑定账号不一致'; end if;

  v_delta := greatest(0, v_total - coalesce(v_bind.verified_donated, 0));
  if v_delta = 0 then
    return jsonb_build_object('granted', 0, 'total', coalesce(v_bind.verified_donated, 0), 'user_id', v_uid);
  end if;

  update public.ccw_bindings
    set verified_donated = v_total, updated_at = now()
    where user_id = v_uid;
  update public.profiles
    set ccw_verified_donated = greatest(coalesce(ccw_verified_donated, 0), v_total)
    where id = v_uid;

  perform public.apply_coin_delta(v_uid, v_delta, 'CCW 作品投币 1:1 自动核验');

  insert into public.ccw_donation_verifications(
    user_id, ccw_uid, claimed_donated, approved_donated, status,
    note, created_by, reviewed_by, reviewed_at
  ) values (
    v_uid, v_oid, v_total, v_total, 'approved',
    '自动读取共创世界作品投币榜入账', v_uid, v_uid, now()
  );

  return jsonb_build_object('granted', v_delta, 'total', v_total, 'user_id', v_uid);
end;
$$;

grant execute on function public.sync_ccw_donation_auto(text, integer) to authenticated;

select 'TeamFlow v2.1.8 patch applied' as status;
/* ============================================================
 * TeamFlow v2.1.9 增量补丁（可重复执行，不删任何业务数据）
 * 1) 新增仅 service_role 可执行的投币入账 RPC，配合 Edge Function
 *    sync-ccw-donation 服务端代查共创世界作品投币榜；
 * 2) 撤销客户端对旧 RPC sync_ccw_donation_auto 的执行权限，
 *    杜绝伪造 detected_donated 直接入账；
 * 3) 收口 apply_coin_delta：客户端改走 client_apply_coin_delta，
 *    普通成员不可自行调用 RPC 给自己增加金币（消费扣币不受影响）。
 * 用法：Supabase 控制台 → SQL Editor → 全文粘贴后点 Run
 * ============================================================ */

-- 1) 服务端权威入账：仅由 Edge Function 用 service_role 调用
create or replace function public.sync_ccw_donation_server(
  p_user_id uuid,
  p_detected_donated integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := p_user_id;
  v_oid text;
  v_total integer := greatest(0, coalesce(p_detected_donated, 0));
  v_bind public.ccw_bindings%rowtype;
  v_delta integer;
  v_prev_sub text;
begin
  if v_uid is null then raise exception '缺少用户 ID'; end if;
  if v_total < 0 or v_total > 10000000 then raise exception '投币数超出合理范围'; end if;

  select * into v_bind from public.ccw_bindings where user_id = v_uid for update;
  if not found then raise exception '请先绑定共创世界账号'; end if;
  v_oid := lower(btrim(coalesce(v_bind.ccw_uid, '')));
  if v_oid !~ '^[a-f0-9]{24}$' then raise exception '共创账号 ID 格式不正确'; end if;

  v_delta := greatest(0, v_total - coalesce(v_bind.verified_donated, 0));
  if v_delta = 0 then
    return jsonb_build_object('granted', 0, 'total', coalesce(v_bind.verified_donated, 0), 'user_id', v_uid);
  end if;

  update public.ccw_bindings
    set verified_donated = v_total, updated_at = now()
    where user_id = v_uid;
  update public.profiles
    set ccw_verified_donated = greatest(coalesce(ccw_verified_donated, 0), v_total)
    where id = v_uid;

  -- service_role 上下文下 auth.uid() 为空，临时设置 JWT claim 以复用原子金币入账逻辑
  v_prev_sub := current_setting('request.jwt.claim.sub', true);
  perform set_config('request.jwt.claim.sub', v_uid::text, true);
  perform public.apply_coin_delta(v_uid, v_delta, 'CCW 作品投币 1:1 服务端核验');
  perform set_config('request.jwt.claim.sub', coalesce(v_prev_sub, ''), true);

  insert into public.ccw_donation_verifications(
    user_id, ccw_uid, claimed_donated, approved_donated, status,
    note, created_by, reviewed_by, reviewed_at
  ) values (
    v_uid, v_oid, v_total, v_total, 'approved',
    '服务端代查共创世界作品投币榜 1:1 入账', v_uid, v_uid, now()
  );

  return jsonb_build_object('granted', v_delta, 'total', v_total, 'user_id', v_uid);
end;
$$;

revoke all on function public.sync_ccw_donation_server(uuid, integer) from public, anon, authenticated;
grant execute on function public.sync_ccw_donation_server(uuid, integer) to service_role;

-- 2) 旧版「客户端上报检测值」RPC 不再对浏览器开放，只保留服务端兼容
revoke all on function public.sync_ccw_donation_auto(text, integer) from public, anon, authenticated;
grant execute on function public.sync_ccw_donation_auto(text, integer) to service_role;

-- 3) 客户端金币 RPC 收口：本人消费扣币自由，正向入账须有 user.coins 管理权限
create or replace function public.client_apply_coin_delta(
  p_user_id uuid,
  p_delta integer,
  p_reason text default ''
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if v_uid <> p_user_id and not public.has_permission('user.coins') then
    raise exception 'Forbidden';
  end if;
  if p_delta > 0 and not public.has_permission('user.coins') then
    raise exception '金币入账须经服务端核验';
  end if;
  return public.apply_coin_delta(p_user_id, p_delta, p_reason);
end;
$$;

revoke all on function public.client_apply_coin_delta(uuid, integer, text) from public, anon;
grant execute on function public.client_apply_coin_delta(uuid, integer, text) to authenticated;

-- 原子入账函数仅供内部 security definer 函数与服务端调用
revoke all on function public.apply_coin_delta(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.apply_coin_delta(uuid, integer, text) to service_role;

select 'TeamFlow v2.1.9 patch applied' as status;
/* ============================================================
 * TeamFlow v2.1.13 增量补丁（可重复执行，不删任何业务数据）
 * 修复「设为管理员后刷新又变回成员」：
 * 1) 新增服务端权威 RPC admin_set_member_role(uuid, text)，
 *    仅任期内主管理员可调用，绕过 protect_profile_fields 对
 *    role 的客户端保护并写审计日志；
 * 2) 收口 profiles UPDATE 的 RLS with check，副管理员不能
 *    直接改他人角色提权。
 * 用法：Supabase 控制台 → SQL Editor → 全文粘贴后点 Run
 * ============================================================ */

create or replace function public.admin_set_member_role(
  p_user_id uuid,
  p_role text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_role text := lower(btrim(coalesce(p_role, '')));
  v_name text;
  v_code text;
  v_admins int;
begin
  if v_uid is null then raise exception '请先登录'; end if;
  if not public.is_admin() then raise exception '只有任期内的主管理员可以调整管理员角色'; end if;
  if v_role not in ('admin', 'member') then raise exception '角色只能为 admin 或 member'; end if;

  select display_name, coalesce(member_code, '') into v_name, v_code
    from public.profiles where id = p_user_id;
  if v_name is null then raise exception '成员不存在'; end if;

  if p_user_id = v_uid and v_role = 'member' then
    select count(*) into v_admins from public.profiles where role = 'admin' and not is_banned;
    if v_admins <= 1 then raise exception '不能撤销唯一主管理员的管理员身份'; end if;
  end if;

  -- 仅在服务端完成权限校验后，临时放行字段保护触发器对 role 的锁定
  perform set_config('teamflow.system_write', '1', true);
  update public.profiles set role = v_role where id = p_user_id;
  if not found then
    perform set_config('teamflow.system_write', '', true);
    raise exception '角色写入失败，请重试';
  end if;
  perform set_config('teamflow.system_write', '', true);

  perform public.admin_write_log('调整角色',
    v_code || ' ' || v_name || ' → ' || case when v_role = 'admin' then '管理员' else '成员' end);

  return jsonb_build_object('user_id', p_user_id, 'role', v_role, 'name', v_name);
end;
$$;

revoke all on function public.admin_set_member_role(uuid, text) from public, anon;
grant execute on function public.admin_set_member_role(uuid, text) to authenticated;

-- 明确 RLS with check：副管理员可改自己资料，但不能通过直改 profiles 提权
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated
  using (auth.uid() = id or public.is_manager())
  with check (auth.uid() = id or public.is_admin());

select 'TeamFlow v2.1.13 patch applied' as status;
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

-- TeamFlow v2.1.18 — 表情回应服务端持久化、大群默认最高存储等级、群文件升级权限收敛（可重复执行）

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

insert into public.group_file_plans (conversation_id, plan_code, paid_until, purchased_by)
values ('00000000-0000-4000-8000-000000000001', 'month', now() + interval '100 years', null)
on conflict (conversation_id) do nothing;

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
