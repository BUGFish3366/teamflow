// TeamFlow v2.1.17 — 群文件到期自动清理
// 前端登录后在打开群文件/商城时异步触发；服务端用 service_role 删除已到期文件对象与元数据。
// 网关 verify_jwt = false，函数内自行校验 Bearer JWT，避免旧密钥签名开关影响。
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (req.method !== 'POST') return jsonResponse({ ok: false, error: '仅支持 POST' }, 405);

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || Deno.env.get('SUPABASE_PUBLISHABLE_KEY') || '';
  if (!supabaseUrl || !serviceRoleKey || !anonKey) {
    return jsonResponse({ ok: false, error: '服务端环境变量缺失' }, 500);
  }

  const authHeader = req.headers.get('Authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return jsonResponse({ ok: false, error: '请先登录' }, 401);

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser(token);
  if (userErr || !userData?.user) return jsonResponse({ ok: false, error: '登录已过期，请重新登录' }, 401);

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: expired, error: selErr } = await admin
    .from('group_files')
    .select('id, storage_path')
    .lt('expires_at', new Date().toISOString())
    .limit(200);
  if (selErr) return jsonResponse({ ok: false, error: '读取过期文件失败：' + selErr.message }, 500);
  if (!expired || expired.length === 0) return jsonResponse({ ok: true, deleted: 0, storage_deleted: 0 });

  let storageDeleted = 0;
  for (const row of expired) {
    const path = String(row.storage_path || '');
    if (!path) continue;
    const { error: rmErr } = await admin.storage.from('chat').remove([path]);
    if (!rmErr) storageDeleted++;
  }

  const ids = expired.map((r) => r.id);
  const { error: delErr } = await admin.from('group_files').delete().in('id', ids);
  if (delErr) return jsonResponse({ ok: false, error: '删除过期记录失败：' + delErr.message }, 500);

  return jsonResponse({ ok: true, deleted: ids.length, storage_deleted: storageDeleted });
});
