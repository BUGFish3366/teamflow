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
alter table public.profiles drop constraint if exists profiles_online_status_check;
alter table public.profiles add constraint profiles_online_status_check check (online_status in ('online', 'busy', 'away', 'invisible'));
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('admin', 'member'));
alter table public.profiles add column if not exists chat_background text not null default '';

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
  kind text not null default 'text' check (kind in ('text', 'file', 'system', 'poll', 'todo', 'forward', 'gift', 'redpacket', 'celebrate')),
  meta jsonb,
  created_at timestamptz not null default now()
);
alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check check (kind in ('text', 'file', 'system', 'poll', 'todo', 'forward', 'gift', 'redpacket', 'celebrate'));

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
  values ('TeamFlow 小助手', 'direct', v_admin, true, '由管理员或 AI 接管回复的官方助手会话')
  returning id into v_cid;
  insert into public.conversation_members (conversation_id, user_id, role)
  values (v_cid, new.id, 'member'), (v_cid, v_admin, 'admin');
  insert into public.messages (conversation_id, sender_id, content, kind, meta)
  values (v_cid, v_admin, '欢迎加入 TeamFlow！我是 TeamFlow 小助手，有任何问题可以直接在这里留言，管理员会在这里回复你。', 'text', jsonb_build_object('assistant', true));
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
      values ('TeamFlow 小助手', 'direct', v_admin, true, '由管理员或 AI 接管回复的官方助手会话')
      returning id into v_cid;
      insert into public.conversation_members (conversation_id, user_id, role)
      values (v_cid, v_user.id, 'member'), (v_cid, v_admin, 'admin');
      insert into public.messages (conversation_id, sender_id, content, kind, meta)
      values (v_cid, v_admin, '欢迎加入 TeamFlow！我是 TeamFlow 小助手，有任何问题可以直接在这里留言，管理员会在这里回复你。', 'text', jsonb_build_object('assistant', true));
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

-- 群头衔与禁言仅群主/群管理员（或本人改自己的头衔）可改
create or replace function public.protect_member_extras()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() and not public.is_group_admin(new.conversation_id) then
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
  reviewed_at timestamptz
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

-- 团队申请编号发放 → 用户凭编号申请 → 管理员审批认证 → 官方头衔同步到资料与消息
create or replace function public.issue_team_application_code(p_code text, p_note text default '')
returns text language plpgsql security definer set search_path = public as $$
declare v_code text := upper(btrim(coalesce(p_code, '')));
begin
  if not public.has_permission('team.approve') then raise exception '无团队审批权限'; end if;
  if v_code !~ '^[A-Z0-9_-]{4,24}$' then raise exception '申请编号需为 4–24 位字母、数字、下划线或连字符'; end if;
  insert into public.team_application_codes (code, created_by, note)
  values (v_code, auth.uid(), coalesce(p_note, ''))
  on conflict (code) do nothing;
  if not found then raise exception '该申请编号已存在'; end if;
  perform public.admin_write_log('发放团队申请编号', v_code || case when coalesce(p_note, '') <> '' then ' · ' || p_note else '' end);
  return v_code;
end;
$$;

create or replace function public.apply_for_team(p_code text, p_name text, p_description text default '', p_avatar_color text default '#3370ff', p_avatar_url text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_code text := upper(btrim(coalesce(p_code, ''))); v_uid uuid := auth.uid(); v_team public.teams%rowtype;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if btrim(coalesce(p_name, '')) = '' then raise exception '请填写团队名称'; end if;
  update public.team_application_codes set used_by = v_uid, used_at = now()
    where code = v_code and used_by is null;
  if not found then raise exception '申请编号不存在或已被使用'; end if;
  insert into public.teams (name, description, avatar_color, avatar_url, owner_id, application_code, status, created_by)
  values (btrim(p_name), coalesce(p_description, ''), coalesce(p_avatar_color, '#3370ff'), coalesce(p_avatar_url, ''), v_uid, v_code, 'pending', v_uid)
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
  if p_approve and v_title = '' then raise exception '请填写官方认证头衔'; end if;
  update public.teams
    set status = case when p_approve then 'approved' else 'rejected' end,
        official = p_approve,
        badge_title = case when p_approve then v_title else '' end,
        review_note = coalesce(p_note, ''), reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_team_id
    returning * into v_team;
  if p_approve then
    perform set_config('teamflow.system_write', '1', true);
    update public.profiles set member_title = v_title where id = v_team.owner_id;
    perform set_config('teamflow.system_write', '', true);
    update public.team_members set title = v_title where team_id = v_team.id and user_id = v_team.owner_id;
    insert into public.notifications (user_id, type, title, body, urgent)
    values (v_team.owner_id, 'team', '团队认证通过', '「' || v_team.name || '」已获官方认证，头衔「' || v_title || '」已显示在你的消息与个人主页。', true);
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
  select id, display_name, group_name, bio, color, online_status, member_code, member_title, created_at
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
grant execute on function public.issue_team_application_code(text, text) to authenticated;
grant execute on function public.apply_for_team(text, text, text, text, text) to authenticated;
grant execute on function public.review_team_application(uuid, boolean, text, text) to authenticated;
grant execute on function public.submit_feedback(text, text, text) to authenticated;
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
