-- TeamFlow · 一次性清空所有团队与团队头衔（SQL Editor 直接运行，可重复运行）
-- 只清理团队数据与团队衍生头衔，不删除账号、消息、群聊、金币等其他数据。
-- 官方头衔统一为「官方」两字，仅由主管理员发放（含 TeamFlow 小助手）。

begin;

delete from public.team_members;
delete from public.teams;
delete from public.team_application_codes;
delete from public.notifications where type = 'team' or title like '%团队%' or body like '%团队%';

-- 清理所有人已有的团队头衔，并向 TeamFlow 小助手发放「官方」
do $$
begin
  perform set_config('teamflow.system_write', '1', true);
  update public.profiles set member_title = '' where member_title <> '';
  perform set_config('teamflow.system_write', '', true);
  if to_regclass('public.official_titles') is not null then
    execute 'delete from public.official_titles where subject <> ''assistant''';
    execute 'insert into public.official_titles (subject) values (''assistant'') on conflict (subject) do nothing';
  end if;
end $$;

commit;

select
  (select count(*) from public.teams) as teams_left,
  (select count(*) from public.team_application_codes) as codes_left,
  (select count(*) from public.profiles where member_title <> '') as titles_left;
