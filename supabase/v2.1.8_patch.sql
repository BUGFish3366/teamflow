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
