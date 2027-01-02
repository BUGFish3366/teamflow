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
