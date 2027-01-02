/* ============================================================
 * TeamFlow v2.1.7 增量补丁（可重复执行，不删任何业务数据）
 * 修复 v2.1.6 绑定共创世界账号报错：
 *   function generate_random_bytes(bigint) does not exist
 * 原因：create_ccw_bind_challenge 依赖 pgcrypto 的 gen_random_bytes，
 *       部分 Supabase 项目未启用该扩展。改用内置 md5 + random 生成口令。
 * 用法：Supabase 控制台 → SQL Editor → 全文粘贴后点 Run
 * ============================================================ */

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

grant execute on function public.create_ccw_bind_challenge() to authenticated;

select 'TeamFlow v2.1.7 patch applied' as status;
