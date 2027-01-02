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
