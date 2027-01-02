// TeamFlow v2.1.10 — 服务端代查共创世界作品投币榜并 1:1 入账
// 浏览器只携带登录 JWT 调用本函数；榜单查询、金额汇总、绑定关系校验全部在服务端完成，
// 前端无法传入 ccw_uid 或 detected_donated，因此无法伪造投币数刷金币。
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const CCW_CREATION_OID = '6b2fdb43d78cdf713ad1ac67';
const CCW_RANKING_URL = 'https://community-web.ccw.site/creation_donated_record/ranking_list';
const MAX_PAGES = 5;

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

// 分页读取作品投币榜，汇总指定共创账号（donatorOid）的累计投币数
async function fetchCcwDonationTotal(ccwUid: string): Promise<{ total: number; rows: number }> {
  const oid = ccwUid.toLowerCase();
  const rows: Array<{ donatorOid?: string; bucks?: number | string }> = [];

  for (let page = 1; page <= MAX_PAGES; page++) {
    const resp = await fetch(`${CCW_RANKING_URL}?page=${page}&perPage=100`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ creationOid: CCW_CREATION_OID }),
      signal: AbortSignal.timeout(10000),
    });
    if (!resp.ok) throw new Error(`共创世界投币榜读取失败（HTTP ${resp.status}）`);
    const payload = await resp.json();
    const body = payload?.body;
    if (!body || typeof body !== 'object') throw new Error('共创世界投币榜返回格式异常');
    if (payload.code != null && String(payload.code) !== '200') {
      throw new Error(`共创世界投币榜返回错误：${payload.msg || payload.code}`);
    }
    // 暂无投币时 CCW 返回 rankingList: null，按空榜单处理
    const raw = body.rankingList;
    if (raw == null) break;
    const pageRows = Array.isArray(raw) ? raw : (Array.isArray(raw.data) ? raw.data : null);
    if (!pageRows) throw new Error('共创世界投币榜返回格式异常');
    rows.push(...pageRows);
    if (pageRows.length < 100) break;
  }

  const total = rows.reduce((sum, rec) => {
    if (String(rec?.donatorOid || '').toLowerCase() !== oid) return sum;
    const bucks = Math.round(Number(rec?.bucks) || 0);
    return sum + (bucks > 0 ? bucks : 0);
  }, 0);
  return { total, rows: rows.length };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (req.method !== 'POST') return jsonResponse({ ok: false, error: '仅支持 POST 请求' }, 405);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || Deno.env.get('SUPABASE_PUBLISHABLE_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !anonKey || !serviceKey) {
    return jsonResponse({ ok: false, error: '服务端配置缺失，请检查 Edge Function 环境变量' }, 500);
  }

  const authHeader = req.headers.get('Authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return jsonResponse({ ok: false, error: '请先登录' }, 401);

  // 1) 用调用者 JWT 校验登录身份
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser(token);
  if (userErr || !userData?.user) {
    return jsonResponse({ ok: false, error: '登录状态已失效，请重新登录' }, 401);
  }
  const userId = userData.user.id;

  // 2) 以 service_role 读取该用户的共创绑定，不信任前端任何金额或账号参数
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: bind, error: bindErr } = await admin
    .from('ccw_bindings')
    .select('ccw_uid, ccw_name, verified_donated')
    .eq('user_id', userId)
    .maybeSingle();
  if (bindErr) return jsonResponse({ ok: false, error: '读取共创绑定失败：' + bindErr.message }, 500);
  if (!bind?.ccw_uid) return jsonResponse({ ok: false, error: '请先绑定共创世界账号' }, 400);

  try {
    // 3) 服务端代查榜单并汇总
    const { total: detected, rows: rankingRows } = await fetchCcwDonationTotal(bind.ccw_uid);

    // 4) 仅 service_role 可执行的入账 RPC：只补累计差额，1:1 发放，不重复入账
    const { data: result, error: rpcErr } = await admin.rpc('sync_ccw_donation_server', {
      p_user_id: userId,
      p_detected_donated: detected,
    });
    if (rpcErr) return jsonResponse({ ok: false, error: '入账失败：' + rpcErr.message }, 500);

    return jsonResponse({
      ok: true,
      detected,
      ranking_rows: rankingRows,
      granted: Number(result?.granted || 0),
      total: Number(result?.total || detected),
      ccw_uid: bind.ccw_uid,
      checked_at: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return jsonResponse({ ok: false, error: message }, 502);
  }
});
