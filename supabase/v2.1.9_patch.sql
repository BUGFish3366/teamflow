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
