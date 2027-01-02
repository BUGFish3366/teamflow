/* ============================================================
 * TeamFlow v2.1.4 增量补丁（可重复执行，不删任何业务数据）
 * 1) 意见反馈「已读」标记 seen_at（仅管理员可见，不通知提交者）
 * 2) 成员邮箱对外展示开关（show_email_to_others / show_email_to_admin）
 * 用法：Supabase 控制台 → SQL Editor → 全文粘贴后点 Run
 * ============================================================ */

-- 1) 反馈已读标记（与处理状态完全独立）
alter table public.feedbacks add column if not exists seen_at timestamptz;
alter table public.feedbacks drop constraint if exists feedbacks_status_check;
alter table public.feedbacks add constraint feedbacks_status_check
  check (status in ('ignored', 'open', 'processing', 'resolved'));

-- 2) 邮箱展示偏好
alter table public.profiles add column if not exists show_email_to_others boolean not null default true;
alter table public.profiles add column if not exists show_email_to_admin boolean not null default true;

-- 3) 公开资料视图：按成员开关决定普通成员能否看到邮箱；
--    关闭「对管理员展示」后任何视图都不返回邮箱（管理员可在小助手会话中查看）
drop view if exists public.public_profiles;
create view public.public_profiles as
  select id, display_name, group_name, bio, color, online_status, member_code,
         member_title, avatar_url, created_at,
         show_email_to_others, show_email_to_admin,
         case when coalesce(show_email_to_others, true) and coalesce(show_email_to_admin, true)
              then email else null end as email
  from public.profiles;
grant select on public.public_profiles to authenticated;

select 'TeamFlow v2.1.4 patch applied' as status;
