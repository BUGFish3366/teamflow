/* ============================================================
 * TeamFlow v2.1.1 / v2.1.2 增量补丁（可重复执行，不删任何业务数据）
 * 用途：修复线上「转发失败 messages_kind_check」与
 *       「Could not find the function public.delete_ccw_showcase_comment」
 * 用法：Supabase 控制台 → SQL Editor → 全文粘贴后点 Run
 *       执行完刷新网页（建议 Ctrl+F5）即可。
 * ============================================================ */

-- 1) 消息类型允许 'card'（卡片消息 / 作品转发卡片）
alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check
  check (kind in ('text', 'file', 'system', 'poll', 'todo', 'forward', 'gift', 'redpacket', 'celebrate', 'announcement', 'card'));

-- 2) 评论回复与点赞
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

-- 3) 作品删除仅限发布本人
drop policy if exists "showcase delete" on public.ccw_showcase;
create policy "showcase delete" on public.ccw_showcase for delete to authenticated
  using (creator_id = auth.uid());

-- 4) 评论相关 RPC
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

-- 5) 可操作卡片消息模板与 RPC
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

-- 6) 实时订阅补齐
do $$
declare t text;
begin
  foreach t in array array['ccw_showcase_comment_likes', 'card_templates'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = t) then
      execute 'alter publication supabase_realtime add table public.' || t;
    end if;
  end loop;
end $$;

select 'TeamFlow v2.1.2 patch applied' as status;
