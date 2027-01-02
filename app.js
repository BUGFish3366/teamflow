(function () {
  'use strict';

  var SESSION_KEY = 'teamflow_session';
  // 正式部署唯一配置位置：填入你的 Supabase Project URL 与 anon public key 后推送上线，
  // 所有访客打开网页即自动连接同一云端，账号与消息以邮箱验证为准。
  var DEFAULT_CLOUD_CONFIG = { url: 'https://xnleiiimbispbruaxwqd.supabase.co', key: 'sb_publishable_NVt4mzCuSwEBPGjG7rGgRQ_p1QtGPwt' };

  var $ = function (id) {
    var el = document.getElementById(id);
    if (el) return el;
    if (id.indexOf('btnClose') === 0) {
      var rest = id.slice(8);
      return document.querySelector('[data-close="' + rest.charAt(0).toLowerCase() + rest.slice(1) + 'Modal"]');
    }
    return null;
  };
  var ICONS = {
    message: '<path d="M13.6 10.3a2 2 0 0 1-2 2H5.5l-2.6 2V4.2a2 2 0 0 1 2-2h6.7a2 2 0 0 1 2 2z"/>',
    star: '<path d="m8 2 1.8 3.8 4.2.6-3 2.9.7 4.2-3.7-2-3.7 2 .7-4.2-3-2.9 4.2-.6z"/>',
    mute: '<path d="M9 2.5a3 3 0 0 0-3 3v3.2L4.2 11h7.6L10 8.7V5.5a3 3 0 0 0-1-2.2M6.8 12.6a1.7 1.7 0 0 0 3 0M2.5 2.5l11 11"/>',
    pin: '<path d="M6.2 2.5h5.6l-.7 4 2 2v1.2H4.9V8.5l2-2zM8 9.7v4.3"/>',
    at: '<circle cx="8" cy="8" r="2.1"/><path d="M10.1 8v1.1a1.8 1.8 0 0 0 3.6 0V8a5.7 5.7 0 1 0-2.3 4.6"/>',
    copy: '<rect x="5" y="5" width="8.5" height="8.5" rx="1.2"/><path d="M10.5 5V3.8a1.2 1.2 0 0 0-1.2-1.2H3.8a1.2 1.2 0 0 0-1.2 1.2v5.5a1.2 1.2 0 0 0 1.2 1.2H5"/>',
    reply: '<path d="M6 4.5 2.5 8 6 11.5M2.8 8h6.6a3.6 3.6 0 0 1 3.6 3.6V12"/>',
    forward: '<path d="M10 4.5 13.5 8 10 11.5M13.2 8H6.6A3.6 3.6 0 0 0 3 11.6V12"/>',
    recall: '<path d="M3.2 7A5 5 0 1 1 4.5 11M3 3.5V7h3.5"/>',
    trash: '<path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.6 8.2a1 1 0 0 0 1 .9h3.8a1 1 0 0 0 1-.9l.6-8.2"/>',
    poke: '<path d="M7 8.5V3.6a1.1 1.1 0 0 1 2.2 0v3.6M9.2 7.2V5.4a1.1 1.1 0 0 1 2.2 0v2M11.4 7.4V6.3a1.1 1.1 0 0 1 2.2 0v4.1c0 2.4-1.6 4.1-4 4.1H8.2c-1.6 0-2.6-.8-3.3-2.2L3.4 10a1.1 1.1 0 0 1 1.8-1.2L7 10.4"/>',
    file: '<path d="M4 2.5h5l3.5 3.5v7.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1zM9 2.5V6h3.5M5 9h6M5 11.5h4"/>',
    megaphone: '<path d="M2.5 6.5v3a1 1 0 0 0 1 1h2l6 3V3.5l-6 2h-2a1 1 0 0 0-1 1zM13.5 6a2.5 2.5 0 0 1 0 4M5 10.5v2.6a1 1 0 0 0 2 0v-2"/>',
    check: '<rect x="2.5" y="2.5" width="11" height="11" rx="1.6"/><path d="m5.5 8 1.8 1.8 3.3-3.6"/>',
    poll: '<rect x="2.5" y="3" width="11" height="10" rx="1.4"/><path d="M5.2 6.2h5.6M5.2 9.5h3.6"/>',
    target: '<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2.5"/><circle cx="8" cy="8" r=".8" fill="currentColor" stroke="none"/>',
    bell: '<path d="M12 6.5a4 4 0 0 0-8 0c0 4.2-1.6 5.2-1.6 5.2h11.2S12 10.7 12 6.5zM6.8 13.3a1.4 1.4 0 0 0 2.4 0"/>',
    github: '<path d="M8 1.8a6.2 6.2 0 0 0-2 12.1V12c-1.6.3-2-.7-2.2-1.1-.2-.5-1-1.1-1.6-1.2-.6-.1-.7.4-.4.8.5.7.9 1.6 1 2.4.1.6.7 1.1 1.4 1V13c-2.4.4-2.6-1.6-3.3-2-.3-.2-.7-.4-.9-.1-.3.3.1.7.3 1 .4.6.6 1.3.8 2 .3 1.1 1.4 1.6 2.6 1.4v1.2A6.2 6.2 0 0 0 8 1.8z"/>',
    cloud: '<path d="M4.8 12.4a3 3 0 0 1-.3-6 4.2 4.2 0 0 1 8-.9 2.7 2.7 0 0 1 .1 6.9z"/>',
    eye: '<path d="M1.8 8s2.3-3.8 6.2-3.8S14.2 8 14.2 8s-2.3 3.8-6.2 3.8S1.8 8 1.8 8z"/><circle cx="8" cy="8" r="1.6"/>',
    coin: '<circle cx="8" cy="8" r="5.8"/><path d="M8 4.7v6.6M6 6.2h4M6 9.6h4"/>',
    gift: '<rect x="2.5" y="7" width="11" height="6.5" rx="1"/><path d="M2 7h12v2H2zM8 7v6.5M8 7c-2 0-3.2-.8-3.2-1.9A1.4 1.4 0 0 1 6.2 3.7C7.5 3.7 8 5.7 8 7zm0 0c2 0 3.2-.8 3.2-1.9a1.4 1.4 0 0 0-1.4-1.4C8.5 3.7 8 5.7 8 7z"/>',
    packet: '<rect x="2.6" y="2" width="10.8" height="12" rx="1.5"/><path d="M2.6 5.8h10.8M8 5.8c-1.5-1-2.7-.8-2.7.3 0 1 1.3 1.3 2.7 2 1.4-.7 2.7-1 2.7-2 0-1.1-1.2-1.3-2.7-.3z"/>',
    celebrate: '<path d="M8 1.8v2.2M3 4l1.6 1.6M13 4l-1.6 1.6M2 9h2.2M11.8 9H14"/><circle cx="8" cy="9" r="2.2"/><path d="M8 11.2v3M5.5 14.5l2.5-1.3 2.5 1.3"/>',
    users: '<circle cx="5.6" cy="5.4" r="2"/><path d="M2 13v-.5a3.2 3.2 0 0 1 3.2-3.2h.8a3.2 3.2 0 0 1 3.2 3.2V13"/><path d="M11 3.8a1.9 1.9 0 0 1 0 3.6M11.6 9.7a2.8 2.8 0 0 1 2.4 2.8V13"/>',
    shield: '<path d="M8 1.8 13 3.6v4.2c0 3.2-2.1 5.3-5 6.4-2.9-1.1-5-3.2-5-6.4V3.6z"/><path d="m5.8 8 1.5 1.5 2.9-3"/>',
    report: '<path d="M8 2 14.4 13.4H1.6z"/><path d="M8 6.2v3.4M8 11.2v.2"/>',
    ban: '<circle cx="8" cy="8" r="5.8"/><path d="m4 4 8 8"/>',
    checkSmall: '<path d="m3.2 8 3 3 6.6-6.6"/>',
    user: '<circle cx="8" cy="5.2" r="2.5"/><path d="M3 13.2v-.6a3.6 3.6 0 0 1 3.6-3.6h2.8A3.6 3.6 0 0 1 13 12.6v.6"/>'
  };
  function ico(name) {
    return '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
  }
  var INITIAL_COINS = 0; // 金币只来自共创世界作品 1:1 投币核验入账，注册不赠送
  var LOBBY_ID = '00000000-0000-4000-8000-000000000001'; // 统一大群固定 ID，与 supabase/schema.sql 保持一致
  var ASSISTANT_NAME = 'TeamFlow 小助手';
  var APP_VERSION = 'v2.1.19';
  var CCW_WORK_OID = '6b2fdb43d78cdf713ad1ac67';
  var CCW_DONATE_URL = 'https://www.ccw.site/detail/6b2fdb43d78cdf713ad1ac67?inviteCode=Vr6Daox4N60EtmDF';
  var SHOP_ITEMS = [
    { id: 'coffee', cat: 'gift', name: '一杯咖啡', desc: '给熬夜写代码的伙伴提提神', price: 20, bg: '#fdf2e7',
      art: '<circle cx="24" cy="24" r="20" fill="#fce8d5"/><path d="M13 20h21v10a8 8 0 0 1-8 8h-5a8 8 0 0 1-8-8z" fill="#fffdf9" stroke="#a66b45" stroke-width="2"/><path d="M34 23h4a4 4 0 0 1 0 8h-4" fill="none" stroke="#a66b45" stroke-width="2"/><path d="M15 30h17" stroke="#c99167" stroke-width="2" stroke-linecap="round"/><path d="M19 15c0-2 2-2.5 2-4.5M25 15c0-2 2-2.5 2-4.5M31 15c0-2 2-2.5 2-4.5" fill="none" stroke="#d99f6c" stroke-width="1.8" stroke-linecap="round"/>' },
    { id: 'flower', cat: 'gift', name: '一束小花', desc: '送上一点好心情', price: 30, bg: '#fff0f3',
      art: '<circle cx="24" cy="24" r="20" fill="#ffe0e8"/><path d="M24 26v13" stroke="#3f9e6b" stroke-width="2.4" stroke-linecap="round"/><path d="M24 32c-5 0-7-3-7-6 4 0 7 2 7 6zm0 0c5 0 7-3 7-6-4 0-7 2-7 6z" fill="#63bd8b"/><circle cx="17" cy="19" r="5" fill="#f27a9b"/><circle cx="31" cy="19" r="5" fill="#f79cb4"/><circle cx="24" cy="14" r="5.5" fill="#ff6f91"/><circle cx="24" cy="14" r="2.2" fill="#ffd166"/><circle cx="17" cy="19" r="1.8" fill="#ffd166"/><circle cx="31" cy="19" r="1.8" fill="#ffd166"/>' },
    { id: 'star', cat: 'gift', name: '幸运星', desc: '愿这次灵感一次就过', price: 50, bg: '#fff8e3',
      art: '<circle cx="24" cy="24" r="20" fill="#ffedbf"/><path d="m24 8 4.6 9.4 10.4 1.5-7.5 7.3 1.8 10.3L24 31.7l-9.3 4.8 1.8-10.3-7.5-7.3 10.4-1.5z" fill="#ffc845" stroke="#e29c1b" stroke-width="1.6" stroke-linejoin="round"/><path d="m24 15 2.2 4.5" stroke="#fff6d6" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="12" r="2" fill="#ffe08a"/>' },
    { id: 'badge', cat: 'gift', name: '纪念徽章', desc: '送给一起扛过版本的伙伴', price: 80, bg: '#edf3ff',
      art: '<circle cx="24" cy="24" r="20" fill="#dce9ff"/><path d="m17 25-3 14 10-5 10 5-3-14z" fill="#6c9dff"/><circle cx="24" cy="19" r="10" fill="#4a86ff" stroke="#2f6ad9" stroke-width="1.5"/><path d="m24 12 2 4.1 4.5.7-3.3 3.2.8 4.5-4-2.1-4 2.1.8-4.5-3.3-3.2 4.5-.7z" fill="#ffd166"/>' },
    { id: 'rocket', cat: 'gift', name: '小火箭', desc: '祝项目一飞冲天', price: 150, bg: '#ebf6ff',
      art: '<circle cx="24" cy="24" r="20" fill="#d6ecff"/><path d="M31 10c5-1.3 7.6 1.3 6.3 6.3-1.5 5.8-5.8 10-11.4 12l-6.9-6.9c2-5.6 6.2-9.9 12-11.4z" fill="#f8fbff" stroke="#4b8de3" stroke-width="1.8"/><circle cx="29" cy="17" r="3" fill="#63b3ff" stroke="#2f7ad6" stroke-width="1.3"/><path d="m18.9 21.2-5.4 1.3 1.8 3.2 3.8-.7M22 26.5l-1.3 5.4-3.2-1.8.7-3.8" fill="#7fa8e8"/><path d="M17 30c-2 4-1 7 1 9 2-2 3-5 1-9z" fill="#ff8a5b"/>' },
    { id: 'crown', cat: 'gift', name: '皇冠', desc: '今日最佳贡献者', price: 300, bg: '#fff6e1',
      art: '<circle cx="24" cy="24" r="20" fill="#ffebc2"/><path d="M9 33 12 15l8 6 4-10 4 10 8-6 3 18z" fill="#ffc94d" stroke="#dc9a1e" stroke-width="1.7" stroke-linejoin="round"/><rect x="10" y="33" width="28" height="5" rx="2" fill="#e8a72c"/><circle cx="24" cy="26" r="2.6" fill="#ff6b8b"/><circle cx="16" cy="27" r="2" fill="#63b3ff"/><circle cx="32" cy="27" r="2" fill="#63b3ff"/>' },
    { id: 'cover_minimal', cat: 'packet', name: '极简封面', desc: '克制的灰阶线条，默认可用', price: 0, bg: '#f1f3f7',
      art: '<rect x="11" y="8" width="26" height="32" rx="4" fill="#ffffff" stroke="#b9c0cc" stroke-width="1.8"/><path d="M11 18h26" stroke="#d5dae2" stroke-width="1.8"/><circle cx="24" cy="24" r="5" fill="#3370ff"/><path d="M21 24h6M24 21v6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>' },
    { id: 'cover_night', cat: 'packet', name: '星夜封面', desc: '点亮深夜的聊天窗口', price: 50, bg: '#ebefff',
      art: '<rect x="11" y="8" width="26" height="32" rx="4" fill="#2c3a66"/><path d="M11 18h26" stroke="#485a8f" stroke-width="1.8"/><path d="m19 25 1.2 2.6 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4z" fill="#ffd66b"/><circle cx="31" cy="29" r="1.8" fill="#a7c4ff"/><circle cx="29" cy="22" r="1.2" fill="#fff"/>' },
    { id: 'cover_party', cat: 'packet', name: '庆典封面', desc: '适合生日与庆祝时刻', price: 100, bg: '#fff0ea',
      art: '<rect x="11" y="8" width="26" height="32" rx="4" fill="#ff7a6b"/><path d="M11 18h26" stroke="#ffb0a4" stroke-width="1.8"/><circle cx="24" cy="25" r="5.5" fill="#ffd166"/><path d="M24 17v2M15 21l2 1M33 21l-2 1M15 30l2-1M33 30l-2-1" stroke="#fff2c2" stroke-width="1.8" stroke-linecap="round"/><path d="M24 22v6M21 25h6" stroke="#e88332" stroke-width="1.6" stroke-linecap="round"/>' }
  ];
  var CELEBRATIONS = [
    { id: 'fireworks', name: '烟花', desc: '在全群点亮夜空', cost: 60, target: 3, bg: '#eef0ff',
      art: '<circle cx="24" cy="24" r="20" fill="#dfe4ff"/><g stroke-linecap="round" stroke-width="2.4"><path d="M24 7v8M24 33v8M7 24h8M33 24h8M12 12l5.5 5.5M30.5 30.5 36 36M36 12l-5.5 5.5M17.5 30.5 12 36" stroke="#5b7cfa"/></g><circle cx="24" cy="24" r="4" fill="#ffc845"/><circle cx="14" cy="9" r="2" fill="#ff7a9b"/><circle cx="36" cy="16" r="2" fill="#ff9d5c"/>' },
    { id: 'birthday', name: '生日', desc: '为伙伴庆祝生日', cost: 80, target: 3, bg: '#fff0f4',
      art: '<circle cx="24" cy="24" r="20" fill="#ffe0ea"/><rect x="11" y="24" width="26" height="14" rx="3" fill="#fff6f8" stroke="#f07a9c" stroke-width="1.6"/><path d="M11 30c3 2 6 2 9 0 3 2 6 2 9 0 3 2 6 2 8 0" fill="none" stroke="#ff8dae" stroke-width="2"/><rect x="22" y="13" width="4" height="10" rx="1.5" fill="#72b5ff"/><path d="M24 13c-2-3 2-4 0-7" fill="none" stroke="#ff9d3d" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="5" r="1.8" fill="#ffd166"/>' },
    { id: 'confetti', name: '撒花', desc: '轻量庆祝，一起撒花', cost: 40, target: 2, bg: '#e8f9f2',
      art: '<circle cx="24" cy="24" r="20" fill="#d4f3e5"/><rect x="12" y="12" width="5" height="5" rx="1.4" transform="rotate(20 14 14)" fill="#ff7a9b"/><rect x="29" y="10" width="5" height="5" rx="1.4" transform="rotate(-18 31 12)" fill="#ffc845"/><rect x="9" y="27" width="5" height="5" rx="1.4" transform="rotate(-30 11 29)" fill="#5b8cff"/><rect x="33" y="28" width="5" height="5" rx="1.4" transform="rotate(25 35 30)" fill="#3fc49a"/><circle cx="24" cy="20" r="3" fill="#ff8a5b"/><path d="m24 26-2 10M24 26l4 10" stroke="#7c8798" stroke-width="1.8" stroke-linecap="round"/>' },
    { id: 'cannon', name: '礼炮', desc: '重要节点的全群礼炮', cost: 100, target: 4, bg: '#f2edff',
      art: '<circle cx="24" cy="24" r="20" fill="#e5dbff"/><path d="M10 35 29 21l4 5-17 13z" fill="#7b61ff" stroke="#5d44d6" stroke-width="1.5"/><path d="m29 14 2 4M36 13l-1 4M39 20l-4 1M24 10l1 4" stroke="#ffb84d" stroke-width="2.2" stroke-linecap="round"/><circle cx="34" cy="25" r="2.2" fill="#ff7a9b"/><circle cx="24" cy="20" r="1.8" fill="#3fc49a"/>' }
  ];
  var CHAT_BACKGROUNDS = [
    { id: 'bg_mist', cat: 'background', name: '浅雾白', desc: '默认清爽底纹，让消息更清晰', price: 0, bg: '#f2f4f8',
      art: '<rect width="48" height="48" rx="10" fill="#eef1f7"/><circle cx="14" cy="14" r="9" fill="#ffffff" opacity=".8"/><circle cx="36" cy="34" r="12" fill="#dfe6f2"/><path d="M6 38c8-7 16-7 24 0s12 6 14 4" fill="none" stroke="#c4cee0" stroke-width="2"/>' },
    { id: 'bg_dawn', cat: 'background', name: '晨光橘', desc: '柔和暖阳渐变，聊天更温暖', price: 60, bg: '#fff1e6',
      art: '<defs><linearGradient id="bga1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff6e8"/><stop offset="1" stop-color="#ffd7bd"/></linearGradient></defs><rect width="48" height="48" rx="10" fill="url(#bga1)"/><circle cx="32" cy="16" r="8" fill="#ffb26b"/><path d="M4 36c9-6 17-6 26 0s12 4 18 1v11H4z" fill="#ffc6a3" opacity=".7"/>' },
    { id: 'bg_sakura', cat: 'background', name: '樱花粉', desc: '轻盈花瓣底纹，适合轻松闲聊', price: 80, bg: '#fff0f5',
      art: '<rect width="48" height="48" rx="10" fill="#ffe8f0"/><circle cx="14" cy="18" r="5" fill="#ff9ebb"/><circle cx="28" cy="12" r="4" fill="#ffc2d4"/><circle cx="34" cy="30" r="6" fill="#ff8fae"/><circle cx="18" cy="34" r="3.5" fill="#ffb6cb"/><path d="M8 42c10-5 22-4 34 0" fill="none" stroke="#f4a6bf" stroke-width="2" stroke-linecap="round"/>' },
    { id: 'bg_mint', cat: 'background', name: '薄荷绿', desc: '清透薄荷色，久看也舒服', price: 70, bg: '#e8f8f2',
      art: '<rect width="48" height="48" rx="10" fill="#ddf5eb"/><path d="M8 40c4-16 16-24 32-26-2 16-12 26-28 28" fill="#a5e5cc"/><path d="M10 40c8-10 18-17 30-24" fill="none" stroke="#58c39c" stroke-width="1.8" stroke-linecap="round"/><circle cx="36" cy="12" r="3" fill="#fff" opacity=".8"/>' },
    { id: 'bg_night', cat: 'background', name: '静夜蓝', desc: '深蓝夜色，专注深夜对话', price: 120, bg: '#253457',
      art: '<rect width="48" height="48" rx="10" fill="#26365a"/><circle cx="34" cy="14" r="7" fill="#e8eeff"/><circle cx="37" cy="12" r="6" fill="#26365a"/><circle cx="10" cy="12" r="1.5" fill="#ffd66b"/><circle cx="19" cy="20" r="1.2" fill="#fff"/><circle cx="14" cy="33" r="1.4" fill="#a7c4ff"/><circle cx="30" cy="36" r="1.2" fill="#fff"/>' },
    { id: 'bg_starry', cat: 'background', name: '星河紫', desc: '紫调星河，庆祝时刻更出彩', price: 150, bg: '#efeaff',
      art: '<defs><linearGradient id="bga2" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3b2c6b"/><stop offset="1" stop-color="#7a5bd0"/></linearGradient></defs><rect width="48" height="48" rx="10" fill="url(#bga2)"/><path d="m18 14 2 4.5 4.8.7-3.5 3.4.8 4.8-4.1-2.2-4.1 2.2.8-4.8-3.5-3.4 4.8-.7z" fill="#ffd76b"/><circle cx="35" cy="12" r="1.6" fill="#fff"/><circle cx="10" cy="34" r="1.5" fill="#b7a8ff"/><circle cx="36" cy="34" r="1.8" fill="#fff"/>' }
  ];
  var PERM_DEFS = [
    { key: 'announcement.publish', label: '发布全站公告', desc: '发布、编辑、置顶与删除全站公告' },
    { key: 'user.coins', label: '调整金币', desc: '增减或设定成员金币数额' },
    { key: 'user.ban', label: '封禁与解封', desc: '封禁、解封账号与查看封禁记录' },
    { key: 'user.manage', label: '成员资料管理', desc: '查看完整成员资料与编号' },
    { key: 'group.manage', label: '群聊管理', desc: '管理群聊、慢速模式与解散' },
    { key: 'report.handle', label: '举报与反馈受理', desc: '处理举报、意见反馈与申诉' },
    { key: 'shop.price', label: '商城定价', desc: '实时调整商城商品价格' },
    { key: 'assistant.reply', label: '小助手代发', desc: '以 TeamFlow 小助手身份回复' },
    { key: 'ccw.approve', label: '投币核验', desc: '核准共创世界投币 1:1 入账' },
    { key: 'team.approve', label: '团队审批', desc: '发放申请编号与审批官方认证团队' },
    { key: 'official.title', label: '官方头衔', desc: '按成员 ID 授予或撤销「官方」头衔' },
    { key: 'audit.view', label: '查看全部日志', desc: '查看所有管理员的操作审计日志' }
  ];
  var SETTINGS_KEY = 'teamflow_settings_v1';
  var defaultSettings = {
    ctrlEnter: false, sound: false, readReceipt: true, fontSize: 'normal',
    desktopNotify: true, shakeEnabled: true, shakeStrength: 'normal',
    muteStart: '22:00', muteEnd: '08:00', theme: 'light', statusVisible: true,
    emailFindable: true
  };
  var settings = Object.assign({}, defaultSettings, readJson(SETTINGS_KEY, {}));
  if (!readJson('tf_enter_newline_v25', false)) {
    settings.ctrlEnter = true;
    writeJson('tf_enter_newline_v25', true);
    saveSettings();
  }
  function saveSettings() { writeJson(SETTINGS_KEY, settings); applySettings(); }
  function applySettings() {
    document.documentElement.setAttribute('data-theme', settings.theme || 'light');
    document.documentElement.setAttribute('data-font', settings.fontSize || 'normal');
    var tip = $('composerTip');
    if (tip) tip.textContent = settings.ctrlEnter ? 'Ctrl + Enter 发送 · Enter 换行' : 'Enter 发送 · Shift + Enter 换行';
  }
  var config = DEFAULT_CLOUD_CONFIG;
  var session = readJson(SESSION_KEY, null);
  var isCloud = !!(config && config.url && config.key);
  var ANN_PREF_KEY = 'tf_announcement_pref';
  function loadAnnouncementPref() {
    try {
      var p = JSON.parse(localStorage.getItem(ANN_PREF_KEY) || '{}');
      return { collapsed: (p && p.collapsed) || {}, closed: (p && p.closed) || {} };
    } catch (e) { return { collapsed: {}, closed: {} }; }
  }
  function saveAnnouncementPref() {
    try { localStorage.setItem(ANN_PREF_KEY, JSON.stringify(state.annPref)); } catch (e) {}
  }
  var state = {
    currentUser: null,
    activeConv: null,
    activeDept: '__friends',
    activeProject: 'all',
    convFilter: 'all',
    noticeFilter: 'all',
    conversations: [],
    messages: {},
    members: [],
    departments: ['全部联系人'],
    projects: [],
    todos: [],
    notifications: [],
    favorites: [],
    groupNicknames: {},
    status: 'online',
    quote: null,
    reactionTarget: null,
    lastSendAt: 0,
    pollTimer: null,
    newChatKind: 'direct',
    todoFromGroup: false,
    multiSelect: false,
    selectedMsgIds: [],
    forwardSource: [],
    nicknameTarget: null,
    realtimeSocket: null,
    realtimeRetryTimer: null,
    refreshTimer: null,
    typingTimer: null,
    lastTypingSentAt: 0,
    wallet: { coins: 0, ledger: [] },
    shopBag: {},
    shopTab: 'gift',
    adminTab: 'overview',
    adminTarget: null,
    adminReportId: null,
    adminReportFilter: 'open',
    bans: [],
    reports: [],
    auditLogs: [],
    giftChoice: 'coffee',
    celebrateMode: 'solo',
    celebrateChoice: 'fireworks',
    celebrateTimer: null,
    fireworksFrame: null,
    fireworksStopTimer: null,
    scrollPinned: true,
    feedbackType: '版本建议',
    seenCelebrations: {},
    globalAnnouncements: [],
    announcementAcks: [],
    announcementComments: {},
    shopPrices: {},
    activeChatBg: '',
    groupCheckins: {},
    detailMode: 'overview',
    groupSettingsTab: 'info',
    groupSettingsConvId: null,
    reportTarget: null,
    coinMode: 'delta',
    ccwBindings: {},
    ccwVerifications: [],
    ccwApproveTarget: null,
    myPermissions: [],
    mySubAdmin: null,
    subAdminGrants: [],
    teams: [],
    teamCodes: [],
    teamMembers: [],
    moments: [],
    momentLikes: {},
    momentComments: {},
    momentDraftImages: [],
    momentFilter: 'all',
    ccwWorks: [],
    ccwWorkLikes: {},
    ccwWorkStars: {},
    ccwWorkComments: {},
    ccwCommentLikes: {},
    ccwCommentReplyTo: '',
    ccwMenuWorkId: '',
    ccwForwardWorkId: '',
    cardTemplates: [],
    deskSubTab: 'convs',
    ccwSort: 'hot',
    ccwPublishMeta: null,
    ccwCropPos: 'center',
    ccwDetailId: null,
    feedbacks: [],
    lastErrorText: '',
    profileCardTarget: null,
    teamApplyColor: '#3370ff',
    teamDirectColor: '#3370ff',
    teamDirectAvatar: '',
    teamDirectBanner: '',
    teamApplyAvatar: '',
    teamApplyBanner: '',
    teamImageCache: {},
    teamImagePending: {},
    teamApproveTarget: null,
    settingsTab: 'profile',
    pendingAvatarUrl: '',
    announcementPopupDate: '',
    friendships: [],
    blocks: [],
    contactSection: 'friends',
    assistantQuickOpen: false,
    assistantConvs: [],
    assistantMessages: {},
    assistantOfficial: false,
    deskConvId: '',
    convReadAt: {},
    manualUnread: {},
    contactGroups: {},
    contactGroupTarget: '',
    quickReplies: [],
    autoReplies: [],
    deskConfigOpen: false,
    deskAttachments: [],
    deskDrafts: {},
    deskSearchDraft: '',
    deskScrollTop: null,
    deskEmojiOpen: false,
    deskEditQuickId: '',
    deskEditAutoId: '',
    deskEditCardId: '',
    cardSendTemplateId: '',
    groupFiles: [],
    groupFilePlans: {},
    groupFilesConvId: '',
    groupFilePlanConvId: '',
    groupFilePlanCode: 'week',
    annPref: loadAnnouncementPref(),
    groupEssences: {},
    feedbackBugLevel: '',
    feedbackAttachments: [],
    reportSection: 'reports',
    appealId: '',
    adminFeedbackFilter: 'all',
    atAllConvs: {}
  };
  // 通知页只保留重要事项：安全/处罚、举报与申诉受理、@提醒、强提醒、公告、权限与团队审批；
  // 领取红包、购买成功、待办完成等日常小事不进入「通知与提醒」，避免刷屏。
  var IMPORTANT_NOTICE_TYPES = {
    mention: 1, announcement: 1, role: 1, task: 1, team: 1,
    report: 1, feedback: 1, warning: 1, urge: 1
  };
  var NOISY_NOTICE_TYPES = ['poke', 'special', 'celebrate', 'vote', 'shake', 'assistant', 'packet', 'gift', 'chat', 'friend'];
  var NOISY_NOTICE_TITLES = ['已收下礼物', '购买成功', '待办已完成', '领取到红包'];
  function isNoticeImportant(n) {
    if (!n || !IMPORTANT_NOTICE_TYPES[n.type]) return false;
    var title = String(n.title || '');
    return !NOISY_NOTICE_TITLES.some(function (t) { return title.indexOf(t) >= 0; });
  }
  function isAtAllMessage(m) {
    return !!m && (/@全体成员|@所有人/.test(m.text || '') || !!(m.meta && m.meta.atAll));
  }
  var URGE_DAILY_LIMIT = 20;
  function isUrgeMessage(m) {
    return !!m && (!!(m.meta && (m.meta.urgent === true || m.meta.atAll === true)) || /@全体成员|@所有人/.test(m.text || ''));
  }
  function localDateKeyOf(v) {
    var d = new Date(v);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function urgeUsedToday(convId) {
    var myId = state.currentUser && state.currentUser.id;
    var day = todayDateKey();
    return (state.messages[convId] || []).filter(function (m) {
      if (m.sender !== myId || !isUrgeMessage(m)) return false;
      var created = m.createdAt || m.created_at;
      return !created || localDateKeyOf(created) === day;
    }).length;
  }
  function checkUrgeQuota(convId) {
    var used = urgeUsedToday(convId);
    if (used >= URGE_DAILY_LIMIT) {
      showAlert('强提醒已达上限', '同一聊群每人每天最多使用 ' + URGE_DAILY_LIMIT + ' 次强提醒（含 @全体成员、强提醒消息与强提醒群公告），以免刷屏。请明天再试。', { tone: 'warn' });
      return false;
    }
    return true;
  }
  // 客服席位只在具体的小助手会话上下文里成立，不能按管理员角色全局封禁个人账号
  function isAssistantSeatId(id, convOverride) {
    if (!id) return false;
    var conv = convOverride === undefined ? currentConv() : convOverride;
    return !!(conv && conv.isAssistant && isAssistantIdentityMember(conv, { id: id }));
  }
  function canPokeTarget(id, convOverride) {
    var cur = convOverride === undefined ? currentConv() : convOverride;
    return !!id && id !== (state.currentUser && state.currentUser.id) && !isAssistantSeatId(id, cur) && !(cur && cur.isAssistant);
  }
  var deferredInstallPrompt = null;

  function readJson(key, fallback) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return fallback; }
  }
  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function readJsonText(raw, fallback) {
    if (typeof raw === 'string' && raw) {
      try { var parsed = JSON.parse(raw); return Array.isArray(parsed) ? parsed : fallback; }
      catch (e) { return fallback; }
    }
    return Array.isArray(raw) ? raw : fallback;
  }
  function escapeHtml(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  /* ---------------- 公告富文本（纯文本 / Markdown / HTML + 安全过滤） ---------------- */
  var ANN_PREFIX = { md: '[[tf:md]]\n', html: '[[tf:html]]\n' };
  function encodeAnnouncementContent(text, fmt) {
    var body = String(text || '').trim();
    return (ANN_PREFIX[fmt] || '') + body;
  }
  function announcementFormatOf(raw) {
    var s = String(raw || '');
    if (s.indexOf(ANN_PREFIX.md) === 0) return 'md';
    if (s.indexOf(ANN_PREFIX.html) === 0) return 'html';
    return 'plain';
  }
  function announcementBodyOf(raw) {
    var s = String(raw || '');
    if (s.indexOf(ANN_PREFIX.md) === 0) return s.slice(ANN_PREFIX.md.length);
    if (s.indexOf(ANN_PREFIX.html) === 0) return s.slice(ANN_PREFIX.html.length);
    return s;
  }
  function announcementPlainOf(raw) {
    var fmt = announcementFormatOf(raw);
    var body = announcementBodyOf(raw);
    if (fmt === 'html') return body.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    return body.replace(/\[\[tf:[a-z]+\]\]\s*/g, '').replace(/^#{1,6}\s+/gm, '').replace(/[*_`~>]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
  }
  function sanitizeAnnouncementHtml(html) {
    var allowed = {
      p:1, br:1, div:1, span:1, strong:1, b:1, em:1, i:1, u:1, s:1, del:1, mark:1, small:1, sub:1, sup:1,
      h1:1, h2:1, h3:1, h4:1, h5:1, h6:1, ul:1, ol:1, li:1, blockquote:1, pre:1, code:1, a:1, hr:1, img:1,
      table:1, thead:1, tbody:1, tr:1, th:1, td:1
    };
    var voids = { br:1, hr:1, img:1 };
    var blocked = { script:1, style:1, iframe:1, object:1, embed:1, form:1, svg:1, math:1, link:1, meta:1 };
    try {
      var doc = new DOMParser().parseFromString('<div id="tf-ann-root">' + String(html || '') + '</div>', 'text/html');
      var root = doc.getElementById('tf-ann-root');
      if (!root) return escapeHtml(html);
      function clean(node) {
        if (node.nodeType === 3) return escapeHtml(node.nodeValue || '');
        if (node.nodeType !== 1) return '';
        var tag = (node.tagName || '').toLowerCase();
        if (blocked[tag]) return '';
        if (!allowed[tag]) return Array.prototype.map.call(node.childNodes, clean).join('');
        var attrs = '';
        Array.prototype.forEach.call(node.attributes || [], function (a) {
          var n = (a.name || '').toLowerCase(), v = String(a.value || '').trim();
          if (n === 'href' && /^(https?:\/\/|mailto:|#|\.\/)/i.test(v)) {
            attrs += ' href="' + escapeHtml(v) + '" target="_blank" rel="noopener noreferrer"';
          } else if (n === 'src' && /^(https?:\/\/|\.\/)/i.test(v)) {
            attrs += ' src="' + escapeHtml(v) + '" alt="" loading="lazy"';
          } else if (n === 'alt' || n === 'title') {
            attrs += ' ' + n + '="' + escapeHtml(v) + '"';
          } else if (n === 'style') {
            var safe = String(v).split(';').filter(function (d) {
              return /^\s*(color|background-color|font-weight|text-align|font-size)\s*:\s*[^;]+$/i.test(d) && !/url\(|expression|behavior|javascript:/i.test(d);
            }).join('; ');
            if (safe) attrs += ' style="' + escapeHtml(safe) + '"';
          }
        });
        if (voids[tag]) return '<' + tag + attrs + '>';
        return '<' + tag + attrs + '>' + Array.prototype.map.call(node.childNodes, clean).join('') + '</' + tag + '>';
      }
      return Array.prototype.map.call(root.childNodes, clean).join('');
    } catch (e) { return escapeHtml(String(html || '')); }
  }
  function markdownToAnnouncementHtml(md) {
    var lines = String(md || '').replace(/\r\n?/g, '\n').split('\n');
    var html = [], i = 0, listType = '';
    function inline(s) {
      var out = escapeHtml(s);
      out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
      out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      out = out.replace(/__([^_]+)__/g, '<strong>$1</strong>');
      out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
      out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');
      out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
      return out;
    }
    function closeList() { if (listType) { html.push('</' + listType + '>'); listType = ''; } }
    while (i < lines.length) {
      var line = lines[i];
      if (/^```/.test(line.trim())) {
        closeList();
        var code = []; i++;
        while (i < lines.length && !/^```/.test(lines[i].trim())) { code.push(escapeHtml(lines[i])); i++; }
        i++; html.push('<pre><code>' + code.join('\n') + '</code></pre>'); continue;
      }
      var h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) { closeList(); html.push('<h' + h[1].length + '>' + inline(h[2]) + '</h' + h[1].length + '>'); i++; continue; }
      if (/^\s*([-*_])\s*\1\s*\1[\s-]*$/.test(line)) { closeList(); html.push('<hr>'); i++; continue; }
      var q = line.match(/^>\s?(.*)$/);
      if (q) { closeList(); html.push('<blockquote>' + inline(q[1]) + '</blockquote>'); i++; continue; }
      var ul = line.match(/^\s*[-*+]\s+(.*)$/);
      var ol = line.match(/^\s*\d+\.\s+(.*)$/);
      if (ul || ol) {
        var want = ul ? 'ul' : 'ol';
        if (listType !== want) { closeList(); html.push('<' + want + '>'); listType = want; }
        html.push('<li>' + inline((ul || ol)[1]) + '</li>'); i++; continue;
      }
      closeList();
      if (!line.trim()) { i++; continue; }
      var para = [inline(line)]; i++;
      while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|>\s?|\s*[-*+]\s|\s*\d+\.\s|```)/.test(lines[i])) {
        para.push(inline(lines[i])); i++;
      }
      html.push('<p>' + para.join('<br>') + '</p>');
    }
    closeList();
    return html.join('');
  }
  function renderAnnouncementRich(raw, extraCls, inline) {
    var fmt = announcementFormatOf(raw);
    var body = announcementBodyOf(raw);
    var html;
    if (fmt === 'html') html = sanitizeAnnouncementHtml(body);
    else if (fmt === 'md') html = sanitizeAnnouncementHtml(markdownToAnnouncementHtml(body));
    else html = escapeHtml(body).replace(/\n/g, '<br>');
    var tag = inline ? 'span' : 'div';
    return '<' + tag + ' class="rich-content' + (extraCls ? ' ' + extraCls : '') + '">' + (html || '<span class="muted">（空）</span>') + '</' + tag + '>';
  }
  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    var h = '0123456789abcdef', p = '';
    for (var i = 0; i < 32; i++) p += h[Math.floor(Math.random() * 16)];
    return p.slice(0, 8) + '-' + p.slice(8, 12) + '-4' + p.slice(13, 16) + '-a' + p.slice(17, 20) + '-' + p.slice(20, 32);
  }
  function nowLabel() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function todayLabel() {
    var d = new Date();
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }
  function formatBytes(n) {
    return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  }
  function mentionTargetsMe(name) {
    var n = String(name || '').trim().toLowerCase();
    if (!n) return false;
    if (n === '全体成员' || n === '所有人' || n === 'all' || n === 'everyone') return true;
    var me = state.currentUser;
    if (!me) return false;
    return n === String(me.name || '').toLowerCase() || n === String(me.code || '').toLowerCase();
  }
  function renderTextWithMentions(text) {
    return escapeHtml(text).replace(/(@[\u4e00-\u9fa5A-Za-z0-9_]{1,12})/g, function (token) {
      var cls = mentionTargetsMe(token.slice(1)) ? 'mention mention-me' : 'mention';
      return '<span class="' + cls + '">' + token + '</span>';
    });
  }
  function termActive(endIso) { return !endIso || new Date(endIso).getTime() > Date.now(); }
  function isAdmin() { return !!(state.currentUser && state.currentUser.role === 'admin' && termActive(state.currentUser.adminTermEnd)); }
  function isManager() { return isAdmin() || !!(state.mySubAdmin && !state.mySubAdmin.revoked_at && termActive(state.mySubAdmin.expires_at)); }
  function can(perm) { return isAdmin() || (isManager() && (state.myPermissions || []).indexOf(perm) >= 0); }
  function formatDateShort(v) {
    if (!v) return '长期';
    var d = new Date(v);
    if (isNaN(d.getTime())) return String(v).slice(0, 10);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function daysLeft(v) {
    if (!v) return null;
    var diff = Math.ceil((new Date(v).getTime() - Date.now()) / 86400000);
    return isNaN(diff) ? null : diff;
  }
  function updateCoinDisplays() {
    var val = state.wallet.coins || 0;
    ['coinBalanceValue', 'shopCoinValue', 'rpBalance', 'giftBalance'].forEach(function (id) {
      var el = $(id); if (el) el.textContent = String(val);
    });
  }
  function adjustCoins(targetId, delta, reason) {
    delta = Math.round(Number(delta) || 0);
    if (!delta) return false;
    var target = state.members.find(function (m) { return m.id === targetId; }) || state.currentUser;
    if (!target) return false;
    var next = Math.max(0, (target.coins || 0) + delta);
    var actual = next - (target.coins || 0);
    if (!actual) return false;
    target.coins = next;
    var isSelf = state.currentUser && targetId === state.currentUser.id;
    if (isSelf) {
      state.wallet.coins = next;
      state.wallet.ledger.unshift({ id: uid(), delta: actual, reason: reason || '金币变动', time: nowLabel() });
      state.wallet.ledger = state.wallet.ledger.slice(0, 100);
      updateCoinDisplays();
    }
    cloudApplyCoins(target.id, actual, reason || '金币变动').catch(function () {
      $('syncStatus').textContent = '金币同步失败，请检查云端 RPC 是否已安装';
    });
    if (!$('pageShop').classList.contains('hidden')) renderShop();
    if (!$('pageAdmin').classList.contains('hidden')) renderAdmin();
    return true;
  }
  function adminLog(action, detail) {
    state.auditLogs.unshift({ id: uid(), action: action, detail: detail || '', time: nowLabel(),
      admin: state.currentUser ? state.currentUser.name : '', adminId: state.currentUser && state.currentUser.id,
      actorRole: isAdmin() ? 'owner' : 'sub_admin', actorCode: (state.currentUser && state.currentUser.code) || '' });
    state.auditLogs = state.auditLogs.slice(0, 100);
    if (isCloud && isManager()) {
      api('/rest/v1/rpc/admin_write_log', {
        method: 'POST', headers: cloudHeaders(),
        body: JSON.stringify({ p_action: action, p_detail: detail || '' })
      }).catch(function () {});
    }
  }
  function allShopCatalog() { return SHOP_ITEMS.concat(CELEBRATIONS, CHAT_BACKGROUNDS); }
  function applyShopPrices() {
    allShopCatalog().forEach(function (item) {
      var p = state.shopPrices[item.id];
      if (typeof p === 'number' && isFinite(p) && p >= 0) {
        if (item.price !== undefined) item.price = Math.round(p);
        else item.cost = Math.round(p);
      }
    });
  }
  function applyChatBackground() {
    var panel = $('chatPanel');
    if (panel) panel.setAttribute('data-chat-bg', state.activeChatBg || '');
  }
  function itemById(id) { return allShopCatalog().find(function (x) { return x.id === id; }) || SHOP_ITEMS[0]; }
  function celebrationById(id) { return CELEBRATIONS.find(function (x) { return x.id === id; }) || CELEBRATIONS[0]; }
  function drawSvg(paths, size) {
    return '<svg viewBox="0 0 16 16" width="' + (size || 20) + '" height="' + (size || 20) + '" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
  }
  function drawShopArt(item, size) {
    var s = size || 40;
    return '<svg viewBox="0 0 48 48" width="' + s + '" height="' + s + '" xmlns="http://www.w3.org/2000/svg">' + (item.art || '') + '</svg>';
  }
  function artStyle(item) { return ' style="--art-bg:' + (item.bg || '#f4f6f9') + '"'; }
  var announcementFilter = 'all';
  var STATUS_LABELS = { online: '在线', busy: '忙碌', away: '离开', invisible: '隐身' };
  function statusOf(m) {
    var st = (m && m.status) || 'online';
    if (settings && !settings.statusVisible && !(state.currentUser && m && m.id === state.currentUser.id)) return 'invisible';
    return st;
  }
  function updateStatusIndicator() {
    var dot = $('titlebarStatus');
    var st = state.currentUser ? (state.currentUser.status || state.status || 'online') : 'online';
    dot.className = 'status-dot ' + st;
    dot.title = STATUS_LABELS[st] || '在线';
    var avatar = $('railAvatar');
    if (avatar) avatar.title = (state.currentUser ? state.currentUser.name : '') + ' · ' + (STATUS_LABELS[st] || '在线');
  }
  function avatarWithStatus(m, round) {
    return '<span class="avatar-wrap">' + avatarHtml(m, round) + '<span class="status-dot ' + escapeHtml(statusOf(m)) + '" title="' + escapeHtml(STATUS_LABELS[statusOf(m)] || '在线') + '"></span></span>';
  }
  function isAssistantMessageFromBot(conv, m) {
    if (!conv || !conv.isAssistant || !m) return false;
    // 以「TeamFlow 小助手」客服身份代发的消息统一标记 meta.assistant；旧消息按客服席位识别
    if (m.meta && m.meta.assistant) return true;
    return isAssistantIdentityMember(conv, { id: m.sender });
  }
  function displayNameInConv(conv, m) {
    if (conv && conv.isAssistant) {
      return isAssistantIdentityMember(conv, m) ? ASSISTANT_NAME : (m.name || '成员');
    }
    if (!conv || conv.type !== 'group') return m.name;
    var map = state.groupNicknames[conv.id] || {};
    return map[m.id] || m.name;
  }
  // 群内勋章：群主 / 群管理员 / 主管理员发放的「官方」头衔 / 群内赋予头衔，最多叠加 3 枚
  function memberMedals(conv, m) {
    if (!m || !m.id) return [];
    if (isAssistantIdentityMember(conv, m)) {
      return state.assistantOfficial ? [{ label: '官方', kind: 'official' }] : [];
    }
    var list = [];
    if (conv && conv.type === 'group') {
      if (m.id === conv.ownerId) list.push({ label: '群主', kind: 'owner' });
      else if (conv.memberRoles && conv.memberRoles[m.id] === 'admin') list.push({ label: '管理员', kind: 'manager' });
    }
    if (m.title) list.push({ label: m.title, kind: 'official' });
    if (conv && conv.type === 'group' && conv.memberTitles && conv.memberTitles[m.id]) {
      list.push({ label: conv.memberTitles[m.id], kind: 'granted' });
    }
    return list.slice(0, 3);
  }
  function medalsHtml(conv, m, extraCls) {
    return memberMedals(conv, m).map(function (b) {
      return '<span class="medal-badge ' + b.kind + (extraCls ? ' ' + extraCls : '') + '" title="' + escapeHtml(b.label) + '">' +
        escapeHtml(b.label) + '</span>';
    }).join('');
  }
  // 徽章超出该行可展示宽度时默认隐藏，避免挤占昵称与换行
  function trimMemberBadges(root) {
    var scope = root || $('detailBody');
    if (!scope) return;
    Array.prototype.forEach.call(scope.querySelectorAll('.qq-member, .detail-member'), function (row) {
      var badges = Array.prototype.slice.call(row.querySelectorAll('.medal-badge'));
      if (!badges.length) return;
      badges.forEach(function (b) { b.classList.remove('badge-hidden'); });
      var av = row.querySelector('.avatar-wrap, .avatar');
      var avW = av ? av.getBoundingClientRect().width : 30;
      var textEl = row.querySelector('.qq-member-text, .detail-member-name > span');
      var nameW = textEl ? Math.max(42, Math.min(textEl.scrollWidth, 84)) : 56;
      var budget = Math.max(0, row.clientWidth - avW - nameW - 30);
      var used = 0;
      badges.forEach(function (b) {
        var w = b.getBoundingClientRect().width;
        if (!w || used + w > budget) b.classList.add('badge-hidden');
        else used += w;
      });
    });
  }
  window.addEventListener('tf-layout-change', function () { trimMemberBadges($('detailBody')); });
  window.addEventListener('resize', function () { trimMemberBadges($('detailBody')); });
  function toggleFavorite(memberId) {
    var idx = state.favorites.indexOf(memberId);
    var added = idx < 0;
    if (added) state.favorites.push(memberId); else state.favorites.splice(idx, 1);
     renderMembers(state.activeDept); renderConversations();
  }
  function isFavorite(memberId) { return state.favorites.indexOf(memberId) >= 0; }
  function convIsFavorite(conv) {
    if (!conv) return false;
    return conv.memberIds.some(function (id) { return isFavorite(id); });
  }
  /* 显式好友与屏蔽关系：同群不等于好友，对话不等于好友 */
  function friendRecord(id) {
    var me = state.currentUser && state.currentUser.id;
    return state.friendships.find(function (f) {
      return f.status === 'accepted' && ((f.requesterId === me && f.addresseeId === id) || (f.addresseeId === me && f.requesterId === id));
    }) || null;
  }
  function isFriend(id) { return !!friendRecord(id); }
  function friendIds() {
    var me = state.currentUser && state.currentUser.id;
    return state.friendships.filter(function (f) { return f.status === 'accepted'; }).map(function (f) {
      return f.requesterId === me ? f.addresseeId : (f.addresseeId === me ? f.requesterId : '');
    }).filter(function (x) { return !!x; });
  }
  function isBlockedByMe(id) {
    var me = state.currentUser && state.currentUser.id;
    return state.blocks.some(function (b) { return b.blockerId === me && b.blockedId === id; });
  }
  function isBlockingMe(id) {
    var me = state.currentUser && state.currentUser.id;
    return state.blocks.some(function (b) { return b.blockerId === id && b.blockedId === me; });
  }
  function pendingFriendTo(id) {
    var me = state.currentUser && state.currentUser.id;
    return state.friendships.find(function (f) { return f.status === 'pending' && f.requesterId === me && f.addresseeId === id; }) || null;
  }
  function pendingFriendFrom(id) {
    var me = state.currentUser && state.currentUser.id;
    return state.friendships.find(function (f) { return f.status === 'pending' && f.requesterId === id && f.addresseeId === me; }) || null;
  }
  function memberByKey(key) {
    var k = String(key || '').trim().toLowerCase();
    if (!k) return null;
    return state.members.find(function (m) {
      return (m.code || '').toLowerCase() === k || ((canSeeMemberEmail(m) || isManager()) && (m.email || '').toLowerCase() === k);
    }) || null;
  }
  /* 邮箱可见性：两个成员级开关，小助手会话内始终可见 */
  function canSeeMemberEmail(member, context) {
    if (!member) return false;
    var me = state.currentUser;
    if (me && member.id === me.id) return true;
    if (context === 'assistant') return true;
    if (member.showEmailToAdmin === false) return false;
    if (isManager()) return true;
    return member.showEmailToOthers !== false;
  }
  function visibleEmail(member, context) {
    return canSeeMemberEmail(member, context) ? (member.email || '') : '';
  }
  function emailText(member, context, fallback) {
    return visibleEmail(member, context) || (fallback === undefined ? '—' : fallback);
  }
  /* 轮询刷新时通用保留所有正在输入的文本框、下拉选择与光标，避免 12s 刷新清空草稿 */
  function isDraftField(el) {
    if (!el || !el.tagName) return false;
    var t = el.tagName.toLowerCase();
    if (t === 'textarea') return true;
    if (t === 'input') return ['text', 'number', 'search', 'email', 'url', 'tel', 'password'].indexOf((el.type || 'text').toLowerCase()) >= 0;
    return t === 'select';
  }
  function draftFieldKey(el) {
    if (el.id) return 'id:' + el.id;
    var attrs = [];
    Array.prototype.forEach.call(el.attributes, function (a) {
      if (a.name.indexOf('data-') === 0) attrs.push(a.name + '=' + a.value);
    });
    var scopeEl = el.closest ? (el.closest('[id]') || document.body) : document.body;
    return 'scope:' + (scopeEl.id || 'body') + ':' + el.tagName + '[' + attrs.sort().join('|') + ']';
  }
  function captureUiDraftSnapshot() {
    var snap = { values: {}, focusKey: '', selStart: null, selEnd: null };
    var ae = document.activeElement;
    if (ae && isDraftField(ae)) {
      snap.focusKey = draftFieldKey(ae);
      try { snap.selStart = ae.selectionStart; snap.selEnd = ae.selectionEnd; } catch (e) {}
    }
    Array.prototype.forEach.call(document.querySelectorAll('input, textarea, select'), function (el) {
      if (!isDraftField(el)) return;
      if (el.closest && el.closest('.hidden')) return;
      snap.values[draftFieldKey(el)] = el.value;
    });
    return snap;
  }
  function restoreUiDraftSnapshot(snap) {
    if (!snap) return;
    var focusEl = null;
    Array.prototype.forEach.call(document.querySelectorAll('input, textarea, select'), function (el) {
      if (!isDraftField(el)) return;
      var key = draftFieldKey(el);
      if (!Object.prototype.hasOwnProperty.call(snap.values, key)) return;
      var val = snap.values[key];
      if (el.value !== val) {
        if (el.tagName.toLowerCase() === 'select') {
          var ok = Array.prototype.some.call(el.options, function (o) { return o.value === val; });
          if (!ok) return;
        }
        el.value = val;
      }
      if (snap.focusKey === key) focusEl = el;
    });
    if (focusEl && focusEl.getClientRects().length > 0) {
      focusEl.focus();
      if (snap.selStart !== null) { try { focusEl.setSelectionRange(snap.selStart, snap.selEnd); } catch (e) {} }
    }
  }
  var shakeOverlayTimer = null;
  var shakeReplyConv = null;
  function shakeWindow() {
    if (!settings.shakeEnabled) return;
    var el = $('appWindow');
    if (el.classList.contains('is-mini')) toggleMiniMode(false);
    var cls = 'shake-' + (settings.shakeStrength || 'normal');
    el.classList.remove('shake-light', 'shake-normal', 'shake-strong');
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, 700);
  }
  function openShakeOverlay(fromName, convId, outgoing) {
    if (!settings.shakeEnabled && !outgoing && convId !== 'preview') return;
    var overlay = $('shakeOverlay');
    shakeReplyConv = convId || null;
    $('shakeOverlayTitle').textContent = outgoing ? '震动提醒已发送' : '收到窗口震动提醒';
    var conv = state.conversations.find(function (c) { return c.id === convId; });
    var convName = conv ? convDisplayName(conv) : '当前会话';
    $('shakeOverlayBody').textContent = convId === 'preview'
      ? '这是震动提醒的专属提示界面，可在设置中调整强度与开关。'
      : (outgoing ? '已向「' + convName + '」发送窗口震动提醒。' : (fromName || '成员') + ' 在「' + convName + '」向你发送了震动提醒。');
    $('btnShakeReply').classList.toggle('hidden', !!outgoing || convId === 'preview');
    overlay.classList.remove('hidden');
    if (shakeOverlayTimer) clearTimeout(shakeOverlayTimer);
    shakeOverlayTimer = setTimeout(function () { overlay.classList.add('hidden'); }, 7000);
  }
  $('btnShakeDismiss').addEventListener('click', function () { $('shakeOverlay').classList.add('hidden'); });
  $('btnShakeReply').addEventListener('click', function () {
    $('shakeOverlay').classList.add('hidden');
    if (shakeReplyConv && shakeReplyConv !== 'preview') {
      var conv = state.conversations.find(function (c) { return c.id === shakeReplyConv; });
      if (conv) {
        state.activeConv = conv.id;
        setNav('chat'); selectConversation(conv.id); triggerShake(conv, true);
      }
    }
  });
  function flashWindow() {
    if (document.hidden) return;
    var el = $('appWindow');
    el.classList.remove('urgent-flash');
    void el.offsetWidth;
    el.classList.add('urgent-flash');
    setTimeout(function () { el.classList.remove('urgent-flash'); }, 1900);
  }
  function playBeep() {
    if (!settings.sound) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx(), osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = 660;
      gain.gain.setValueAtTime(.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .12);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + .13);
      setTimeout(function () { ctx.close(); }, 300);
    } catch (e) {}
  }
  function desktopNotice(title, body) {
    if (!settings.desktopNotify || !('Notification' in window) || Notification.permission !== 'granted' || !document.hidden) return;
    try { new Notification(title, { body: body }); } catch (e) {}
  }
  function toggleMiniMode(force) {
    var el = $('appWindow');
    var next = typeof force === 'boolean' ? force : !el.classList.contains('is-mini');
    if (next && isMaximized) toggleMaximize();
    el.classList.toggle('is-mini', next);
    $('btnMiniMode').title = next ? '展开完整窗口' : '迷你小窗';
    if (!next) setMaximized(true);
  }
  function pushNotice(n, targetUserId) {
    if (!isNoticeImportant(n)) return null;
    var item = Object.assign({ id: uid(), read: false, urgent: false, time: nowLabel(), created_at: new Date().toISOString() }, n);
    state.notifications.unshift(item);
    var receiver = targetUserId || (state.currentUser && state.currentUser.id);
    if (isCloud && receiver) {
      cloudUpsert('notifications', {
        id: item.id, user_id: receiver, type: item.type, title: item.title,
        body: item.body || '', conv_id: item.convId || null, urgent: item.urgent, read: false
      }).catch(function () {});
    }
    updateBadges();
        return item;
  }
  function currentConv() {
    return state.conversations.find(function (c) { return c.id === state.activeConv; }) || null;
  }
  function convDisplayName(conv) {
    if (!conv) return 'TeamFlow';
    if (conv.isAssistant) {
      if (!isAdmin()) return ASSISTANT_NAME;
      var uid0 = conv.memberIds.find(function (id) { return !state.currentUser || id !== state.currentUser.id; }) || conv.memberIds[0];
      return memberById(uid0).name + ' · 小助手会话';
    }
    if (conv.type === 'direct') {
      var otherId = conv.memberIds.find(function (id) { return !state.currentUser || id !== state.currentUser.id; }) || conv.memberIds[0];
      return memberById(otherId).name;
    }
    return conv.name;
  }
  var ASSISTANT_COLOR = '#4f46e5';
  function assistantAvatar(round) {
    return '<span class="avatar-wrap">' +
      '<span class="avatar' + (round === false ? '' : ' round') + ' assistant-avatar" title="' + escapeHtml(ASSISTANT_NAME) + '">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="2.8" y="12.5" width="3.6" height="6" rx="1.6"/><rect x="17.6" y="12.5" width="3.6" height="6" rx="1.6"/><path d="M19.4 18.5c0 1.5-1.6 2.5-4 2.5h-1.6"/></svg>' +
      '</span><span class="status-dot online"></span></span>';
  }
  // 小助手会话中，管理员的席位代表「TeamFlow 小助手」客服身份，而非管理员个人资料
  // 小助手席位＝助手会话中由平台管理员占用的那一席；与「谁正在查看」无关，
  // 因此普通成员看到的是「TeamFlow 小助手」，绝不是管理员的个人昵称与头像。
  function isAssistantIdentityMember(conv, m) {
    if (!conv || !conv.isAssistant || !m || !m.id) return false;
    var roles = conv.memberRoles || {};
    if (roles[m.id] === 'admin') return true;
    if (conv.ownerId && m.id === conv.ownerId) return true;
    var u = state.members.find(function (x) { return x.id === m.id; });
    return !!(u && u.role === 'admin');
  }
  function displayMemberForConv(conv, m) {
    if (!isAssistantIdentityMember(conv, m)) return m;
    return { id: m.id, name: ASSISTANT_NAME, code: '', group: '官方客服', bio: '',
      color: ASSISTANT_COLOR, status: 'online', title: '', avatarUrl: '', assistantSeat: true };
  }

  /* ---------------- 浮动窗口控制 ---------------- */
  var win = $('appWindow');
  var isMaximized = false;
  var drag = null;
  var resizing = null;

  function setWindowPosition(left, top) {
    win.style.left = left + 'px';
    win.style.top = top + 'px';
    win.style.transform = 'none';
  }
  function centerWindow() {
    var rect = win.getBoundingClientRect();
    setWindowPosition(Math.max(12, (window.innerWidth - rect.width) / 2), Math.max(12, (window.innerHeight - rect.height) / 2));
  }
  function setMaximized(flag) {
    isMaximized = !!flag;
    win.classList.toggle('is-maximized', isMaximized);
    $('maxIcon').innerHTML = isMaximized
      ? '<rect x="2.8" y="2.8" width="5.6" height="5.6" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M4.2 2.2V1.6h6.2v6.2h-.6" fill="none" stroke="currentColor" stroke-width="1.2"/>'
      : '<rect x="2.2" y="2.2" width="7.6" height="7.6" fill="none" stroke="currentColor" stroke-width="1.3"/>';
    $('btnMaximize').title = isMaximized ? '还原窗口' : '最大化';
    if (!isMaximized) setTimeout(centerWindow, 0);
  }
  function toggleMaximize() { setMaximized(!isMaximized); }
  function hideWindow() { win.classList.add('is-hidden'); $('restorePill').classList.remove('hidden'); }
  function showWindow() { win.classList.remove('is-hidden'); $('restorePill').classList.add('hidden'); if (!isMaximized) centerWindow(); }
  $('btnMinimize').addEventListener('click', hideWindow);
  $('btnClose').addEventListener('click', hideWindow);
  $('btnMaximize').addEventListener('click', toggleMaximize);
  $('btnMiniMode').addEventListener('click', function () { toggleMiniMode(); });
  $('btnExitMini').addEventListener('click', function () { toggleMiniMode(false); });
  $('titlebarStatus').addEventListener('click', function () {
    var order = ['online', 'busy', 'away', 'invisible'];
    var cur = state.currentUser ? (state.currentUser.status || 'online') : 'online';
    var next = order[(order.indexOf(cur) + 1) % order.length];
    state.status = next;
    if (state.currentUser) {
      state.currentUser.status = next;
      var idx = state.members.findIndex(function (m) { return m.id === state.currentUser.id; });
      if (idx >= 0) state.members[idx].status = next;
      if (isCloud) cloudUpsert('profiles', profileRow(state.currentUser)).catch(function () {});
    }
    updateStatusIndicator();  renderConversations(); renderMembers(state.activeDept); renderChat();
  });
  $('restorePill').addEventListener('click', showWindow);
  $('titlebar').addEventListener('dblclick', function (e) { if (!e.target.closest('.window-controls')) toggleMaximize(); });
  $('titlebar').addEventListener('mousedown', function (e) {
    if (e.target.closest('.window-controls') || isMaximized) return;
    var rect = win.getBoundingClientRect();
    drag = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    setWindowPosition(rect.left, rect.top);
    document.body.style.userSelect = 'none';
  });
  $('resizeHandle').addEventListener('mousedown', function (e) {
    if (isMaximized) return;
    e.stopPropagation();
    var rect = win.getBoundingClientRect();
    resizing = { x: e.clientX, y: e.clientY, w: rect.width, h: rect.height };
  });
  document.addEventListener('mousemove', function (e) {
    if (drag) setWindowPosition(Math.min(window.innerWidth - 120, Math.max(0, e.clientX - drag.x)), Math.min(window.innerHeight - 60, Math.max(0, e.clientY - drag.y)));
    if (resizing) {
      win.style.width = Math.max(620, resizing.w + e.clientX - resizing.x) + 'px';
      win.style.height = Math.max(420, Math.min(window.innerHeight - 24, resizing.h + e.clientY - resizing.y)) + 'px';
    }
  });
  document.addEventListener('mouseup', function () { drag = null; resizing = null; document.body.style.userSelect = ''; });
  window.addEventListener('resize', function () {
    if (isMaximized || win.classList.contains('is-hidden')) return;
    var r = win.getBoundingClientRect();
    if (r.right > window.innerWidth || r.bottom > window.innerHeight) {
      win.style.left = Math.max(0, Math.min(r.left, window.innerWidth - r.width)) + 'px';
      win.style.top = Math.max(0, Math.min(r.top, window.innerHeight - r.height)) + 'px';
    }
  });

  /* ---------------- Supabase REST 适配 ---------------- */
  function api(path, options) {
    var opts = options || {};
    var attempt = function (retried) {
      var headers = Object.assign({ apikey: config.key, 'Content-Type': 'application/json' }, opts.headers || {});
      return fetch(config.url.replace(/\/$/, '') + path, Object.assign({}, opts, { headers: headers }))
        .then(function (r) { return r.text().then(function (t) {
          var data = null;
          try { data = t ? JSON.parse(t) : null; } catch (e) { data = t; }
          if (r.status === 401 && !retried && session && session.refresh_token) {
            return cloudRefreshSession().then(function () { return attempt(true); });
          }
          var errText = data && (data.msg || data.message || data.error_description ||
            (typeof data.error === 'string' ? data.error : (data.error && data.error.message)));
          if (!r.ok) throw new Error(errText || ('请求失败 ' + r.status));
          return data;
        }); });
    };
    return attempt(false);
  }
  function saveSession(data) {
    var expiresAt = data.expires_at ? Math.round(data.expires_at * 1000) : (Date.now() + (data.expires_in || 3600) * 1000);
    session = { access_token: data.access_token, refresh_token: data.refresh_token, expires_at: expiresAt, user: data.user };
    writeJson(SESSION_KEY, session);
    return data.user;
  }
  function cloudRefreshSession() {
    if (!config || !session || !session.refresh_token) return Promise.reject(new Error('登录已过期'));
    return fetch(config.url.replace(/\/$/, '') + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { apikey: config.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: session.refresh_token })
    }).then(function (r) {
      if (!r.ok) throw new Error('登录已过期，请重新登录');
      return r.json();
    }).then(saveSession);
  }
  function cloudHeaders() { return { Authorization: 'Bearer ' + (session && session.access_token) }; }
  function cloudUpsert(table, row) {
    var list = Array.isArray(row) ? row : [row];
    var r = list[0] || {};
    var filters = [];
    if (r.id) filters.push('id=eq.' + encodeURIComponent(r.id));
    else if (r.conversation_id && r.user_id) {
      filters.push('conversation_id=eq.' + encodeURIComponent(r.conversation_id));
      filters.push('user_id=eq.' + encodeURIComponent(r.user_id));
    } else if (r.user_id && r.item_id) {
      filters.push('user_id=eq.' + encodeURIComponent(r.user_id));
      filters.push('item_id=eq.' + encodeURIComponent(r.item_id));
    }
    if (filters.length) {
      return api('/rest/v1/' + table + '?' + filters.join('&'), {
        method: 'PATCH', headers: Object.assign({ Prefer: 'return=representation' }, cloudHeaders()),
        body: JSON.stringify(list)
      }).then(function (rows) {
        if (rows && rows.length) return rows;
        return api('/rest/v1/' + table, {
          method: 'POST', headers: Object.assign({ Prefer: 'resolution=merge-duplicates,return=representation' }, cloudHeaders()),
          body: JSON.stringify(list)
        });
      });
    }
    return api('/rest/v1/' + table, {
      method: 'POST', headers: Object.assign({ Prefer: 'resolution=merge-duplicates,return=representation' }, cloudHeaders()),
      body: JSON.stringify(list)
    });
  }
  function cloudSendCode(email) {
    return api('/auth/v1/otp', { method: 'POST', body: JSON.stringify({ email: email, create_user: true, should_create_user: true }) })
      .catch(function (err) {
        var msg = String(err && err.message || '');
        // 邮箱已在 auth.users 中存在（例如已发过码但未完成资料初始化）：改用登录态 OTP 重发，不报重复键
        if (/users_email_partial_key|already registered|already exists|duplicate key/i.test(msg)) {
          return api('/auth/v1/otp', { method: 'POST', body: JSON.stringify({ email: email, create_user: false }) });
        }
        throw err;
      });
  }
  function cloudVerifyCode(email, code) {
    return api('/auth/v1/verify', { method: 'POST', body: JSON.stringify({ email: email, token: code, type: 'email' }) })
      .then(saveSession)
      .then(function () { return session.user; });
  }
  // 仅核验邮箱验证码并返回一次性新鲜令牌，不替换当前登录会话（用于解散团队等高风险操作）
  function cloudVerifyOtpOnly(email, code) {
    return api('/auth/v1/verify', {
      method: 'POST', headers: cloudHeaders(),
      body: JSON.stringify({ email: email, token: code, type: 'email' })
    });
  }
  function cloudSignInPassword(email, password) {
    return api('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: email, password: password }) })
      .then(saveSession)
      .then(function () { return session.user; });
  }
  function isMemberCode(v) { return /^[A-Z][0-9]{4}$/i.test(String(v || '').trim()); }
  function cloudResolveLoginAccount(account) {
    var v = String(account || '').trim();
    if (!isMemberCode(v)) return Promise.resolve(v.toLowerCase());
    return api('/rest/v1/rpc/login_email_by_code', {
      method: 'POST', body: JSON.stringify({ p_code: v.toUpperCase() })
    }).then(function (email) {
      if (typeof email !== 'string' || !validEmail(email)) throw new Error('未能解析成员 ID 对应邮箱');
      return email.toLowerCase();
    });
  }
  function cloudRecordTerms() {
    if (!isCloud || !session) return Promise.resolve();
    return api('/rest/v1/rpc/record_terms_acceptance', { method: 'POST', headers: cloudHeaders(), body: '{}' }).catch(function () {});
  }
  function ensureTermsAgreed(hintId) {
    if ($('agreeTerms') && $('agreeTerms').checked) return true;
    if (hintId && $(hintId)) $(hintId).textContent = '请先阅读并勾选同意《TeamFlow 用户服务协议与隐私政策》。';
    return false;
  }
  function cloudSetPassword(password, freshAccessToken) {
    return api('/auth/v1/user', {
      method: 'PUT',
      headers: { Authorization: 'Bearer ' + (freshAccessToken || (session && session.access_token)) },
      body: JSON.stringify({ password: password })
    });
  }
  // 高风险密码修改：必须先用当前密码或邮箱验证码换取新鲜令牌，再提交新密码
  function cloudVerifyPasswordToken(email, currentPassword) {
    return api('/auth/v1/token?grant_type=password', {
      method: 'POST', body: JSON.stringify({ email: email, password: currentPassword })
    }).then(function (data) { return data && data.access_token; });
  }
  function cloudSendPasswordCode(email) {
    return api('/auth/v1/otp', { method: 'POST', body: JSON.stringify({ email: email, create_user: false }) });
  }
  function cloudApplyCoins(userId, delta, reason) {
    return api('/rest/v1/rpc/client_apply_coin_delta', {
      method: 'POST', headers: cloudHeaders(),
      body: JSON.stringify({ p_user_id: userId, p_delta: delta, p_reason: reason || '金币变动' })
    });
  }
  function formatCloudDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function formatCloudTime(iso) {
    if (!iso) return nowLabel();
    var d = new Date(iso);
    return isNaN(d.getTime()) ? nowLabel() : String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function cloudEnsureLobby(profile) {
    // 服务端触发器负责注册即入大群；此处幂等兜底，兼容先建库后升级脚本
    var lobby = { id: LOBBY_ID, name: 'TeamFlow 大群', type: 'group', created_by: profile.id, is_lobby: true, pinned: true, description: '所有成员加入后自动进入的统一大群', allow_invite: false };
    return api('/rest/v1/conversations?select=id&id=eq.' + encodeURIComponent(LOBBY_ID), { headers: cloudHeaders() })
      .then(function (rows) {
        if (rows && rows.length) return LOBBY_ID;
        return api('/rest/v1/conversations', {
          method: 'POST', headers: Object.assign({ Prefer: 'resolution=ignore-duplicates' }, cloudHeaders()),
          body: JSON.stringify(lobby)
        }).then(function () { return LOBBY_ID; }).catch(function () { return LOBBY_ID; });
      })
      .then(function (cid) {
        return api('/rest/v1/conversation_members', {
          method: 'POST', headers: Object.assign({ Prefer: 'resolution=ignore-duplicates' }, cloudHeaders()),
          body: JSON.stringify({ conversation_id: cid, user_id: profile.id, role: profile.role === 'admin' ? 'admin' : 'member' })
        }).catch(function () {});
      })
      .then(function () { return profile; });
  }
  function cloudBootstrap(user, opts) {
    var email = user.email || '';
    var displayName = (opts && opts.displayName) || email.split('@')[0] || '用户';
    return api('/rest/v1/profiles?select=*&id=eq.' + encodeURIComponent(user.id), { headers: cloudHeaders() })
      .then(function (rows) {
        if (rows && rows.length) return rows[0];
        return api('/rest/v1/rpc/is_first_user', { method: 'POST', headers: cloudHeaders(), body: '{}' })
          .catch(function () { return false; })
          .then(function (first) {
            return api('/rest/v1/profiles', {
              method: 'POST', headers: Object.assign({ Prefer: 'return=representation' }, cloudHeaders()),
              body: JSON.stringify({ id: user.id, email: email, display_name: displayName, group_name: '未分组', bio: '', color: '#3370ff', online_status: 'online', role: first ? 'admin' : 'member', coins: INITIAL_COINS })
            }).then(function (created) {
              cloudApplyCoins(user.id, INITIAL_COINS, '注册赠送').catch(function () {});
              return created[0];
            });
          });
      })
      .then(function (profile) {
        state.currentUser = { id: profile.id, code: profile.member_code || '', name: profile.display_name, email: email, group: profile.group_name, bio: profile.bio, color: profile.color || '#3370ff', status: profile.online_status || 'online', role: profile.role || 'member', coins: profile.coins || 0, banned: !!profile.is_banned, title: profile.member_title || '', createdAt: profile.created_at, lastLogin: profile.last_login_at, chatBackground: profile.chat_background || '', avatarUrl: profile.avatar_url || '', adminTermStart: profile.admin_term_start || '', adminTermEnd: profile.admin_term_end || null, showEmailToOthers: profile.show_email_to_others !== false, showEmailToAdmin: profile.show_email_to_admin !== false, securityEmailAlert: profile.security_email_alert !== false, passwordChangedAt: profile.password_changed_at || '' };
        state.activeChatBg = profile.chat_background || '';
        applyChatBackground();
        state.status = state.currentUser.status;
        updateAdminVisibility();
        return cloudEnsureLobby(profile).catch(function () {}).then(function () { return profile; });
      })
      .then(function (profile) {
        return api('/rest/v1/sub_admin_grants?select=*&user_id=eq.' + encodeURIComponent(profile.id) + '&revoked_at=is.null', { headers: cloudHeaders() })
          .then(function (rows) {
            state.mySubAdmin = (rows && rows[0]) || null;
            state.myPermissions = state.mySubAdmin ? (state.mySubAdmin.permissions || []) : [];
            updateAdminVisibility();
            return profile;
          }).catch(function () { return profile; });
      })
      .then(function (profile) {
        return Promise.all([
          api('/rest/v1/public_profiles?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/conversation_members?select=conversation_id,role,group_nickname,group_title,is_muted,muted_until&user_id=eq.' + encodeURIComponent(profile.id), { headers: cloudHeaders() }),
          api('/rest/v1/projects?select=*', { headers: cloudHeaders() }),
          api('/rest/v1/todos?select=*&order=created_at.asc', { headers: cloudHeaders() }),
          api('/rest/v1/notifications?select=*&user_id=eq.' + encodeURIComponent(profile.id) + '&order=created_at.desc&limit=100', { headers: cloudHeaders() }),
          api('/rest/v1/wallets?select=*&user_id=eq.' + encodeURIComponent(profile.id), { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/coin_ledger?select=*&user_id=eq.' + encodeURIComponent(profile.id) + '&order=created_at.desc&limit=100', { headers: cloudHeaders() }).catch(function () { return []; }),
          isManager() ? api('/rest/v1/profiles?select=*&order=created_at.asc', { headers: cloudHeaders() }).catch(function () { return []; }) : Promise.resolve([]),
          isManager() ? api('/rest/v1/admin_audit_logs?select=*&order=created_at.desc&limit=100', { headers: cloudHeaders() }).catch(function () { return []; }) : Promise.resolve([]),
          api('/rest/v1/reports?select=*&order=created_at.desc&limit=100', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/shop_bag?select=*&user_id=eq.' + encodeURIComponent(profile.id), { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/announcements?select=*&order=created_at.desc&limit=100', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/announcement_comments?select=*&order=created_at.asc&limit=500', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/shop_prices?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/group_checkins?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/ccw_bindings?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/ccw_donation_verifications?select=*&order=created_at.desc&limit=100', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/sub_admin_grants?select=*&revoked_at=is.null', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/teams?select=*&order=created_at.desc&limit=100', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/team_members?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/team_application_codes?select=*&order=created_at.desc&limit=100', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/moments?select=*&order=created_at.desc&limit=100', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/moment_likes?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/moment_comments?select=*&order=created_at.asc&limit=500', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/feedbacks?select=*&order=created_at.desc&limit=100', { headers: cloudHeaders() }).catch(function () { return []; }),
          isManager() ? api('/rest/v1/bans?select=*&order=created_at.desc&limit=100', { headers: cloudHeaders() }).catch(function () { return []; }) : Promise.resolve([]),
          api('/rest/v1/friendships?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/blocks?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/official_titles?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/contact_groups?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/assistant_quick_replies?select=*&order=sort_order.asc', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/assistant_auto_replies?select=*&order=sort_order.asc', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/conversation_reads?select=conversation_id,last_read_at&user_id=eq.' + encodeURIComponent(profile.id), { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/ccw_showcase?select=*&order=created_at.desc&limit=200', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/ccw_showcase_likes?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/ccw_showcase_stars?select=*&order=created_at.desc&limit=500', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/ccw_showcase_comments?select=*&order=created_at.asc&limit=1000', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/ccw_showcase_comment_likes?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/card_templates?select=*&order=sort_order.asc', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/group_files?select=*&order=created_at.desc&limit=300', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/group_file_plans?select=*', { headers: cloudHeaders() }).catch(function () { return []; }),
          api('/rest/v1/group_essences?select=*&order=created_at.desc&limit=1000', { headers: cloudHeaders() }).catch(function () { return []; })
        ]);
      })
      .then(function (res) {
        var profiles = res[0] || [];
        var links = res[1] || [];
        state.subAdminGrants = res[17] || [];
        var mineGrant = state.subAdminGrants.find(function (g) { return g.user_id === state.currentUser.id; });
        state.mySubAdmin = mineGrant || null;
        state.myPermissions = mineGrant ? (mineGrant.permissions || []) : [];
        if (isManager() && res[7] && res[7].length) {
          state.members = res[7].map(function (p) {
            return { id: p.id, code: p.member_code || '', name: p.display_name, email: p.email, group: p.group_name, bio: p.bio, color: p.color || '#3370ff', status: p.online_status || 'online', role: p.role || 'member', coins: p.coins || 0, banned: !!p.is_banned, title: p.member_title || '', avatarUrl: p.avatar_url || '', createdAt: p.created_at, lastLogin: p.last_login_at, showEmailToOthers: p.show_email_to_others !== false, showEmailToAdmin: p.show_email_to_admin !== false };
          });
          state.auditLogs = (res[8] || []).map(function (l) { return { id: l.id, action: l.action, detail: l.detail || '', time: formatCloudTime(l.created_at), admin: l.admin_id || '', adminId: l.admin_id || '', actorRole: l.actor_role || 'owner', actorCode: l.actor_code || '' }; });
        } else {
          state.members = profiles.map(function (p) {
            return { id: p.id, code: p.member_code || '', name: p.display_name, email: p.email || '', group: p.group_name, bio: p.bio, color: p.color || '#3370ff', status: p.online_status || 'online', title: p.member_title || '', avatarUrl: p.avatar_url || '', showEmailToOthers: p.show_email_to_others !== false, showEmailToAdmin: p.show_email_to_admin !== false };
          });
          var selfIdx = state.members.findIndex(function (m) { return m.id === state.currentUser.id; });
          if (selfIdx >= 0) state.members[selfIdx] = Object.assign({}, state.currentUser);
          else state.members.push(Object.assign({}, state.currentUser));
        }
        var wallet = (res[5] || [])[0];
        state.wallet = { coins: wallet ? wallet.coins : (state.currentUser.coins || 0), ledger: (res[6] || []).map(function (l) { return { id: l.id, delta: l.delta, reason: l.reason || '', time: formatCloudTime(l.created_at) }; }) };
        state.shopBag = {};
        (res[10] || []).forEach(function (b) { state.shopBag[b.item_id] = b.qty; });
        var nameOf = function (mid) { var m = state.members.find(function (x) { return x.id === mid; }); return m ? m.name : '成员'; };
        state.reports = (res[9] || []).map(function (r) {
          return { id: r.id, convId: r.conv_id, msgId: r.target_id, reporterId: r.reporter_id, targetId: r.target_user_id || r.target_id,
            reporterName: r.reporter_name || nameOf(r.reporter_id), targetName: r.target_name || nameOf(r.target_id),
            reason: r.reason, detail: r.detail || '', snippet: r.snippet || '', convName: r.conv_name || '',
            msgTime: r.msg_time || '', contextBefore: readJsonText(r.context_before, []), contextAfter: readJsonText(r.context_after, []),
            resolution: r.resolution || '', reviewNote: r.review_note || '', reviewedAt: formatCloudTime(r.reviewed_at),
            status: r.status || 'open', time: formatCloudTime(r.created_at) };
        });
        state.globalAnnouncements = (res[11] || []).map(function (a) {
          return { id: a.id, title: a.title, content: a.content, urgent: !!a.urgent, pinned: !!a.pinned,
            ackedBy: a.acked_by || [], createdAt: a.created_at || '' };
        });
        state.announcementComments = {};
        (res[12] || []).forEach(function (c) {
          if (!state.announcementComments[c.announcement_id]) state.announcementComments[c.announcement_id] = [];
          state.announcementComments[c.announcement_id].push({ id: c.id, authorId: c.author_id, authorName: c.author_name, text: c.content, time: formatCloudTime(c.created_at) });
        });
        state.shopPrices = {};
        (res[13] || []).forEach(function (p) { state.shopPrices[p.item_id] = p.price; });
        applyShopPrices();
        state.groupCheckins = {};
        (res[14] || []).forEach(function (c) {
          var d = String(c.checkin_date || '').slice(0, 10);
          var key = c.conversation_id + ':' + d;
          if (!state.groupCheckins[key]) state.groupCheckins[key] = [];
          state.groupCheckins[key].push(c.user_id);
        });
        state.ccwBindings = {};
        (res[15] || []).forEach(function (b) { state.ccwBindings[b.user_id] = b; });
        state.ccwVerifications = (res[16] || []).map(function (v) {
          return { id: v.id, userId: v.user_id, ccwUid: v.ccw_uid || '', claimed: v.claimed_donated || 0,
            approved: v.approved_donated || 0, status: v.status || 'pending', note: v.note || '',
            time: formatCloudTime(v.created_at), createdAt: v.created_at };
        });
        state.teams = (res[18] || []).map(function (t) {
          return { id: t.id, name: t.name, description: t.description || '', avatarColor: t.avatar_color || '#3370ff',
            avatarUrl: t.avatar_url || '', bannerUrl: t.banner_url || '', ownerId: t.owner_id, code: t.application_code || '', status: t.status || 'pending',
            official: !!t.official, badgeTitle: t.badge_title || '', reviewNote: t.review_note || '',
            contact: t.contact || '', purpose: t.purpose || '', scale: t.scale || '',
            reviewWindowDays: t.review_window_days || 30, reviewDeadline: t.review_deadline || '',
            termDays: t.term_days == null ? 365 : t.term_days, codeExpiresAt: t.code_expires_at || '',
            expiresAt: t.expires_at || '', approvedAt: t.approved_at || '', dissolvedAt: t.dissolved_at || '',
            createdAt: t.created_at, reviewedAt: t.reviewed_at };
        });
        state.teamMembers = res[19] || [];
        state.teamCodes = res[20] || [];
        state.moments = (res[21] || []).map(function (m) {
          var imgs = m.images;
          if (typeof imgs === 'string') { try { imgs = JSON.parse(imgs); } catch (e) { imgs = []; } }
          return { id: m.id, authorId: m.author_id, content: m.content || '', images: Array.isArray(imgs) ? imgs : [], createdAt: m.created_at };
        });
        state.momentLikes = {};
        (res[22] || []).forEach(function (l) {
          state.momentLikes[l.moment_id] = state.momentLikes[l.moment_id] || [];
          state.momentLikes[l.moment_id].push(l.user_id);
        });
        state.momentComments = {};
        (res[23] || []).forEach(function (c) {
          if (!state.momentComments[c.moment_id]) state.momentComments[c.moment_id] = [];
          state.momentComments[c.moment_id].push({ id: c.id, authorId: c.author_id, authorName: c.author_name, content: c.content, time: formatCloudTime(c.created_at) });
        });
        state.feedbacks = (res[24] || []).map(function (f) {
          var att = f.attachments;
          if (typeof att === 'string') { try { att = JSON.parse(att); } catch (e) { att = []; } }
          return { id: f.id, userId: f.user_id, type: f.type, subject: f.subject || '', content: f.content || '',
            status: f.status || 'open', reply: f.reply || '', time: formatCloudTime(f.created_at),
            feedbackType: f.feedback_type || '版本建议', bugLevel: f.bug_level || '',
            clientInfo: f.client_info || '', attachments: Array.isArray(att) ? att : [],
            reviewedAt: formatCloudTime(f.reviewed_at), seenAt: f.seen_at || '' };
        });
        state.bans = (res[25] || []).map(function (b) {
          return { id: b.id, userId: b.user_id, name: (memberById(b.user_id) || {}).name || '成员',
            reason: b.reason || '', time: formatCloudTime(b.created_at) };
        });
        state.friendships = (res[26] || []).map(function (f) {
          return { id: f.id, requesterId: f.requester_id, addresseeId: f.addressee_id, note: f.note || '',
            status: f.status || 'pending', createdAt: f.created_at, respondedAt: f.responded_at };
        });
        state.blocks = (res[27] || []).map(function (b) {
          return { id: b.id, blockerId: b.blocker_id, blockedId: b.blocked_id, createdAt: b.created_at };
        });
        state.assistantOfficial = (res[28] || []).some(function (x) { return x.subject === 'assistant'; });
        state.contactGroups = {};
        (res[29] || []).forEach(function (g) {
          if (!state.contactGroups[g.owner_id]) state.contactGroups[g.owner_id] = {};
          state.contactGroups[g.owner_id][g.member_id] = g.group_name || '未分组';
        });
        state.quickReplies = (res[30] || []).map(function (r) {
          return { id: r.id, scope: r.scope, label: r.label, text: r.text, enabled: r.enabled !== false, sortOrder: r.sort_order || 0 };
        });
        state.autoReplies = (res[31] || []).map(function (r) {
          return { id: r.id, keyword: r.keyword, reply: r.reply, enabled: r.enabled !== false, sortOrder: r.sort_order || 0 };
        });
        state.convReadAt = {};
        (res[32] || []).forEach(function (r) { state.convReadAt[r.conversation_id] = r.last_read_at; });
        state.ccwWorks = (res[33] || []).map(function (w) {
          return { id: w.id, oid: w.oid, url: w.url || ('https://www.ccw.site/detail/' + w.oid), title: w.title,
            authorName: w.author_name || '', authorAvatar: w.author_avatar || '', description: w.description || '',
            coverUrl: w.cover_url || '', coverCropped: w.cover_cropped || '', cropPos: w.crop_pos || 'center',
            recommendNote: w.recommend_note || '', creatorId: w.creator_id, likeCount: w.like_count || 0,
            starCount: w.star_count || 0, createdAt: w.created_at };
        });
        state.ccwWorkLikes = {};
        (res[34] || []).forEach(function (l) {
          if (!state.ccwWorkLikes[l.work_id]) state.ccwWorkLikes[l.work_id] = [];
          state.ccwWorkLikes[l.work_id].push(l.user_id);
        });
        state.ccwWorkStars = {};
        (res[35] || []).forEach(function (s) {
          if (!state.ccwWorkStars[s.user_id]) state.ccwWorkStars[s.user_id] = { workId: s.work_id, date: String(s.star_date || '').slice(0, 10) };
        });
        state.ccwWorkComments = {};
        (res[36] || []).forEach(function (c) {
          if (!state.ccwWorkComments[c.work_id]) state.ccwWorkComments[c.work_id] = [];
          state.ccwWorkComments[c.work_id].push({ id: c.id, authorId: c.user_id, authorName: nameOf(c.user_id),
            content: c.content, replyTo: c.reply_to || '', likeCount: c.like_count || 0, time: formatCloudTime(c.created_at) });
        });
        state.ccwCommentLikes = {};
        (res[37] || []).forEach(function (l) {
          if (!state.ccwCommentLikes[l.comment_id]) state.ccwCommentLikes[l.comment_id] = [];
          state.ccwCommentLikes[l.comment_id].push(l.user_id);
        });
        state.cardTemplates = (res[38] || []).map(function (t) {
          return { id: t.id, name: t.name, cardType: t.card_type || 'notice', title: t.title, body: t.body || '',
            accent: t.accent || 'blue', actionLabel: t.action_label || '', actionUrl: t.action_url || '',
            enabled: t.enabled !== false, sortOrder: t.sort_order || 0 };
        });
        state.groupFiles = (res[39] || []).map(function (f) {
          return { id: f.id, convId: f.conversation_id, uploaderId: f.uploader_id, fileName: f.file_name,
            fileSize: Number(f.file_size) || 0, mimeType: f.mime_type || '', storagePath: f.storage_path,
            keepHours: f.keep_hours || 3, expiresAt: f.expires_at, createdAt: f.created_at };
        });
        state.groupFilePlans = {};
        (res[40] || []).forEach(function (p) { state.groupFilePlans[p.conversation_id] = p; });
        state.groupEssences = {};
        (res[41] || []).forEach(function (e) {
          if (!state.groupEssences[e.conversation_id]) state.groupEssences[e.conversation_id] = [];
          state.groupEssences[e.conversation_id].push({ messageId: e.message_id, addedBy: e.added_by, createdAt: e.created_at });
        });
        updateCoinDisplays();
        state.projects = (res[2] || []).map(function (p) { return { id: p.id, name: p.name, desc: p.description, color: p.color || '#3370ff' }; });
        state.todos = (res[3] || []).map(todoFromRow);
        // 通知栏只保留重要事项，次要互动不归入此页
        state.notifications = (res[4] || []).filter(isNoticeImportant).map(noticeFromRow);
        checkSecurityAlert();
        refreshDepartments();
        var ids = links.map(function (x) { return x.conversation_id; });
        if (ids.indexOf(LOBBY_ID) < 0) ids.push(LOBBY_ID);
        if (!ids.length) { state.conversations = []; state.messages = {}; return; }
        return api('/rest/v1/conversations?select=*&id=in.(' + ids.join(',') + ')', { headers: cloudHeaders() })
          .then(function (rows) {
            return Promise.all(rows.map(function (r) {
                return api('/rest/v1/conversation_members?select=user_id,role,group_nickname,group_title,is_muted,muted_until&conversation_id=eq.' + encodeURIComponent(r.id), { headers: cloudHeaders() })
                  .then(function (ms) {
                    var nicks = {}, titles = {}, roles = {}, mutes = {};
                    ms.forEach(function (m) {
                      if (m.group_nickname) nicks[m.user_id] = m.group_nickname;
                      if (m.group_title) titles[m.user_id] = m.group_title;
                      if (m.role) roles[m.user_id] = m.role;
                      if (m.is_muted && (!m.muted_until || new Date(m.muted_until).getTime() > Date.now())) {
                        mutes[m.user_id] = m.muted_until ? new Date(m.muted_until).getTime() : 'forever';
                      }
                    });
                    state.groupNicknames[r.id] = nicks;
                    return {
                      id: r.id, name: r.name, type: r.type, memberIds: ms.map(function (m) { return m.user_id; }),
                      ownerId: r.created_by,                       isLobby: r.id === LOBBY_ID || !!r.is_lobby,
                      isAssistant: !!r.is_assistant, isTemp: !!r.is_temp,
                      avatarUrl: r.avatar_url || '', avatarColor: r.avatar_color || '#3370ff',
                      pinned: !!r.pinned || r.id === LOBBY_ID, muted: !!r.muted, slowMode: !!r.slow_mode,
                      announcement: r.announcement || '', announcementUrgent: !!r.announcement_urgent,
                      announcementPinned: !!r.announcement_pinned,
                      announcementAck: r.announcement_acks || [], unread: 0,
                      desc: r.description || '', allowInvite: r.allow_invite !== false,
                      muteAll: !!r.mute_all, inviteConfirm: !!r.invite_confirm,
                      showLevelBadge: r.show_level_badge !== false,
                      memberRoles: roles, memberMute: mutes, memberTitles: titles
                    };
                  });
            }));
          })
          .then(function (convs) {
            // 小助手客服会话与管理员个人聊天彻底分离：仅在后台「小助手」客服工作台展示
            state.assistantConvs = [];
            state.assistantMessages = {};
            var personal = [];
            convs.forEach(function (c) {
              if (c.isAssistant && isAdmin()) state.assistantConvs.push(c);
              else personal.push(c);
            });
            state.conversations = personal;
            state.messages = {};
            return Promise.all(personal.map(cloudLoadMessages)).then(function () {
              personal.forEach(function (c) {
                c.unread = unreadMessagesInConv(c, state.messages[c.id] || [], state.convReadAt[c.id]);
              });
              return Promise.all(state.assistantConvs.map(function (c) {
                return api('/rest/v1/messages?select=*&conversation_id=eq.' + encodeURIComponent(c.id) + '&order=created_at.asc&limit=200', { headers: cloudHeaders() })
                  .then(function (rows) {
                    state.assistantMessages[c.id] = (rows || []).map(function (m) {
                      return { id: m.id, sender: m.sender_id, text: m.content, kind: m.kind, meta: m.meta, replyTo: (m.meta && m.meta.reply_to) || null, reactions: (m.meta && m.meta.reactions) || {}, time: formatCloudTime(m.created_at), createdAt: m.created_at };
                    });
                  }).catch(function () { state.assistantMessages[c.id] = []; });
              }));
            });
          });
      });
  }
  function todoFromRow(t) {
    return { id: t.id, title: t.title, projectId: t.project_id || '', assigneeId: t.assignee_id || '', creatorId: t.creator_id,
      due: t.due_date || '', priority: t.priority || 'normal', status: t.status || 'todo', createdAt: t.created_at };
  }
  function noticeFromRow(n) {
    return { id: n.id, type: n.type, title: n.title, body: n.body || '', convId: n.conv_id, urgent: !!n.urgent,
      read: !!n.read, time: formatCloudTime(n.created_at) };
  }
  function cloudLoadMessages(conv) {
    return api('/rest/v1/messages?select=*&conversation_id=eq.' + encodeURIComponent(conv.id) + '&order=created_at.asc&limit=200', { headers: cloudHeaders() })
      .then(function (rows) {
        state.messages[conv.id] = (rows || []).map(function (m) {
          return { id: m.id, sender: m.sender_id, text: m.content, kind: m.kind, meta: m.meta, replyTo: (m.meta && m.meta.reply_to) || null, reactions: (m.meta && m.meta.reactions) || {}, time: formatCloudTime(m.created_at), createdAt: m.created_at };
        });
      });
  }
  function cloudSendMessage(convId, text, kind, meta) {
    return api('/rest/v1/messages', {
      method: 'POST',
      headers: Object.assign({ Prefer: 'return=representation' }, cloudHeaders()),
      body: JSON.stringify({ conversation_id: convId, sender_id: state.currentUser.id, content: text, kind: kind || 'text', meta: meta || null })
    }).then(function (rows) {
      var m = rows && rows[0];
      return { id: m ? m.id : uid(), sender: state.currentUser.id, text: text, kind: kind || 'text', meta: meta || null, time: formatCloudTime(m ? m.created_at : new Date().toISOString()) };
    });
  }
  function profileRow(u) {
    return {
      id: u.id, display_name: u.name, group_name: u.group || '未分组',
      bio: u.bio || '', color: u.color || '#3370ff', online_status: u.status || 'online', avatar_url: u.avatarUrl || ''
    };
  }
  var wsRef = 0;
  function sendWs(payload) {
    if (state.realtimeSocket && state.realtimeSocket.readyState === 1) state.realtimeSocket.send(JSON.stringify(payload));
  }
  function realtimeJoinTopics() {
    var tables = ['messages', 'notifications', 'todos', 'conversations', 'profiles', 'wallets', 'coin_ledger', 'reports', 'shop_bag', 'announcements', 'announcement_comments', 'shop_prices', 'group_checkins', 'ccw_bindings', 'ccw_donation_verifications', 'sub_admin_grants', 'teams', 'team_members', 'team_application_codes', 'moments', 'moment_likes', 'moment_comments', 'feedbacks', 'admin_audit_logs', 'friendships', 'blocks', 'official_titles', 'contact_groups', 'assistant_quick_replies', 'assistant_auto_replies', 'conversation_reads', 'ccw_showcase', 'ccw_showcase_likes', 'ccw_showcase_stars', 'ccw_showcase_comments', 'ccw_showcase_comment_likes', 'card_templates'];
    var token = session && session.access_token;
    var list = tables.map(function (t) {
      return { topic: 'realtime:public:' + t, event: 'phx_join',
        payload: { config: { postgres_changes: [{ event: '*', schema: 'public', table: t }] }, access_token: token }, ref: 'j' + (++wsRef) };
    });
    if (state.activeConv) {
      state.realtimeConvTopic = 'realtime:teamflow:conv:' + state.activeConv;
      list.push({ topic: state.realtimeConvTopic, event: 'phx_join',
        payload: { config: { broadcast: { self: false }, presence: {} }, access_token: token }, ref: 'j' + (++wsRef) });
    }
    return list;
  }
  function syncRealtimeChannel() {
    if (!state.realtimeSocket || state.realtimeSocket.readyState !== 1) return;
    var nextTopic = state.activeConv ? 'realtime:teamflow:conv:' + state.activeConv : null;
    if (nextTopic === state.realtimeConvTopic) return;
    if (state.realtimeConvTopic) sendWs({ topic: state.realtimeConvTopic, event: 'phx_leave', payload: {}, ref: 'l' + (++wsRef) });
    state.realtimeConvTopic = nextTopic;
    if (nextTopic) sendWs({ topic: nextTopic, event: 'phx_join',
      payload: { config: { broadcast: { self: false }, presence: {} }, access_token: session && session.access_token }, ref: 'j' + (++wsRef) });
  }
  function startRealtime() {
    if (!isCloud || !session || !session.access_token || !config) return;
    stopRealtime();
    var url = config.url.replace(/^http/, 'ws').replace(/\/$/, '') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(config.key) + '&vsn=1.0.0';
    var sock;
    try { sock = new WebSocket(url); } catch (e) { return; }
    state.realtimeSocket = sock;
    sock.onopen = function () {
      if (state.realtimeSocket !== sock) return;
      $('syncStatus').textContent = '实时同步已连接';
      realtimeJoinTopics().forEach(sendWs);
    };
    sock.onmessage = function (ev) {
      var msg;
      try { msg = JSON.parse(ev.data); } catch (e) { return; }
      if (msg.event === 'postgres_change' || msg.event === 'INSERT' || msg.event === 'UPDATE' || msg.event === 'DELETE') {
        scheduleRefresh();
      } else if (msg.event === 'broadcast' && msg.payload && msg.payload.event === 'typing') {
        var p = msg.payload.payload || {};
        if (p.userId && state.currentUser && p.userId !== state.currentUser.id) showTyping(p.name || '对方');
      } else if (msg.event === 'broadcast' && msg.payload && msg.payload.event === 'celebrate') {
        var cp = msg.payload.payload || {};
        if (cp.msgId) {
          var cnt = cp.count || (cp.names || []).length || 1;
          openCelebrateOverlay(celebrationById(cp.type), celebrationById(cp.type).name + '庆祝 · ' + cnt + ' 人合力',
            cp.wish || ((cp.names || []).join('、') + ' 共同触发了庆祝'),
            { msgId: cp.msgId, once: cnt <= 2, grand: cnt > 2 });
        }
      }
    };
    sock.onclose = function () {
      if (state.realtimeSocket !== sock) return;
      state.realtimeSocket = null; state.realtimeConvTopic = null;
      if (isCloud && session && session.access_token) {
        $('syncStatus').textContent = '实时同步重连中…';
        if (state.realtimeRetryTimer) clearTimeout(state.realtimeRetryTimer);
        state.realtimeRetryTimer = setTimeout(startRealtime, 5000);
      }
    };
    sock.onerror = function () {};
  }
  function stopRealtime() {
    if (state.realtimeSocket) { try { state.realtimeSocket.close(); } catch (e) {} state.realtimeSocket = null; }
    if (state.realtimeRetryTimer) { clearTimeout(state.realtimeRetryTimer); state.realtimeRetryTimer = null; }
    state.realtimeConvTopic = null;
  }
  function scheduleRefresh() {
    if (state.refreshTimer) return;
    state.refreshTimer = setTimeout(function () { state.refreshTimer = null; refreshCloudData(); }, 350);
  }
  function refreshCloudData() {
    if (!isCloud || !state.currentUser || !session) return Promise.resolve();
    refreshMyBanStatus();
    if (!state.lastLifecycleCheck || Date.now() - state.lastLifecycleCheck > 60000) {
      state.lastLifecycleCheck = Date.now();
      api('/rest/v1/rpc/expire_team_lifecycle', { method: 'POST', headers: cloudHeaders(), body: JSON.stringify({}) }).catch(function () {});
    }
    var before = {};
    state.conversations.forEach(function (c) { before[c.id] = (state.messages[c.id] || []).length; });
    return cloudBootstrap({ id: state.currentUser.id, email: state.currentUser.email }).then(function () {
      state.conversations.forEach(function (c) {
        var list = state.messages[c.id] || [];
        var start = before[c.id] || 0;
        if (list.length <= start) return;
        list.slice(start).forEach(function (m) {
          if (!state.currentUser || m.sender === state.currentUser.id) return;
          if (state.activeConv === c.id) markBubbleEnter(m.id);
          playBeep();
          if (m.meta && m.meta.system_event === 'conversation.shake') {
            desktopNotice('TeamFlow', shakeSystemText(m, c).slice(0, 60));
            shakeWindow(); flashWindow();
            openShakeOverlay((memberById(m.sender) || {}).name || '成员', c.id, false);
          } else {
            desktopNotice('TeamFlow', displayNameInConv(c, memberById(m.sender)) + '：' + (messageDisplayText(m) || '[消息]').slice(0, 60));
            if (convIsFavorite(c)) flashWindow();
          }
          if (isAtAllMessage(m) && state.activeConv !== c.id) state.atAllConvs[c.id] = true;
        });
      });
      state.conversations.forEach(function (c) {
        (state.messages[c.id] || []).forEach(function (m) {
          if (m.kind === 'celebrate' && m.meta && m.meta.celebrate && m.meta.celebrate.mode === 'group' &&
              m.meta.celebrate.status === 'active' &&
              (!m.createdAt || Date.now() - new Date(m.createdAt).getTime() < 180000)) {
            var cc = m.meta.celebrate;
            var cCnt = (cc.participants || []).length;
            var isSmall = cCnt <= 2 || (cc.target || 0) <= 2;
            openCelebrateOverlay(celebrationById(cc.type), celebrationById(cc.type).name + '庆祝 · ' + cCnt + ' 人合力',
              cc.wish || '群友合力触发了庆祝', { msgId: m.id, once: isSmall, grand: !isSmall });
          }
        });
      });
      state.conversations.forEach(function (c) {
        var last = (state.messages[c.id] || []).slice(-1)[0];
        if (last && isAtAllMessage(last) && state.activeConv !== c.id) state.atAllConvs[c.id] = true;
      });
      if (state.activeConv) markConvRead(state.activeConv);
      if (isManager() && can('assistant.reply') && state.adminTab === 'assistant' &&
          !$('pageAdmin').classList.contains('hidden') && state.deskConvId) markConvRead(state.deskConvId);
      var draftSnap = captureUiDraftSnapshot();
      updateStatusIndicator();
      renderConversations(); renderDepartments(); renderMembers(state.activeDept);
      renderProjects(); renderTodos(); renderNotices(); renderAnnouncementFeed(); renderChat(); updateBadges(); checkNewAdminPending();
      updateCoinDisplays();
      if (!$('pageShop').classList.contains('hidden')) renderShop();
      if (isManager() && !$('pageAdmin').classList.contains('hidden')) renderAdmin();
      if (!$('pageMoments').classList.contains('hidden')) renderMoments();
      if (!$('pageShowcase').classList.contains('hidden')) renderShowcase();
      if (!$('pageTeams').classList.contains('hidden')) renderTeams();
      if (!$('pageFeedback').classList.contains('hidden')) renderFeedbackPage();
      if (!$('pageSettings').classList.contains('hidden')) renderSettingsPane();
      restoreUiDraftSnapshot(draftSnap);
      syncRealtimeChannel();
    }).catch(function () { $('syncStatus').textContent = '同步重试中…'; });
  }
  function showTyping(name) {
    var el = $('typingIndicator');
    el.textContent = name + ' 正在输入';
    el.classList.remove('hidden');
    if (state.typingTimer) clearTimeout(state.typingTimer);
    state.typingTimer = setTimeout(function () { el.classList.add('hidden'); }, 3000);
  }
  function sendTypingSignal() {
    if (!state.realtimeConvTopic || !state.currentUser) return;
    var now = Date.now();
    if (now - state.lastTypingSentAt < 1500) return;
    state.lastTypingSentAt = now;
    sendWs({ topic: state.realtimeConvTopic, event: 'broadcast',
      payload: { event: 'typing', payload: { userId: state.currentUser.id, name: state.currentUser.name } }, ref: 't' + (++wsRef) });
  }
  function startPolling() {
    stopPolling();
    if (!isCloud) return;
    startRealtime();
    state.pollTimer = setInterval(function () { scheduleRefresh(); }, 12000);
  }
  function stopPolling() {
    if (state.pollTimer) { clearInterval(state.pollTimer); state.pollTimer = null; }
    stopRealtime();
  }

  /* ---------------- 登录 ---------------- */
  var UNCONFIGURED_TIP = '正式云端尚未配置：请在 app.js 顶部填写 Supabase Project URL 与 anon public key 后重新部署。';
  function updateModeBadge() {
    $('syncStatus').textContent = isCloud ? '实时同步已连接' : '云端未配置';
    if (!isCloud) {
      $('loginHint').textContent = UNCONFIGURED_TIP;
      $('regHint').textContent = UNCONFIGURED_TIP;
      $('codeHint').textContent = UNCONFIGURED_TIP;
    }
  }
  function updateAdminVisibility() {
    var btn = $('btnOpenAdmin');
    if (btn) btn.classList.toggle('hidden', !isManager());
    var pill = $('adminRolePill');
    if (pill) pill.textContent = isAdmin() ? '主管理员' : (isManager() ? '副管理员' : '仅管理员可见');
    var pubBtn = $('btnPublishGlobalAnnouncement');
    if (pubBtn) pubBtn.classList.toggle('hidden', !can('announcement.publish'));
  }
  function resetToLogin() {
    $('mainView').classList.add('hidden');
    $('loginView').classList.remove('hidden');
    $('loginStepCode').classList.add('hidden');
    $('loginStepPassword').classList.remove('hidden');
    $('loginStepCode').classList.add('hidden');
    $('registerStep').classList.add('hidden');
    $('regDetails').classList.add('hidden');
    $('loginCodeVerify').classList.add('hidden');
    setAuthTab('login');
    $('loginPassword').value = '';
    $('codeInput').value = '';
    state.convReadAt = {};
    state.manualUnread = {};
  }
  function setAuthTab(mode) {
    Array.prototype.forEach.call(document.querySelectorAll('.auth-tab'), function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-auth') === mode);
    });
    $('loginStepPassword').classList.toggle('hidden', mode !== 'login');
    $('loginStepCode').classList.add('hidden');
    $('registerStep').classList.toggle('hidden', mode !== 'register');
    $('loginHint').textContent = isCloud ? '支持邮箱或成员 ID + 密码登录；也可使用邮箱验证码。' : UNCONFIGURED_TIP;
    $('regHint').textContent = isCloud ? '完成邮箱验证后即可创建账号，自动分配唯一成员 ID。' : UNCONFIGURED_TIP;
  }
  function cleanupNoisyNotices() {
    if (!isCloud || !state.currentUser) return;
    var uid0 = encodeURIComponent(state.currentUser.id);
    var conds = NOISY_NOTICE_TYPES.map(function (t) { return 'type=eq.' + encodeURIComponent(t); }).join(',');
    api('/rest/v1/notifications?user_id=eq.' + uid0 + '&or=' + encodeURIComponent('(' + conds + ')'), {
      method: 'DELETE', headers: cloudHeaders()
    }).catch(function () {});
    NOISY_NOTICE_TITLES.forEach(function (title) {
      api('/rest/v1/notifications?user_id=eq.' + uid0 + '&title=eq.' + encodeURIComponent(title), {
        method: 'DELETE', headers: cloudHeaders()
      }).catch(function () {});
    });
    state.notifications = state.notifications.filter(isNoticeImportant);
  }
  function showBanScreenIfNeeded() {
    var el = $('banScreen');
    if (!el || !state.currentUser) return;
    var banned = !!state.currentUser.banned;
    el.classList.toggle('hidden', !banned);
    if (banned) {
      var myBans = state.bans.filter(function (b) { return b.userId === state.currentUser.id; });
      var reason = state.currentUser.banReason || (myBans.length ? myBans[0].reason : '') || '违反社区规范';
      $('banReasonText').textContent = reason;
    }
  }
  function refreshMyBanStatus() {
    if (!isCloud || !state.currentUser) return Promise.resolve();
    return api('/rest/v1/profiles?select=is_banned,ban_reason&id=eq.' + encodeURIComponent(state.currentUser.id), { headers: cloudHeaders() })
      .then(function (rows) {
        state.currentUser.banned = !!(rows && rows[0] && rows[0].is_banned);
        state.currentUser.banReason = (rows && rows[0] && rows[0].ban_reason) || '';
        showBanScreenIfNeeded();
      }).catch(function () {});
  }
  function enterApp() {
    $('loginView').classList.add('hidden');
    $('mainView').classList.remove('hidden');
    refreshSelfAvatarSlots();
    $('settingsEmail').textContent = state.currentUser.email || state.currentUser.name;
    cleanupNoisyNotices();
    state.status = state.currentUser.status || state.status || 'online';
    updateStatusIndicator(); updateAdminVisibility(); updateCoinDisplays();
    renderConversations(); renderDepartments(); renderMembers('全部联系人');
    renderProjects(); renderTodos(); renderNotices(); renderAnnouncementFeed();
    renderShop(); renderMoments(); renderTeams(); renderSettingsPane();
    if (isManager()) renderAdmin();
    renderChat(); updateBadges(); checkNewAdminPending(); updateModeBadge(); startPolling();
    if (!state.activeConv && state.conversations.length) {
      var lobby = state.conversations.find(function (c) { return c.id === LOBBY_ID; }) || state.conversations[0];
      selectConversation(lobby.id);
    }
    showBanScreenIfNeeded();
    refreshMyBanStatus();
    checkVersionAnnouncementPopup();
    runDailyMessageCleanup();
    autoSyncCcwDonation({ silent: true });
  }
  /* 版本更新公告提醒：当日查看一次即不再弹；当日累计弹出 3 次也不再弹 */
  function announcementPopupStats() {
    var day = todayDateKey();
    var s = readJson('tf_ann_popup_v21', {});
    if (s.date !== day) s = { date: day, shown: 0, viewedId: '' };
    return s;
  }
  function saveAnnouncementPopupStats(s) { writeJson('tf_ann_popup_v21', s); }
  function checkVersionAnnouncementPopup() {
    var latest = state.globalAnnouncements.slice().sort(function (a, b) {
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    })[0];
    if (!latest || !latest.id) return;
    var s = announcementPopupStats();
    if (s.viewedId === latest.id || s.shown >= 3) return;
    s.shown += 1; saveAnnouncementPopupStats(s);
    var toast = document.createElement('div');
    toast.className = 'toast-card ann-reminder';
    toast.innerHTML = '<div class="toast-icon">' + ico('megaphone') + '</div>' +
      '<div class="toast-body"><div class="toast-title">新公告提醒</div>' +
      '<div class="toast-text">' + escapeHtml(latest.title || '版本更新公告') + ' · ' + escapeHtml(announcementPlainOf(latest.content || '').slice(0, 46)) + '</div></div>' +
      '<div class="toast-actions"><button type="button" class="primary-btn" data-open-ann="1">查看公告</button>' +
      '<button type="button" class="ghost-btn" data-later-ann="1">稍后</button></div>' +
      '<button type="button" class="icon-btn toast-close" title="关闭"><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>';
    $('toastStack').appendChild(toast);
    var close = function () { if (toast.parentNode) toast.parentNode.removeChild(toast); };
    toast.querySelector('[data-open-ann]').addEventListener('click', function () {
      s.viewedId = latest.id; saveAnnouncementPopupStats(s);
      close(); setNav('announcements');
      if (latest.urgent && !isAnnouncementAcked(latest)) ackGlobalAnnouncement(latest.id);
    });
    toast.querySelector('[data-later-ann]').addEventListener('click', close);
    var annX = toast.querySelector('.toast-close'); if (annX) annX.addEventListener('click', close);
    setTimeout(close, 9000);
  }
  /* 消息保留 90 天：主管理员每天首次进入时自动触发一次云端清理 */
  function runDailyMessageCleanup() {
    if (!isAdmin() || !isCloud) return;
    var key = 'tf_msg_cleanup_' + todayDateKey();
    if (readJson(key, false)) return;
    writeJson(key, true);
    api('/rest/v1/rpc/cleanup_old_messages', {
      method: 'POST', headers: cloudHeaders(), body: JSON.stringify({ p_days: 90 })
    }).catch(function () {});
  }
  // 会话未读按「持久化已读时间」计算：打开过的会话在重新登录后也不会重新出现红点
  function unreadMessagesInConv(conv, msgs, lastReadAt) {
    if (!conv || !state.currentUser) return 0;
    var me = state.currentUser.id;
    var t = lastReadAt ? Date.parse(lastReadAt) : 0;
    if (!isFinite(t)) t = 0;
    var count = (msgs || []).filter(function (m) {
      if (!m || m.kind === 'system' || !m.sender || m.sender === me) return false;
      if (!t) return true;
      var mt = m.createdAt ? Date.parse(m.createdAt) : 0;
      return !isFinite(mt) || mt > t;
    }).length;
    if (state.manualUnread && state.manualUnread[conv.id]) return Math.max(1, count);
    return count;
  }
  function markConvRead(convId, lastReadAt) {
    if (!isCloud || !state.currentUser || !convId) return;
    if (state.manualUnread) delete state.manualUnread[convId];
    var msgs = state.messages[convId] || state.assistantMessages[convId] || [];
    var last = msgs.length ? (msgs[msgs.length - 1].createdAt || '') : '';
    var at = lastReadAt || last || new Date().toISOString();
    if (state.convReadAt[convId] && Date.parse(state.convReadAt[convId]) >= Date.parse(at)) return;
    state.convReadAt[convId] = at;
    api('/rest/v1/rpc/mark_conversation_read', {
      method: 'POST', headers: cloudHeaders(),
      body: JSON.stringify({ p_conversation_id: convId, p_last_read_at: at })
    }).catch(function () {});
  }
  function updateBadges() {
    var unreadConv = state.conversations.filter(function (c) { return !c.muted && c.unread > 0; }).length;
    var unreadNotice = state.notifications.filter(function (n) { return !n.read; }).length;
    var urgentNotice = state.notifications.filter(function (n) { return !n.read && n.urgent; }).length;
    var pendingAnn = state.globalAnnouncements.filter(function (a) {
      return a.urgent && ((a.ackedBy || []).indexOf(state.currentUser && state.currentUser.id) < 0) &&
        state.announcementAcks.indexOf(a.id) < 0;
    }).length;
    var pending = adminPendingCounts();
    var pendingAdmin = Object.keys(pending).reduce(function (s, k) { return s + (pending[k] || 0); }, 0);
    var pendingFriends = state.friendships.filter(function (f) {
      return f.status === 'pending' && f.addresseeId === (state.currentUser && state.currentUser.id);
    }).length;
    setBadge('railChatBadge', unreadConv, false);
    setBadge('railContactsBadge', pendingFriends, true);
    setBadge('railNoticeBadge', pendingAnn, true);
    setBadge('railUnreadBadge', urgentNotice || unreadNotice, urgentNotice > 0);
    setBadge('railAdminBadge', pendingAdmin, true);
    Array.prototype.forEach.call(document.querySelectorAll('[data-atabbadge]'), function (el) {
      var n = pending[el.getAttribute('data-atabbadge')] || 0;
      el.textContent = n > 99 ? '99+' : String(n);
      el.classList.toggle('hidden', n < 1);
      el.classList.toggle('urgent', n > 0 && el.getAttribute('data-atabbadge') !== 'assistant');
    });
    setRailAlert('chat', unreadConv);
    setRailAlert('announcements', pendingAnn);
    setRailAlert('notices', urgentNotice || unreadNotice);
    setRailAlert('admin', pendingAdmin);
  }
  function adminPendingCounts() {
    if (!isManager()) return {};
    var counts = {
      reports: can('report.handle')
        ? state.reports.filter(function (r) { return r.status !== 'resolved'; }).length +
          state.feedbacks.filter(function (f) { return f.type === 'appeal' && f.status === 'open'; }).length : 0,
      feedbacks: can('report.handle') ? state.feedbacks.filter(function (f) { return f.type !== 'appeal' && f.status === 'open' && !f.seenAt; }).length : 0,
      teams: can('team.approve') ? state.teams.filter(function (t) { return t.status === 'pending' || t.status === 'on_hold'; }).length : 0,
      ccw: can('ccw.approve') ? state.ccwVerifications.filter(function (v) { return v.status === 'pending'; }).length : 0,
      assistant: can('assistant.reply') ? state.assistantConvs.reduce(function (sum, c) {
        return sum + unreadMessagesInConv(c, state.assistantMessages[c.id] || [], state.convReadAt[c.id]);
      }, 0) : 0
    };
    return counts;
  }
  function adminPendingSnapshot() {
    var snap = { reports: [], feedbacks: [], teams: [], ccw: [] };
    state.reports.forEach(function (r) { if (r.status !== 'resolved') snap.reports.push(r.id); });
    state.feedbacks.forEach(function (f) {
      if (f.status !== 'open') return;
      if (f.type === 'appeal') snap.reports.push(f.id);
      else if (!f.seenAt) snap.feedbacks.push(f.id);
    });
    state.teams.forEach(function (t) { if (t.status === 'pending' || t.status === 'on_hold') snap.teams.push(t.id); });
    state.ccwVerifications.forEach(function (v) { if (v.status === 'pending') snap.ccw.push(v.id); });
    return snap;
  }
  function checkNewAdminPending() {
    if (!isManager()) { state.adminPendingSeen = null; return; }
    var now = adminPendingSnapshot();
    var before = state.adminPendingSeen;
    state.adminPendingSeen = now;
    if (!before) return;
    var added = 0;
    Object.keys(now).forEach(function (k) {
      now[k].forEach(function (id) { if (before[k] && before[k].indexOf(id) < 0) added++; });
    });
    if (!added) return;
    showAlert('管理后台新增待受理', '有 ' + added + ' 条新的举报 / 团队 / 反馈 / 投币核验等待处理，后台入口已亮起红色提醒。',
      { tone: 'danger', actionLabel: '打开管理后台', onAction: function () { setNav('admin'); } });
  }
  function setRailAlert(nav, count) {
    var btn = document.querySelector('.rail-btn[data-nav="' + nav + '"]');
    if (btn) btn.classList.toggle('has-alert', count > 0);
  }
  function setBadge(id, count, urgent) {
    var el = $(id);
    if (!el) return;
    el.textContent = count > 99 ? '99+' : String(count);
    el.classList.toggle('hidden', count < 1);
    el.classList.toggle('urgent', !!urgent);
  }
  function ensureSelfInMembers() {
    if (!state.currentUser) return;
    var exists = state.members.some(function (m) { return m.id === state.currentUser.id; });
    if (!exists) { state.members.push(state.currentUser);  }
  }
  Array.prototype.forEach.call(document.querySelectorAll('.auth-tab'), function (btn) {
    btn.addEventListener('click', function () { setAuthTab(btn.getAttribute('data-auth')); });
  });
  $('btnSwitchCodeLogin').addEventListener('click', function () {
    $('loginStepPassword').classList.add('hidden'); $('loginStepCode').classList.remove('hidden');
    $('loginCodeEmail').value = $('loginEmail').value;
    $('loginHint').textContent = '';
  });
  $('btnBackPasswordLogin').addEventListener('click', function () {
    $('loginStepCode').classList.add('hidden'); $('loginStepPassword').classList.remove('hidden');
  });
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  // 密码登录（Supabase Auth）
  $('btnLoginPassword').addEventListener('click', function () {
    if (!isCloud) { $('loginHint').textContent = UNCONFIGURED_TIP; return; }
    if (!ensureTermsAgreed('loginHint')) return;
    var account = $('loginEmail').value.trim();
    var password = $('loginPassword').value;
    if ((!validEmail(account) && !isMemberCode(account)) || !password) { $('loginHint').textContent = '请填写邮箱或成员 ID，以及密码。'; return; }
    $('loginHint').textContent = '正在登录…';
    cloudResolveLoginAccount(account).then(function (email) {
      return cloudSignInPassword(email, password);
    }).then(cloudBootstrap).then(function () {
      return cloudRecordTerms();
    }).then(function () {
      ensureSelfInMembers(); enterApp();
    }).catch(function (err) { $('loginHint').textContent = '登录失败：' + err.message; });
  });
  $('loginPassword').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('btnLoginPassword').click(); });

  // 验证码登录（真实邮件 OTP，支持邮箱或成员 ID）
  $('btnSendLoginCode').addEventListener('click', function () {
    if (!isCloud) { $('codeHint').textContent = UNCONFIGURED_TIP; return; }
    if (!ensureTermsAgreed('codeHint')) return;
    var account = $('loginCodeEmail').value.trim();
    if (!validEmail(account) && !isMemberCode(account)) { $('codeHint').textContent = '请输入有效的邮箱或成员 ID。'; return; }
    var btn = $('btnSendLoginCode'); btn.disabled = true; btn.textContent = '发送中…';
    cloudResolveLoginAccount(account).then(function (email) {
      return cloudSendCode(email).then(function () { return email; });
    }).then(function (email) {
      btn.disabled = false; btn.textContent = '发送验证码';
      $('sentEmailLabel').textContent = email;
      $('loginCodeVerify').classList.remove('hidden');
      $('codeHint').textContent = '请查收邮件（含垃圾箱），输入其中的数字验证码。';
      $('codeInput').focus();
    }).catch(function (err) {
      btn.disabled = false; btn.textContent = '发送验证码'; $('codeHint').textContent = '发送失败：' + err.message;
    });
  });
  $('btnChangeEmail').addEventListener('click', function () {
    $('loginCodeVerify').classList.add('hidden'); $('loginCodeEmail').focus();
  });
  $('btnVerifyCode').addEventListener('click', function () {
    if (!isCloud) { $('codeHint').textContent = UNCONFIGURED_TIP; return; }
    if (!ensureTermsAgreed('codeHint')) return;
    var code = $('codeInput').value.trim();
    if (!/^\d{4,10}$/.test(code)) { $('codeHint').textContent = '请输入邮件中的数字验证码。'; return; }
    var email = $('sentEmailLabel').textContent.toLowerCase();
    $('btnVerifyCode').disabled = true;
    cloudVerifyCode(email, code).then(function (user) {
      $('btnVerifyCode').disabled = false;
      return cloudBootstrap(user);
    }).then(function () { return cloudRecordTerms(); }).then(function () {
      ensureSelfInMembers(); enterApp();
    }).catch(function (err) {
      $('btnVerifyCode').disabled = false; $('codeHint').textContent = '验证失败：' + err.message;
    });
  });
  $('codeInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('btnVerifyCode').click(); });
  $('loginCodeEmail').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('btnSendLoginCode').click(); });

  // 注册：真实邮箱验证码 + 昵称 + 密码
  var regSentEmail = '';
  $('btnSendRegCode').addEventListener('click', function () {
    if (!isCloud) { $('regHint').textContent = UNCONFIGURED_TIP; return; }
    if (!ensureTermsAgreed('regHint')) return;
    var email = $('regEmail').value.trim().toLowerCase();
    if (!validEmail(email)) { $('regHint').textContent = '请输入有效的邮箱地址。'; return; }
    var btn = $('btnSendRegCode'); btn.disabled = true; btn.textContent = '发送中…';
    cloudSendCode(email).then(function () {
      btn.disabled = false; btn.textContent = '发送验证码';
      regSentEmail = email; $('regSentEmail').textContent = email;
      $('regDetails').classList.remove('hidden');
      $('regHint').textContent = '请查收邮件（含垃圾箱），填写验证码、昵称和密码。';
      $('regCode').focus();
    }).catch(function (err) {
      btn.disabled = false; btn.textContent = '发送验证码'; $('regHint').textContent = '发送失败：' + err.message;
    });
  });
  $('btnChangeRegEmail').addEventListener('click', function () {
    $('regDetails').classList.add('hidden'); $('regEmail').focus();
  });
  $('btnConfirmRegister').addEventListener('click', function () {
    if (!isCloud) { $('regHint').textContent = UNCONFIGURED_TIP; return; }
    if (!ensureTermsAgreed('regHint')) return;
    var code = $('regCode').value.trim();
    var name = $('regName').value.trim();
    var pass = $('regPassword').value;
    var pass2 = $('regPassword2').value;
    if (!/^\d{4,10}$/.test(code)) { $('regHint').textContent = '请输入邮件中的数字验证码。'; return; }
    if (!name) { $('regHint').textContent = '请填写昵称。'; return; }
    if (pass.length < 6) { $('regHint').textContent = '密码至少 6 位。'; return; }
    if (pass !== pass2) { $('regHint').textContent = '两次输入的密码不一致。'; return; }
    var button = $('btnConfirmRegister'); button.disabled = true; button.textContent = '创建中…';
    cloudVerifyCode(regSentEmail, code)
      .then(function (user) { return cloudSetPassword(pass).then(function () { return cloudBootstrap(user, { displayName: name }); }); })
      .then(function () { return cloudRecordTerms(); })
      .then(function () { button.disabled = false; button.textContent = '创建账号并进入'; ensureSelfInMembers(); enterApp(); })
      .catch(function (err) { button.disabled = false; button.textContent = '创建账号并进入'; $('regHint').textContent = '注册失败：' + err.message; });
  });
  $('btnViewTerms').addEventListener('click', function () { $('termsModal').classList.remove('hidden'); });
  $('btnAcceptTerms').addEventListener('click', function () {
    $('agreeTerms').checked = true;
    $('termsModal').classList.add('hidden');
    ['loginHint', 'codeHint', 'regHint'].forEach(function (id) {
      if ($(id) && /协议/.test($(id).textContent)) $(id).textContent = '';
    });
  });
  $('btnAboutTerms').addEventListener('click', function () { $('termsModal').classList.remove('hidden'); });
  $('btnLogout').addEventListener('click', function () {
    session = null; localStorage.removeItem(SESSION_KEY);
    state.currentUser = null; state.activeConv = null; state.adminPendingSeen = null; stopPolling();
    $('typingIndicator').classList.add('hidden'); resetToLogin();
  });
  $('btnEditProfile').addEventListener('click', function () {
    $('profileCodeDisplay').textContent = state.currentUser.code || '—';
    state.pendingAvatarUrl = state.currentUser.avatarUrl || '';
    $('profileAvatarHint').textContent = state.pendingAvatarUrl ? '已上传头像，点击可更换' : 'JPG / PNG，≤ 5 MB';
    setTeamAvatarSlot('profileAvatarPreview', state.pendingAvatarUrl, state.currentUser.color, state.currentUser.name);
    $('profileNameInput').value = state.currentUser.name || '';
    $('profileGroupInput').value = state.currentUser.group || '';
    $('profileBioInput').value = state.currentUser.bio || '';
    $('profileStatusSelect').value = state.currentUser.status || state.status || 'online';
    $('profileModal').classList.remove('hidden'); $('profileNameInput').focus();
  });
  $('btnUploadProfileAvatar').addEventListener('click', function () { $('profileAvatarInput').click(); });
  $('profileAvatarInput').addEventListener('change', function () {
    var file = this.files && this.files[0];
    this.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type || '')) { showAlert('提示', '请选择图片文件', { tone: 'warn' }); return; }
    if (file.size > 5 * 1024 * 1024) { showAlert('提示', '图片不能超过 5 MB', { tone: 'warn' }); return; }
    var preview = URL.createObjectURL(file);
    state.teamImageCache[preview] = { u: preview, t: Date.now() };
    $('profileAvatarHint').textContent = '上传中…';
    uploadTeamImage(file).then(function (path) {
      if (!path) { $('profileAvatarHint').textContent = '上传失败，请重试'; return; }
      state.pendingAvatarUrl = path;
      state.teamImageCache[path] = { u: preview, t: Date.now() };
      setTeamAvatarSlot('profileAvatarPreview', path, state.currentUser.color, $('profileNameInput').value.trim() || 'T');
      $('profileAvatarHint').textContent = '已上传头像，保存后生效';
    }).catch(function (err) { $('profileAvatarHint').textContent = '上传失败：' + err.message; });
  });
  $('btnCancelContactGroup').addEventListener('click', function () { $('contactGroupModal').classList.add('hidden'); });
  $('btnConfirmContactGroup').addEventListener('click', function () {
    var id = state.contactGroupTarget;
    if (id) setContactGroup(id, $('contactGroupNameInput').value);
    $('contactGroupModal').classList.add('hidden');
  });
  $('btnCloseProfile').addEventListener('click', function () { $('profileModal').classList.add('hidden'); });
  $('btnCancelProfile').addEventListener('click', function () { $('profileModal').classList.add('hidden'); });
  $('btnConfirmProfile').addEventListener('click', function () {
    var name = $('profileNameInput').value.trim();
    if (!name) return;
    state.currentUser.name = name;
    state.currentUser.group = $('profileGroupInput').value.trim() || '未分组';
    state.currentUser.bio = $('profileBioInput').value.trim();
    state.currentUser.status = $('profileStatusSelect').value;
    state.currentUser.avatarUrl = state.pendingAvatarUrl || '';
    state.status = state.currentUser.status;
    var idx = state.members.findIndex(function (m) { return m.id === state.currentUser.id; });
    if (idx >= 0) state.members[idx] = Object.assign({}, state.currentUser);
    else state.members.push(Object.assign({}, state.currentUser));
    if (isCloud) cloudUpsert('profiles', profileRow(state.currentUser)).catch(function () {});
    $('profileModal').classList.add('hidden');
    setTeamAvatarSlot('railAvatar', state.currentUser.avatarUrl, state.currentUser.color, name);
    updateStatusIndicator();
    refreshDepartments();  renderDepartments(); renderMembers(state.activeDept); renderConversations(); renderChat();
    if (!$('pageSettings').classList.contains('hidden')) renderSettingsPane();
  });

  /* ---------------- 成员与分组 ---------------- */
  function memberById(id) {
    return state.members.find(function (m) { return m.id === id; }) || { id: id, name: '用户', color: '#8f959e', group: '未分组', bio: '' };
  }
  function avatarHtml(m, round, extraCls) {
    if (m && m.assistantSeat) {
      return '<span class="avatar' + (round ? ' round' : '') + ' assistant-avatar' + (extraCls ? ' ' + extraCls : '') + '" title="' + escapeHtml(ASSISTANT_NAME) + '">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="2.8" y="12.5" width="3.6" height="6" rx="1.6"/><rect x="17.6" y="12.5" width="3.6" height="6" rx="1.6"/><path d="M19.4 18.5c0 1.5-1.6 2.5-4 2.5h-1.6"/></svg></span>';
    }
    var imgUrl = m && m.avatarUrl ? cloudImageUrl(m.avatarUrl) : '';
    return '<span class="avatar' + (round ? ' round' : '') + (extraCls ? ' ' + extraCls : '') + '" data-avatar-id="' + escapeHtml(m && m.id ? m.id : '') + '" style="background:' + escapeHtml((m && m.color) || '#3370ff') + '">' +
      escapeHtml(((m && m.name) || '?').slice(0, 1)) +
      (imgUrl ? '<img class="avatar-img" src="' + escapeHtml(imgUrl) + '" alt="" onerror="this.remove()" />' : '') + '</span>';
  }
  function friendMemberList() {
    var ids = friendIds();
    return state.members.filter(function (m) { return ids.indexOf(m.id) >= 0; });
  }
  // 通讯录分组是每个人自己的私人标签，只存在自己的 contact_groups 中，其他成员看不到
  function contactGroupOf(memberId) {
    var me = state.currentUser && state.currentUser.id;
    if (!me || !memberId) return '未分组';
    var map = state.contactGroups[me] || {};
    return map[memberId] || '未分组';
  }
  function setContactGroup(memberId, name) {
    var me = state.currentUser && state.currentUser.id;
    if (!me || !memberId) return;
    var val = (name || '').trim() || '未分组';
    if (!state.contactGroups[me]) state.contactGroups[me] = {};
    state.contactGroups[me][memberId] = val;
    state.members.forEach(function (m) { if (m.id === memberId) m.contactGroup = val; });
    if (isCloud) cloudUpsert('contact_groups', { owner_id: me, member_id: memberId, group_name: val }).catch(function () {});
    renderDepartments(); renderMembers(state.activeDept); renderConversations(); renderChat();
    if (!$('pageSettings').classList.contains('hidden')) renderSettingsPane();
  }
  function refreshDepartments() {
    var names = ['__friends', '__new', '__blocked'];
    state.members.forEach(function (m) { m.contactGroup = contactGroupOf(m.id); });
    friendMemberList().forEach(function (m) { var d = m.contactGroup || '未分组'; if (names.indexOf(d) < 0) names.push(d); });
    state.departments = names;
  }
  function renderDepartments() {
    refreshDepartments();
    if (state.departments.indexOf(state.activeDept) < 0) state.activeDept = '__friends';
    var me = state.currentUser && state.currentUser.id;
    var counts = {
      '__friends': friendIds().length,
      '__new': state.friendships.filter(function (f) { return f.status === 'pending' && f.addresseeId === me; }).length,
      '__blocked': state.blocks.filter(function (b) { return b.blockerId === me; }).length
    };
    var labels = { '__friends': '我的好友', '__new': '新的好友', '__blocked': '屏蔽的人' };
    var icons = { '__friends': 'users', '__new': 'star', '__blocked': 'mute' };
    $('departmentList').innerHTML = state.departments.map(function (d) {
      var count = counts[d] !== undefined ? counts[d] : friendMemberList().filter(function (m) { return (m.contactGroup || '未分组') === d; }).length;
      return '<button type="button" class="dept-item' + (state.activeDept === d ? ' active' : '') + (d === '__new' && count ? ' has-alert' : '') + '" data-dept="' + escapeHtml(d) + '"><span>' +
        (labels[d] ? ico(icons[d]) + ' ' + labels[d] : escapeHtml(d)) + '</span><span>' + count + '</span></button>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('.dept-item'), function (btn) {
      btn.addEventListener('click', function () {
        state.activeDept = btn.getAttribute('data-dept');
        $('contactSearch').value = '';
        renderDepartments(); renderMembers(state.activeDept);
      });
    });
  }
  function callRpc(name, body, okTitle, okBody, onDone) {
    return api('/rest/v1/rpc/' + name, { method: 'POST', headers: cloudHeaders(), body: JSON.stringify(body || {}) })
      .then(function (res) {
        if (okTitle) showToast(okTitle, okBody || '');
        if (onDone) onDone(res);
        scheduleRefresh();
        return res;
      }).catch(function (err) {
        var msg = String(err && err.message || err);
        var isLimit = msg.indexOf('URGE_DAILY_LIMIT') >= 0;
        if (isLimit) msg = '你今天在该群已用满 ' + URGE_DAILY_LIMIT + ' 次强提醒（含 @全体成员与强提醒群公告），请明天再试。';
        showAlert(isLimit ? '强提醒已达上限' : '操作失败', msg, { tone: isLimit ? 'warn' : 'danger' });
        return null;
      });
  }
  function memberByKey(key) {
    var k = String(key || '');
    return state.members.find(function (m) {
      return m.id === k || m.code === k || (m.email && m.email.toLowerCase() === k.toLowerCase());
    });
  }
  // 好友达成后：本地同步把临时会话转正，移除临时说明并只显示「已添加好友」
  function promoteTempConversationsFor(otherId) {
    if (!otherId || !state.currentUser) return;
    var me = state.currentUser.id;
    state.conversations.forEach(function (c) {
      if (!c.isTemp || c.type !== 'direct' || c.memberIds.indexOf(otherId) < 0 || c.memberIds.indexOf(me) < 0) return;
      c.isTemp = false; c.desc = '';
      var list = (state.messages[c.id] || []).filter(function (m) {
        return !(m.kind === 'system' && m.meta && m.meta.system_event === 'conversation.temp_created');
      });
      if (!list.some(function (m) { return m.kind === 'system' && m.meta && m.meta.system_event === 'friend.accepted'; })) {
        list.push({ id: uid(), sender: me, text: '已添加好友', kind: 'system',
          meta: { system_event: 'friend.accepted' }, time: nowLabel(), createdAt: new Date().toISOString() });
      }
      state.messages[c.id] = list;
    });
    renderConversations(); renderChat(); updateBadges();
  }
  function sendFriendRequestTo(key, note) {
    return callRpc('send_friend_request', { p_code: key, p_note: note || '' }, '', '', function (res) {
      var msg = { sent: '好友申请已发送，等待对方通过', accepted: '双方已互发申请，自动成为好友', already: '你们已经是好友了', pending: '已发送过申请，请等待对方通过' }[res] || '好友申请已处理';
      if (res === 'accepted') {
        var target = memberByKey(key);
        if (target) promoteTempConversationsFor(target.id);
      }
      showToast('好友申请', msg);
    });
  }
  function openTempChat(id) {
    var m = memberById(id);
    var existing = state.conversations.find(function (c) {
      return c.isTemp && c.type === 'direct' && c.memberIds.indexOf(id) >= 0 && c.memberIds.indexOf(state.currentUser.id) >= 0;
    });
    if (existing) { setNav('chat'); selectConversation(existing.id); return; }
    callRpc('create_temp_conversation', { p_code: m.code || m.email }, '临时对话已创建', '临时对话不会自动成为好友', function (cid) {
      if (!cid) return;
      var conv = { id: cid, name: m.name, type: 'direct', memberIds: [state.currentUser.id, id], ownerId: state.currentUser.id,
        isTemp: true, pinned: false, muted: false, slowMode: false, announcement: '', announcementUrgent: false, announcementPinned: false,
        announcementAck: [], unread: 0, desc: '临时对话 · 不自动成为好友', allowInvite: true, muteAll: false,
        inviteConfirm: false, memberRoles: {}, memberMute: {}, memberTitles: {} };
      state.conversations.unshift(conv); state.messages[cid] = [];
      cloudLoadMessages(conv).then(function () { setNav('chat'); selectConversation(cid); })
        .catch(function () { setNav('chat'); selectConversation(cid); });
    });
  }
  function bindContactActions(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-cact]'), function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var act = btn.getAttribute('data-cact'), id = btn.getAttribute('data-id'), m = memberById(id);
        if (act === 'fav') { toggleFavorite(id); return; }
        if (act === 'group') {
          state.contactGroupTarget = id;
          $('contactGroupTarget').textContent = '为「' + m.name + '」设置分组';
          $('contactGroupNameInput').value = contactGroupOf(id);
          $('contactGroupModal').classList.remove('hidden');
          $('contactGroupNameInput').focus();
          return;
        }
        if (act === 'profile') { openProfileView(id); return; }
        if (act === 'temp') { openTempChat(id); return; }
        if (act === 'add') { sendFriendRequestTo(m.code || m.email, ''); return; }
        if (act === 'accept') {
          var fr = state.friendships.find(function (x) { return x.id === id; });
          var fromId = fr ? fr.requesterId : '';
          var fromName = fromId ? memberById(fromId).name : m.name;
          callRpc('respond_friend_request', { p_id: id, p_accept: true }, '已添加好友', fromName + ' 已加入「我的好友」', function () {
            promoteTempConversationsFor(fromId);
          });
          return;
        }
        if (act === 'decline') { callRpc('respond_friend_request', { p_id: id, p_accept: false }, '已拒绝申请', '', function () { renderMembers(state.activeDept); }); return; }
        if (act === 'cancel') { callRpc('cancel_friend_request', { p_id: id }, '已撤销申请', '', function () { renderMembers(state.activeDept); }); return; }
        if (act === 'remove') {
          askConfirm('移除好友', '确定将 ' + m.name + ' 从「我的好友」中移除？移除后需重新申请才能加回。', { tone: 'danger' }).then(function (ok) {
            if (ok) callRpc('remove_friend', { p_code: m.code || m.email }, '已移除好友', m.name);
          });
          return;
        }
        if (act === 'block') {
          askConfirm('屏蔽成员', '屏蔽后 ' + m.name + ' 无法给你发私信，其群内消息也会折叠；同时会解除好友关系。', { tone: 'danger' }).then(function (ok) {
            if (ok) callRpc('block_member', { p_code: m.code || m.email }, '已屏蔽', m.name + ' 已加入「屏蔽的人」', function () { renderConversations(); });
          });
          return;
        }
        if (act === 'unblock') { callRpc('unblock_member', { p_code: m.code || m.email }, '已解除屏蔽', m.name + ' 可再次联系你'); return; }
      });
    });
  }
  function renderNewFriends(q) {
    var me = state.currentUser && state.currentUser.id;
    var incoming = state.friendships.filter(function (f) {
      return f.status === 'pending' && f.addresseeId === me;
    }).filter(function (f) {
      var m = memberById(f.requesterId);
      return !q || ((m.name || '') + (m.code || '') + (f.note || '')).toLowerCase().indexOf(q) >= 0;
    });
    var outgoing = state.friendships.filter(function (f) {
      return f.status === 'pending' && f.requesterId === me;
    });
    $('departmentTitle').textContent = '新的好友';
    $('departmentCount').textContent = incoming.length + ' 条待处理申请';
    var html = '<div class="contact-tool-card"><div class="contact-tool-head"><strong>添加新的好友</strong><span>需对方通过后才成为好友</span></div>' +
      '<div class="inline-input"><input type="text" id="addFriendKey" class="text-input" maxlength="80" placeholder="成员 ID（如 A0002）或注册邮箱" />' +
      '<input type="text" id="addFriendNote" class="text-input" maxlength="80" placeholder="验证消息（选填）" />' +
      '<button type="button" class="primary-btn" id="btnSendFriendReq">发送申请</button></div>' +
      '<p class="hint" id="addFriendHint">同群成员不会自动成为好友；你也可以在对方个人名片中发送好友申请或发起临时对话。</p></div>';
    html += '<div class="contact-sub-title">收到的申请（' + incoming.length + '）</div>';
    html += incoming.length ? incoming.map(function (f) {
      var m = memberById(f.requesterId);
      return '<div class="member-card req-card">' + avatarWithStatus(m, true) +
        '<div style="min-width:0;flex:1"><div class="member-name">' + escapeHtml(m.name) + (m.code ? ' <span class="member-code">' + escapeHtml(m.code) + '</span>' : '') + '</div>' +
        '<div class="member-meta">' + (f.note ? '验证消息：' + escapeHtml(f.note) : '申请添加你为好友') + ' · ' + escapeHtml(formatCloudTime(f.createdAt)) + '</div></div>' +
        '<span class="contact-card-actions"><button type="button" class="hm-mini-btn" data-cact="profile" data-id="' + escapeHtml(m.id) + '">名片</button>' +
        '<button type="button" class="hm-mini-btn primary" data-cact="accept" data-id="' + escapeHtml(f.id) + '">同意</button>' +
        '<button type="button" class="hm-mini-btn" data-cact="decline" data-id="' + escapeHtml(f.id) + '">拒绝</button></span></div>';
    }).join('') : '<div class="contact-empty-line">暂无收到的好友申请</div>';
    html += '<div class="contact-sub-title">已发出的申请（' + outgoing.length + '）</div>';
    html += outgoing.length ? outgoing.map(function (f) {
      var m = memberById(f.addresseeId);
      return '<div class="member-card req-card">' + avatarWithStatus(m, true) +
        '<div style="min-width:0;flex:1"><div class="member-name">' + escapeHtml(m.name) + (m.code ? ' <span class="member-code">' + escapeHtml(m.code) + '</span>' : '') + '</div>' +
        '<div class="member-meta">等待对方通过 · ' + escapeHtml(formatCloudTime(f.createdAt)) + '</div></div>' +
        '<span class="contact-card-actions"><span class="tag-badge">待通过</span>' +
        '<button type="button" class="hm-mini-btn" data-cact="cancel" data-id="' + escapeHtml(f.id) + '">撤销</button></span></div>';
    }).join('') : '<div class="contact-empty-line">暂无已发出的好友申请</div>';
    $('memberGrid').innerHTML = html;
    var sendBtn = $('btnSendFriendReq');
    if (sendBtn) sendBtn.addEventListener('click', function () {
      var key = ($('addFriendKey').value || '').trim();
      if (!key) { $('addFriendHint').textContent = '请填写对方成员 ID 或注册邮箱。'; return; }
      sendFriendRequestTo(key, ($('addFriendNote').value || '').trim()).then(function (res) {
        if (res) { $('addFriendKey').value = ''; $('addFriendNote').value = ''; $('addFriendHint').textContent = '申请已处理，可在下方「已发出的申请」查看状态。'; }
      });
    });
    bindContactActions($('memberGrid'));
  }
  function renderBlocked(q) {
    var me = state.currentUser && state.currentUser.id;
    var list = state.blocks.filter(function (b) { return b.blockerId === me; }).filter(function (b) {
      var m = memberById(b.blockedId);
      return !q || ((m.name || '') + (m.code || '')).toLowerCase().indexOf(q) >= 0;
    });
    $('departmentTitle').textContent = '屏蔽的人';
    $('departmentCount').textContent = list.length + ' 位已屏蔽成员';
    $('memberGrid').innerHTML = (list.length ? list.map(function (b) {
      var m = memberById(b.blockedId);
      return '<div class="member-card req-card">' + avatarWithStatus(m, true) +
        '<div style="min-width:0;flex:1"><div class="member-name">' + escapeHtml(m.name) + (m.code ? ' <span class="member-code">' + escapeHtml(m.code) + '</span>' : '') + '</div>' +
        '<div class="member-meta">已屏蔽 · ' + escapeHtml(formatCloudTime(b.createdAt)) + '</div></div>' +
        '<span class="contact-card-actions"><button type="button" class="hm-mini-btn" data-cact="unblock" data-id="' + escapeHtml(m.id) + '">解除屏蔽</button></span></div>';
    }).join('') : '<div class="empty-state" style="grid-column:1/-1"><div class="empty-illustration">' + ico('mute') + '</div><h4>没有屏蔽任何人</h4><p>可在临时会话右上角「屏蔽」、成员名片或好友卡片中屏蔽对方；屏蔽后对方无法给你发私信，群内消息会折叠显示。</p></div>');
    bindContactActions($('memberGrid'));
  }
  function renderMembers(dept, query) {
    var q = (query || $('contactSearch').value || '').trim().toLowerCase();
    if (state.activeDept === '__new') { renderNewFriends(q); return; }
    if (state.activeDept === '__blocked') { renderBlocked(q); return; }
    var section = state.activeDept === '__friends' ? null : state.activeDept;
    var list = friendMemberList().filter(function (m) {
      if (q) return ((m.name || '') + (m.code || '') + (m.contactGroup || '') + (m.bio || '') + (canSeeMemberEmail(m) ? (m.email || '') : '')).toLowerCase().indexOf(q) >= 0;
      return !section || (m.contactGroup || '未分组') === section;
    });
    $('departmentTitle').textContent = q ? '好友搜索结果' : (section || '我的好友');
    $('departmentCount').textContent = list.length + ' 位好友';
    $('memberGrid').innerHTML = list.length
      ? list.map(function (m) {
          var fav = isFavorite(m.id);
          return '<div class="member-card" data-id="' + escapeHtml(m.id) + '">' + avatarWithStatus(m, true) +
            '<div style="min-width:0;flex:1"><div class="member-name">' + escapeHtml(m.name) + (m.code ? ' <span class="member-code">' + escapeHtml(m.code) + '</span>' : '') + '</div>' +
            '<div class="member-meta">' + escapeHtml('我的分组：' + (m.contactGroup || '未分组') + (m.bio ? ' · ' + m.bio : '')) + '</div></div>' +
            '<span class="contact-card-actions">' +
            '<button type="button" class="fav-toggle' + (fav ? ' on' : '') + '" data-cact="fav" data-id="' + escapeHtml(m.id) + '" title="' + (fav ? '取消特别关心' : '设为特别关心') + '">' + ico('star') + '</button>' +
            '<button type="button" class="hm-mini-btn" data-cact="group" data-id="' + escapeHtml(m.id) + '">分组</button>' +
            '<button type="button" class="hm-mini-btn" data-cact="profile" data-id="' + escapeHtml(m.id) + '">名片</button>' +
            '<button type="button" class="hm-mini-btn" data-cact="remove" data-id="' + escapeHtml(m.id) + '">移除</button>' +
            '<button type="button" class="hm-mini-btn" data-cact="block" data-id="' + escapeHtml(m.id) + '">屏蔽</button></span></div>';
        }).join('')
      : '<div class="empty-state" style="grid-column:1/-1"><div class="empty-illustration">' + ico('users') + '</div><h4>' + (q ? '没有匹配的好友' : '还没有好友') + '</h4><p>新成员加入不会自动成为好友。请到「新的好友」按成员 ID 发送好友申请，对方通过后才会出现在这里。</p></div>';
    bindContactActions($('memberGrid'));
    Array.prototype.forEach.call(document.querySelectorAll('#memberGrid .member-card[data-id]'), function (card) {
      card.addEventListener('click', function () {
        var id = card.getAttribute('data-id');
        if (id !== (state.currentUser && state.currentUser.id)) startDirectChat(id);
      });
    });
  }
  $('contactSearch').addEventListener('input', function () { renderMembers(state.activeDept); });
  /* ---------------- 会话与群聊 ---------------- */
  function convPreview(conv) {
    var list = state.messages[conv.id] || [];
    var last = list[list.length - 1];
    if (!last) return '暂无消息';
    if (last.kind === 'system') return last.meta && last.meta.system_event === 'conversation.shake' ? shakeSystemText(last, conv) : last.text;
    if (last.kind === 'announcement') return '[群公告] ' + announcementPlainOf((last.meta && last.meta.announcement) || last.text).slice(0, 40);
    if (last.kind === 'card') return '[卡片] ' + ((last.meta && last.meta.card && last.meta.card.title) || last.text || '').slice(0, 48);
    var sender = memberById(last.sender).name;
    var prefix = conv.type === 'group' ? sender + '：' : '';
    var body = last.kind === 'poll' ? '[投票] ' + (last.meta && last.meta.poll ? last.meta.poll.title : '')
      : last.kind === 'todo' ? '[群待办] ' + (last.meta && last.meta.todoTitle ? last.meta.todoTitle : '')
      : last.kind === 'forward' ? '[合并转发] ' + (last.meta && last.meta.forward ? last.meta.forward.title : '')
      : last.meta && last.meta.fileName ? '[文件] ' + last.meta.fileName : messageDisplayText(last);
    return prefix + body;
  }
  function renderConversations() {
    state.conversations.forEach(function (c) {
      c.unread = unreadMessagesInConv(c, state.messages[c.id] || [], state.convReadAt[c.id]);
    });
    var q = ($('conversationSearch').value || '').trim().toLowerCase();
    var list = state.conversations.filter(function (c) {
      if (c.isAssistant && isAdmin()) return false;
      if (c.type === 'direct' && !c.isAssistant && c.memberIds.some(function (id) { return isBlockedByMe(id); })) return false;
      if (state.convFilter === 'pinned' && !c.pinned) return false;
      if (state.convFilter === 'group' && c.type !== 'group') return false;
      if (state.convFilter === 'unread' && !(c.unread > 0)) return false;
      if (state.convFilter === 'fav' && !convIsFavorite(c)) return false;
      if (!q) return true;
      return convDisplayName(c).toLowerCase().indexOf(q) >= 0 || convPreview(c).toLowerCase().indexOf(q) >= 0 ||
        (state.messages[c.id] || []).some(function (m) { return (m.text || '').toLowerCase().indexOf(q) >= 0; });
    }).sort(function (a, b) {
      var rank = function (c) { return c.id === LOBBY_ID ? 3 : (c.isAssistant ? 2 : (c.pinned ? 1 : 0)); };
      return rank(b) - rank(a);
    });
    $('conversationList').innerHTML = list.length
      ? list.map(function (c) {
          var other = c.type === 'direct' ? memberById(c.memberIds.find(function (id) { return !state.currentUser || id !== state.currentUser.id; }) || c.memberIds[0]) : null;
          var last = (state.messages[c.id] || []).slice(-1)[0];
          var av = c.isAssistant ? assistantAvatar()
            : (other ? avatarWithStatus(other, true) : convAvatarHtml(c, 'avatar'));
          var favMark = convIsFavorite(c) ? '<span class="fav-star" title="特别关心">' + ico('star') + '</span>' : '';
          return '<div class="conv-item' + (state.activeConv === c.id ? ' active' : '') + (convIsFavorite(c) ? ' is-fav' : '') + '" data-conv="' + escapeHtml(c.id) + '">' +
            av + '<div class="conv-main"><div class="conv-top"><span class="conv-name">' + favMark + escapeHtml(convDisplayName(c)) +
            (c.isTemp ? '<span class="conv-kind-tag temp">临时</span>' : '') +
            (c.isAssistant && !isAdmin() ? '<span class="conv-kind-tag official">助手</span>' : '') + '</span>' +
            '<span class="conv-time">' + escapeHtml(last ? last.time : '') + '</span></div>' +
            '<div class="conv-top"><span class="conv-preview">' + (state.atAllConvs[c.id] ? '<span class="conv-at-tag">@全体成员</span>' : '') + escapeHtml(convPreview(c)) + '</span>' +
            '<span class="conv-icons">' + groupLevelBadgeHtml(c, 'conv') + (c.pinned ? '<span class="conv-flag" title="置顶">↑</span>' : '') +
            (c.muted ? '<span class="conv-flag" title="免打扰">' + ico('mute') + '</span>' : '') +
            (c.unread ? '<span class="unread-dot">' + c.unread + '</span>' : '') + '</span></div></div></div>';
        }).join('')
      : '<div class="empty-state"><div class="empty-illustration">+</div><h4>' + (q || state.convFilter !== 'all' ? '没有匹配的会话' : '还没有会话') + '</h4><p>' +
        (q ? '换个关键词试试。' : '点击左上角「+」发起单聊或创建群聊。') + '</p>' +
        (q || state.convFilter !== 'all' ? '' : '<button type="button" class="primary-btn" id="btnEmptyNewChat">发起会话</button>') + '</div>';
    var emptyBtn = $('btnEmptyNewChat');
    if (emptyBtn) emptyBtn.addEventListener('click', openNewChat);
    Array.prototype.forEach.call(document.querySelectorAll('.conv-item'), function (el) {
      el.addEventListener('click', function () { selectConversation(el.getAttribute('data-conv')); });
    });
    updateBadges();
  }
  $('conversationSearch').addEventListener('input', renderConversations);
  Array.prototype.forEach.call(document.querySelectorAll('#convFilters .filter-chip'), function (chip) {
    chip.addEventListener('click', function () {
      state.convFilter = chip.getAttribute('data-filter');
      Array.prototype.forEach.call(document.querySelectorAll('#convFilters .filter-chip'), function (c) { c.classList.toggle('active', c === chip); });
      renderConversations();
    });
  });
  function selectConversation(id) {
    state.activeConv = id;
    state.scrollPinned = true;
    delete state.atAllConvs[id];
    var conv = currentConv();
    if (!conv) return;
    conv.unread = 0;
    markConvRead(conv.id);
    state.quote = null; $('quoteBar').classList.add('hidden');
    state.multiSelect = false; state.selectedMsgIds = []; $('multiBar').classList.add('hidden');
    $('msgSearchBar').classList.add('hidden'); $('msgSearchInput').value = '';
    $('typingIndicator').classList.add('hidden');
    setDetailMode('overview');
    $('detailTitle').textContent = conv.type === 'group' ? '群资料概览' : '会话详情';
    $('detailPanel').classList.remove('hidden');
    syncDetailToggle();
    window.dispatchEvent(new Event('tf-layout-change'));
    renderConversations(); renderChat(); syncRealtimeChannel();
  }
  function renderAnnouncementBar(conv) {
    var bar = $('announcementBar');
    var reopenBtn = $('btnReopenAnnouncement');
    if (reopenBtn) reopenBtn.classList.add('hidden');
    if (!conv || !conv.announcement) {
      bar.classList.add('hidden'); $('chatPanel').classList.remove('has-announcement', 'ann-collapsed'); return;
    }
    var cid = conv.id;
    var closed = !!(state.annPref.closed && state.annPref.closed[cid]);
    var collapsed = !!(state.annPref.collapsed && state.annPref.collapsed[cid]);
    if (closed) {
      bar.classList.add('hidden'); $('chatPanel').classList.remove('has-announcement', 'ann-collapsed');
      if (reopenBtn) { reopenBtn.classList.remove('hidden'); reopenBtn.title = '显示群公告'; }
      return;
    }
    var acked = (conv.announcementAck || []).indexOf(state.currentUser.id) >= 0;
    bar.classList.remove('hidden'); $('chatPanel').classList.add('has-announcement');
    bar.classList.toggle('is-collapsed', collapsed);
    $('chatPanel').classList.toggle('ann-collapsed', collapsed);
    var closeBtn = '<button type="button" class="ann-bar-x" id="btnCloseAnnouncement" title="关闭群公告">×</button>';
    if (collapsed) {
      bar.innerHTML = '<span class="announcement-text"><strong>群公告</strong><small>已收起</small></span>' +
        '<span class="announcement-actions"><button type="button" class="link-btn" id="btnExpandAnnouncement">展开</button>' + closeBtn + '</span>';
    } else {
      bar.innerHTML = '<span class="announcement-text"><strong>群公告</strong>：' + renderAnnouncementRich(conv.announcement, '', true) + '</span>' +
        '<span class="announcement-actions">' +
        (conv.announcementUrgent && !acked ? '<button type="button" class="link-btn" id="btnAckAnnouncement">我已读</button>' : (acked ? '<span style="font-size:11px;color:#c96a00">已确认</span>' : '')) +
        (canManageGroupSettings(conv) ? '<button type="button" class="link-btn" id="btnEditAnnouncement">编辑</button>' : '') +
        '<button type="button" class="link-btn" id="btnCollapseAnnouncement">收起</button>' + closeBtn + '</span>';
      var ack = $('btnAckAnnouncement');
      if (ack) ack.addEventListener('click', function () { ackGroupAnnouncement(conv, ack); });
      var editBtn = $('btnEditAnnouncement');
      if (editBtn) editBtn.addEventListener('click', openAnnouncement);
    }
    var collapseBtn = $('btnCollapseAnnouncement');
    if (collapseBtn) collapseBtn.addEventListener('click', function () {
      state.annPref.collapsed[cid] = true; saveAnnouncementPref(); renderAnnouncementBar(conv);
    });
    var expandBtn = $('btnExpandAnnouncement');
    if (expandBtn) expandBtn.addEventListener('click', function () {
      delete state.annPref.collapsed[cid]; saveAnnouncementPref(); renderAnnouncementBar(conv);
    });
    var closeAnnBtn = $('btnCloseAnnouncement');
    if (closeAnnBtn) closeAnnBtn.addEventListener('click', function () {
      state.annPref.closed[cid] = true; saveAnnouncementPref(); renderAnnouncementBar(conv);
      showToast('群公告已关闭', '需要查看时可点击聊天右上角的小喇叭重新显示');
    });
  }
  // 钉钉式群公告消息卡片：发布后作为一条真实消息留在聊天流中，带「确认」按钮
  function renderChatAnnouncementCard(m, conv) {
    var raw = (m.meta && m.meta.announcement) || m.text || conv.announcement || '';
    var acks = (conv.announcementAck && conv.announcementAck.length ? conv.announcementAck : (m.meta && m.meta.acks) || []);
    var acked = acks.indexOf(state.currentUser.id) >= 0;
    var urgent = !!(m.meta && m.meta.urgent) || !!conv.announcementUrgent;
    var pinned = !!(m.meta && m.meta.pinned) || !!conv.announcementPinned;
    var total = Math.max((conv.memberIds || []).length, acks.length);
    var when = m.createdAt ? formatCloudTime(m.createdAt) : (m.time || nowLabel());
    var sender = memberById(m.sender);
    var author = conv.type === 'group' ? displayNameInConv(conv, sender) : (sender.name || '群公告');
    return '<div class="chat-ann-wrap"><div class="chat-ann-card" data-ann-msg="' + escapeHtml(m.id) + '">' +
      '<div class="chat-ann-head"><span class="chat-ann-ico">' + ico('megaphone') + '</span>' +
      '<strong>群公告</strong><span class="chat-ann-from">' + escapeHtml(author) + ' · ' + escapeHtml(when) + '</span>' +
      (urgent || pinned ? '<span class="chat-ann-flag">' + (urgent ? '强提醒 · 需确认' : '置顶公告') + '</span>' : '') +
      '</div>' +
      '<div class="chat-ann-body rich-content" data-ann-body>' + renderAnnouncementRich(raw, 'chat-ann-rich') +
      '<button type="button" class="chat-ann-toggle hidden" data-ann-expand>展开全文</button></div>' +
      '<div class="chat-ann-foot"><span class="chat-ann-count">已确认 ' + acks.length + ' / ' + total + ' 人' +
      (urgent && !acked ? ' · 请点击确认' : '') + '</span>' +
      (acked ? '<span class="chat-ann-acked">✓ 已确认</span>'
        : '<button type="button" class="chat-ann-ack" data-ack-ann="' + escapeHtml(m.id) + '">确认</button>') +
      '</div></div></div>';
  }
  function renderChatCardMessage(m) {
    var c = (m.meta && m.meta.card) || {};
    var accent = ['blue', 'amber', 'red', 'green'].indexOf(c.accent) >= 0 ? c.accent : 'blue';
    var typeLabel = { coins: '官方金币通知', warning: '账号提醒', showcase: '共创作品卡片', notice: '官方卡片' }[c.type] || '官方卡片';
    var iconName = c.type === 'coins' ? 'coin' : c.type === 'warning' ? 'shield' : c.type === 'showcase' ? 'star' : 'megaphone';
    var arrow = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"/></svg>';
    return '<div class="tf-card-msg accent-' + accent + '">' +
      '<div class="tf-card-head"><span class="tf-card-ico">' + ico(iconName) + '</span>' +
      '<strong>' + escapeHtml(typeLabel) + '</strong><span class="tf-card-time">' + escapeHtml(m.time || '') + '</span></div>' +
      '<div class="tf-card-main">' +
      (c.cover ? '<div class="tf-card-cover"><img src="' + escapeHtml(c.cover) + '" alt="" /></div>' : '') +
      '<div class="tf-card-title">' + escapeHtml(c.title || m.text || '卡片消息') + '</div>' +
      (c.body ? '<div class="tf-card-body">' + escapeHtml(c.body) + '</div>' : '') +
      '</div>' +
      (c.actionLabel ? '<div class="tf-card-foot"><button type="button" class="tf-card-action" data-card-url="' +
        escapeHtml(c.actionUrl || '') + '"><span>' + escapeHtml(c.actionLabel) + '</span>' + arrow + '</button></div>' : '') +
      '</div>';
  }
  function messageReplyTo(m) {
    var r = (m && (m.replyTo || (m.meta && m.meta.reply_to))) || null;
    if (!r || typeof r !== 'object') return null;
    return { id: r.id || '', name: String(r.name || '成员'), text: String(r.text || '') };
  }
  // 统一消息主体渲染：聊天区与后台「小助手会话」共用，避免卡片/公告/投票等在后台退化成纯文本气泡
  function renderMessageBody(m, conv, mine, searchQ) {
    if (m.kind === 'announcement') return renderChatAnnouncementCard(m, conv);
    if (m.kind === 'card' || (m.meta && m.meta.card)) return renderChatCardMessage(m);
    if (m.kind === 'poll' && m.meta && m.meta.poll) return renderPollCard(m, mine);
    if (m.kind === 'chain' && m.meta && m.meta.chain) return renderChainCard(m);
    if (m.kind === 'todo' && m.meta && m.meta.todoId) return renderTodoCard(m);
    if (m.kind === 'forward' && m.meta && m.meta.forward) return renderForwardCard(m);
    if (m.kind === 'gift' && m.meta && m.meta.gift) return renderGiftCard(m);
    if (m.kind === 'redpacket' && m.meta && m.meta.packet) return renderRedPacketCard(m);
    if (m.kind === 'celebrate' && m.meta && m.meta.celebrate) return renderCelebrateCard(m);
    if (m.meta && m.meta.fileName) {
      var furl = cloudImageUrl(m.meta.fileUrl || '');
      var finner = '<span class="file-icon">' + ico('file') + '</span><div><div class="file-name">' + escapeHtml(m.meta.fileName) + '</div><div class="file-size">' + formatBytes(m.meta.fileSize) + '</div></div>';
      return furl
        ? '<div class="bubble file-card"><a href="' + escapeHtml(furl) + '" target="_blank" rel="noopener" class="file-download-link">' + finner + '</a></div>'
        : '<div class="bubble file-card">' + finner + '</div>';
    }
    var matchCls = searchQ && (m.text || '').toLowerCase().indexOf(searchQ) >= 0 ? ' match' : '';
    var rt = messageReplyTo(m);
    var quoteHtml = rt ? '<div class="quote-ref"><span class="quote-ref-arrow">' + ico('reply') + '</span><span class="quote-ref-text"><strong>' + escapeHtml(rt.name) + '</strong>：' + escapeHtml(rt.text.slice(0, 80)) + '</span></div>' : '';
    return '<div class="bubble' + matchCls + '">' + quoteHtml + renderTextWithMentions(m.text || '') + msgAttachmentsHtml(m.meta) + '</div>';
  }
  function handleCardAction(url) {
    if (!url) return;
    if (url.indexOf('nav:') === 0) {
      var dest = url.slice(4);
      var hashPos = dest.indexOf('#');
      var anchor = hashPos >= 0 ? dest.slice(hashPos + 1).toLowerCase() : '';
      var page = (hashPos >= 0 ? dest.slice(0, hashPos) : dest).split('?')[0];
      var settingsPanes = ['profile', 'security', 'appearance', 'general', 'background', 'reports', 'appeals', 'about'];
      if (page === 'settings') state.settingsTab = anchor === 'password' || anchor === 'changepassword'
        ? 'security' : (settingsPanes.indexOf(anchor) >= 0 ? anchor : (state.settingsTab || 'security'));
      setNav(page);
      if (page === 'settings' && (anchor === 'password' || anchor === 'changepassword')) {
        setTimeout(function () {
          var input = $('settingsOldPassword');
          if (input) { input.scrollIntoView({ behavior: 'smooth', block: 'center' }); input.focus({ preventScroll: true }); }
        }, 80);
      }
      return;
    }
    if (url.indexOf('conv:') === 0) {
      var cid = url.slice(5);
      if (state.conversations.some(function (c) { return c.id === cid; })) { setNav('chat'); selectConversation(cid); }
      return;
    }
    if (/^https?:\/\//i.test(url)) { window.open(url, '_blank', 'noopener'); return; }
    showToast('提示', '卡片链接暂不可用');
  }
  function syncAnnouncementExpandButtons() {
    Array.prototype.forEach.call(document.querySelectorAll('.chat-ann-card'), function (card) {
      var body = card.querySelector('[data-ann-body]'), btn = card.querySelector('[data-ann-expand]');
      if (!body || !btn) return;
      btn.classList.toggle('hidden', body.scrollHeight <= body.clientHeight + 2);
    });
  }
  function ackGroupAnnouncement(conv, btn) {
    if (!conv || !state.currentUser) return;
    var me = state.currentUser.id;
    if ((conv.announcementAck || []).indexOf(me) >= 0) return;
    if (btn) btn.disabled = true;
    function done(acks) {
      conv.announcementAck = acks && acks.length ? acks : (conv.announcementAck || []).concat([me]);
      state.notifications.forEach(function (n) {
        if (n.convId === conv.id && n.type === 'announcement') n.read = true;
      });
      renderChat(); renderNotices(); updateBadges();
    }
    if (isCloud) {
      callRpc('ack_group_announcement', { p_conversation_id: conv.id }).then(function (res) {
        if (!res) { if (btn) btn.disabled = false; return; }
        done(res.acks);
      });
    } else done();
  }
  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest) return;
    var ack = e.target.closest('[data-ack-ann]');
    if (ack) { ackGroupAnnouncement(currentConv(), ack); return; }
    var ex = e.target.closest('[data-ann-expand]');
    if (ex) {
      var card = ex.closest('.chat-ann-card');
      var body = card && card.querySelector('[data-ann-body]');
      if (body) { var open = body.classList.toggle('expanded'); ex.textContent = open ? '收起' : '展开全文'; }
    }
  });
  var ASSISTANT_ADMIN_QUICK = [
    { label: '欢迎与指引', text: '你好，这里是 TeamFlow 官方客服。请问有什么可以帮你？' },
    { label: '团队认证流程', text: '团队认证需管理员发放申请编号；请在「团队」页填写编号并提交企业信息，审批通过后凭编号正式创建，并按团队任期生效。' },
    { label: '举报与申诉', text: '如需举报或申诉，请提供成员 ID、发生时间与相关消息内容，管理员会在后台受理并反馈处理结果。' },
    { label: '金币与充值', text: '先在「我的信息」绑定共创世界账号，再给指定作品投币；系统自动读取投币榜 1:1 入账，无需管理员审批。注册与签到均不赠送金币。' },
    { label: '好友与临时对话', text: '新成员加入不会自动互加好友。可在对方个人名片发起临时对话或发送好友申请，对方通过后才成为好友。' },
    { label: '稍后人工处理', text: '已收到你的留言，管理员会尽快核对并在此回复你。' }
  ];
  var ASSISTANT_USER_QUICK = [
    { label: '如何创建认证团队？', text: '如何申请官方认证团队？需要准备什么？' },
    { label: '金币怎么获得？', text: '金币可以通过哪些方式获得？' },
    { label: '怎么添加好友？', text: '如何添加好友？为什么同群成员不是好友？' },
    { label: '如何举报违规？', text: '遇到违规消息应该怎么举报？' }
  ];
  function renderQuickReplies(conv) {
    var bar = $('quickReplyBar');
    if (!bar) return;
    if (!conv || !conv.isAssistant) { bar.classList.add('hidden'); bar.innerHTML = ''; return; }
    var scope = isAdmin() ? 'admin' : 'user';
    var configured = state.quickReplies.filter(function (r) { return r.scope === scope; });
    var items = configured.filter(function (r) { return r.enabled !== false; })
      .map(function (r) { return { label: r.label, text: r.text }; });
    if (!configured.length) items = (scope === 'admin' ? ASSISTANT_ADMIN_QUICK : ASSISTANT_USER_QUICK);
    if (!items.length) { bar.classList.add('hidden'); bar.innerHTML = ''; return; }
    bar.classList.remove('hidden');
    bar.innerHTML = '<span class="quick-reply-label">' + (isAdmin() ? '客服快捷回复' : '常见问题') + '</span>' +
      items.map(function (it, i) {
        return '<button type="button" class="quick-reply-chip" data-qi="' + i + '" title="' +
          (isAdmin() ? '点击填入输入框，可修改后发送' : '点击直接发送') + '">' + escapeHtml(it.label) + '</button>';
      }).join('');
    Array.prototype.forEach.call(bar.querySelectorAll('[data-qi]'), function (btn) {
      btn.addEventListener('click', function () {
        var item = items[Number(btn.getAttribute('data-qi'))];
        if (!item) return;
        $('messageInput').value = item.text;
        if (isAdmin()) $('messageInput').focus();
        else sendCurrentMessage();
      });
    });
  }
  // QQ 式连续消息合并：同一人 5 分钟内连续发送的消息只显示一次头像与昵称，气泡相连
  function canMergeChatMessages(cur, prev) {
    if (!cur || !prev || !cur.sender || cur.sender !== prev.sender) return false;
    if (cur.kind === 'system' || prev.kind === 'system' || cur.kind === 'announcement' || prev.kind === 'announcement' ||
        cur.kind === 'card' || prev.kind === 'card') return false;
    if (isBlockedByMe(cur.sender) || isBlockingMe(cur.sender)) return false;
    if (cur.createdAt && prev.createdAt) {
      var tCur = Date.parse(cur.createdAt), tPrev = Date.parse(prev.createdAt);
      if (isFinite(tCur) && isFinite(tPrev) && tCur - tPrev > 5 * 60 * 1000) return false;
    }
    return true;
  }
  function chatGroupFlags(list) {
    var flags = list.map(function () { return { grouped: false, start: false, mid: false, end: false }; });
    for (var i = 0; i < list.length; i++) {
      var cur = list[i];
      if (!cur || cur.kind === 'system' || cur.kind === 'announcement' || cur.kind === 'card' || !cur.sender || isBlockedByMe(cur.sender) || isBlockingMe(cur.sender)) continue;
      var j = i + 1;
      while (j < list.length && canMergeChatMessages(list[j], list[j - 1])) j++;
      if (j - i > 1) {
        flags[i].grouped = true; flags[i].start = true;
        for (var k = i + 1; k < j; k++) { flags[k].grouped = true; flags[k].mid = true; }
        flags[j - 1].mid = false; flags[j - 1].end = true;
      }
      i = j - 1;
    }
    return flags;
  }
  function renderChat() {
    var conv = currentConv();
    if (!conv) {
      $('chatTitle').textContent = 'TeamFlow';
      $('chatSubtitle').textContent = '';
      $('announcementBar').classList.add('hidden');
      var groupBtn = $('btnGroupCelebrate');
      if (groupBtn) groupBtn.classList.add('hidden');
      var gfBtn0 = $('btnGroupFiles');
      if (gfBtn0) gfBtn0.classList.add('hidden');
      var reopenAnn0 = $('btnReopenAnnouncement');
      if (reopenAnn0) reopenAnn0.classList.add('hidden');
      var moreCele = $('btnMoreCelebrate');
      if (moreCele) moreCele.classList.add('hidden');
      var gsBtn = $('btnGroupSettings');
      if (gsBtn) gsBtn.classList.add('hidden');
      var convAddBtn0 = $('btnConvAddFriend');
      if (convAddBtn0) convAddBtn0.classList.add('hidden');
      $('chatHeaderAvatar').innerHTML = '';
      $('messageList').innerHTML = '<div class="empty-state"><div class="empty-illustration">' + ico('message') + '</div><h4>开始聊天</h4><p>选择左侧会话，或点击「+」发起单聊、创建群聊。</p><button type="button" class="primary-btn" id="btnChatEmptyNew">发起会话</button></div>';
      var b = $('btnChatEmptyNew'); if (b) b.addEventListener('click', openNewChat);
      $('composer').classList.add('hidden'); $('detailPanel').classList.add('hidden');
      $('quickReplyBar').classList.add('hidden');
      setDetailMode('overview'); syncDetailToggle();
      return;
    }
    var other = conv.type === 'direct' ? memberById(conv.memberIds.find(function (id) { return !state.currentUser || id !== state.currentUser.id; }) || conv.memberIds[0]) : null;
    $('chatHeaderAvatar').innerHTML = conv.isAssistant ? assistantAvatar()
      : (other ? avatarWithStatus(displayMemberForConv(conv, other), true) : convAvatarHtml(conv, 'avatar', true));
    $('chatTitle').innerHTML = escapeHtml(convDisplayName(conv)) + groupLevelBadgeHtml(conv, 'header');
    $('chatSubtitle').textContent = conv.isAssistant
      ? ''
      : (conv.type === 'group'
      ? conv.memberIds.length + ' 位成员' + (conv.muteAll ? ' · 全员禁言' : '') + (conv.slowMode ? ' · 慢速模式' : '') + (conv.muted ? ' · 免打扰' : '')
      : (conv.isTemp ? '临时对话' + (other && isFriend(other.id) ? ' · 已添加好友' : '')
      : (other ? ((STATUS_LABELS[statusOf(other)] || '在线') + ' · ' + (isFriend(other.id) ? '好友' : '非好友') + (other.bio ? ' · ' + other.bio : '')) : '')));
    var urgeBtn = $('btnUrge');
    if (urgeBtn) {
      var urgeLeft = conv.type === 'group' ? Math.max(0, URGE_DAILY_LIMIT - urgeUsedToday(conv.id)) : URGE_DAILY_LIMIT;
      urgeBtn.title = '今日强提醒剩余 ' + urgeLeft + '/' + URGE_DAILY_LIMIT + ' 次';
      urgeBtn.classList.toggle('quota-full', urgeLeft <= 0);
    }
    // 表情与附件在所有会话保留；@、红包、礼物、投票、接龙、更多（群待办/强提醒/庆祝）仅群聊可用
    var isGroupConv = conv.type === 'group';
    ['btnMention', 'btnRedPacket', 'btnGift', 'btnPoll', 'btnChain', 'btnComposerMore'].forEach(function (bid) {
      var b = $(bid);
      if (b) b.classList.toggle('hidden', !isGroupConv);
    });
    var toolSep = document.querySelector('.composer-toolbar .tool-sep');
    if (toolSep) toolSep.classList.toggle('hidden', !isGroupConv);
    if (!isGroupConv) $('composerMoreMenu').classList.add('hidden');
    $('composer').classList.remove('hidden');
    renderQuickReplies(conv);
    var groupBtn = $('btnGroupCelebrate');
    if (groupBtn) groupBtn.classList.toggle('hidden', conv.type !== 'group');
    var gfBtn = $('btnGroupFiles');
    if (gfBtn) {
      gfBtn.classList.toggle('hidden', conv.type !== 'group');
      var gfPlan0 = groupFileCurrentPlan(conv.id);
      gfBtn.title = '群文件 · ' + gfPlan0.name + '（' + gfPlan0.keep + '）';
    }
    var moreCele = $('btnMoreCelebrate');
    if (moreCele) moreCele.classList.toggle('hidden', conv.type !== 'group');
    var gsBtn = $('btnGroupSettings');
    if (gsBtn) gsBtn.classList.toggle('hidden', conv.type !== 'group');
    var convAddBtn = $('btnConvAddFriend');
    if (convAddBtn) {
      var headerCanAdd = !!(conv.type === 'direct' && other && other.id && other.id !== (state.currentUser && state.currentUser.id) &&
        !isFriend(other.id) && !isAssistantIdentityMember(conv, other) && !conv.isAssistant);
      convAddBtn.classList.toggle('hidden', !headerCanAdd);
      convAddBtn.setAttribute('data-add-key', headerCanAdd ? (other.code || other.email || other.id) : '');
    }
    var convBlockBtn = $('btnConvBlock');
    if (convBlockBtn) {
      var headerCanBlock = !!(conv.isTemp && conv.type === 'direct' && other && other.id && other.id !== (state.currentUser && state.currentUser.id) && !conv.isAssistant);
      convBlockBtn.classList.toggle('hidden', !headerCanBlock);
      convBlockBtn.setAttribute('data-block-id', headerCanBlock ? other.id : '');
    }
    renderAnnouncementBar(conv);
    var list = state.messages[conv.id] || [];
    var searchQ = ($('msgSearchInput').value || '').trim().toLowerCase();
    var html = '<div class="date-divider"><span>' + todayLabel() + '</span></div>';
    if (!list.length) {
      html += '<div class="empty-state"><div class="empty-illustration">' + ico('message') + '</div><h4>还没有消息</h4><p>发送第一条消息，或用工具栏发起投票、群待办、强提醒。</p></div>';
    } else {
      var groupFlags = chatGroupFlags(list);
      html += list.map(function (m, idx) {
        var mine = state.currentUser && m.sender === state.currentUser.id;
        if (!mine && (isBlockedByMe(m.sender) || isBlockingMe(m.sender))) {
          return '<div class="system-msg"><span>已屏蔽 ' + escapeHtml(memberById(m.sender).name) + ' 的消息</span></div>';
        }
        if (m.kind === 'system') {
          var urgentCls = m.meta && m.meta.urgent ? ' urgent' : '';
          var sysText = m.meta && m.meta.system_event === 'conversation.shake' ? shakeSystemText(m, conv) : m.text;
          return '<div class="system-msg' + urgentCls + '"><span>' + renderTextWithMentions(sysText) + '</span></div>';
        }
        var sender = memberById(m.sender);
        var senderName = displayNameInConv(conv, sender);
        var bubble = renderMessageBody(m, conv, mine, searchQ);
        var reactions = m.reactions || {};
        var reactionHtml = Object.keys(reactions).length
          ? '<div class="reaction-chips">' + Object.keys(reactions).map(function (e) {
              var ids = reactions[e] || [];
              var selected = state.currentUser && ids.indexOf(state.currentUser.id) >= 0;
              return '<button type="button" class="reaction-chip' + (selected ? ' mine' : '') + '" data-reaction="' + escapeHtml(e) + '" data-msg="' + escapeHtml(m.id) + '">' + escapeHtml(e) + ' ' + ids.length + '</button>';
            }).join('') + '</div>'
          : '';
        var actions = '<div class="msg-actions">' +
          '<button type="button" class="msg-action-btn" data-act="reply" data-msg="' + escapeHtml(m.id) + '">' + ico('reply') + '引用</button>' +
          '<button type="button" class="msg-action-btn" data-act="react" data-msg="' + escapeHtml(m.id) + '">' + ico('star') + '回应</button>' +
          '<button type="button" class="msg-action-btn" data-act="forward" data-msg="' + escapeHtml(m.id) + '">' + ico('forward') + '转发</button>' +
          (mine ? '<button type="button" class="msg-action-btn" data-act="recall" data-msg="' + escapeHtml(m.id) + '">' + ico('recall') + '撤回</button>' : '') +
          '</div>';
        var selected = state.multiSelect && state.selectedMsgIds.indexOf(m.id) >= 0;
        var selectBox = state.multiSelect
          ? '<input type="checkbox" class="msg-select-box" data-msg-select="' + escapeHtml(m.id) + '"' + (selected ? ' checked' : '') + '/>' : '';
        var g = groupFlags[idx] || {};
        var showMeta = !(g.grouped && !g.start);
        var avHtml = !showMeta ? '<span class="msg-avatar-spacer" aria-hidden="true"></span>'
          : (isAssistantMessageFromBot(conv, m) ? assistantAvatar(false) : avatarWithStatus(displayMemberForConv(conv, sender), false));
        var grpCls = g.grouped ? ' is-grouped' + (g.start ? ' group-start' : '') + (g.mid ? ' group-mid' : '') + (g.end ? ' group-end' : '') : '';
        var metaHtml = showMeta
          ? '<div class="msg-meta"><span class="msg-sender-group">' +
            medalsHtml(conv, sender, 'msg-medal') + '<span class="msg-sender">' + escapeHtml(senderName) + '</span></span>' +
            (conv.type === 'group' && isGroupEssence(conv.id, m.id) ? '<span class="essence-tag" title="群精华">★ 精华</span>' : '') +
            '<span>' + escapeHtml(m.time) + '</span></div>'
          : '<div class="msg-meta placeholder" aria-hidden="true">&nbsp;</div>';
        var essenceCls = (conv.type === 'group' && isGroupEssence(conv.id, m.id)) ? ' is-essence' : '';
        return '<div class="msg-row' + (mine ? ' mine' : '') + (selected ? ' is-selected' : '') + essenceCls + grpCls + (state.animateMsgId === m.id ? ' bubble-enter' : '') + '" data-row-msg="' + escapeHtml(m.id) + '">' +
          selectBox + avHtml +
          '<div class="msg-body">' + metaHtml + (essenceCls && !showMeta ? '<span class="essence-tag" title="群精华">★ 精华</span>' : '') + bubble + reactionHtml + actions + '</div></div>';
      }).join('');
    }
    var listEl = $('messageList');
    var prevTop = listEl.scrollTop, prevHeight = listEl.scrollHeight;
    listEl.innerHTML = html;
    syncAnnouncementExpandButtons();
    var bottomBtn = $('btnScrollBottom');
    if (searchQ) {
      var first = listEl.querySelector('.bubble.match');
      if (first) first.scrollIntoView({ block: 'center' });
      $('msgSearchCount').textContent = listEl.querySelectorAll('.bubble.match').length + ' 条匹配';
    } else {
      $('msgSearchCount').textContent = '';
      if (state.scrollPinned) {
        listEl.scrollTop = listEl.scrollHeight;
        if (bottomBtn) bottomBtn.classList.add('hidden');
      } else {
        listEl.scrollTop = Math.max(0, prevTop + (listEl.scrollHeight - prevHeight));
        if (bottomBtn) bottomBtn.classList.remove('hidden');
      }
    }
    renderDetail(conv);
  }
  function renderPollCard(m, mine) {
    var p = m.meta.poll;
    var totalVotes = p.options.reduce(function (s, o) { return s + o.votes; }, 0);
    var closed = p.closed || (p.closesAt && new Date(p.closesAt).getTime() < Date.now());
    var opts = p.options.map(function (o) {
      var pct = totalVotes ? Math.round(o.votes * 100 / totalVotes) : 0;
      var selected = (p.myOptionIds || []).indexOf(o.id) >= 0;
      return '<button type="button" class="poll-option' + (selected ? ' selected' : '') + '" data-poll-opt="' + o.id + '" data-msg="' + escapeHtml(m.id) + '"' + (closed ? ' disabled' : '') + '>' +
        '<span class="poll-bar" style="width:' + pct + '%"></span>' +
        '<span class="poll-option-label">' + (selected ? '✓ ' : '') + escapeHtml(o.text) + '</span>' +
        '<span class="poll-option-pct">' + pct + '% (' + o.votes + ')</span></button>';
    }).join('');
    return '<div class="card-msg"><div class="card-msg-head"><span class="card-tag">投票</span>' +
      (p.anonymous ? '<span style="font-size:10.5px;color:#8f959e">匿名</span>' : '') + '</div>' +
      '<div class="card-title">' + escapeHtml(p.title) + '</div>' + opts +
      '<div class="card-foot"><span>' + p.totalVoters + ' 人参与 · ' + (closed ? '已结束' : (p.closesAt ? '截止 ' + escapeHtml(p.closesAt.replace('T', ' ').slice(0, 16)) : '进行中')) + '</span>' +
      ((mine || (state.currentUser && convOwnerId(currentConv()) === state.currentUser.id)) && !closed
        ? '<button type="button" class="link-btn" data-poll-close="' + escapeHtml(m.id) + '">结束</button>' : '') + '</div></div>';
  }
  function convOwnerId(conv) {
    return conv ? conv.ownerId : null;
  }
  function renderTodoCard(m) {
    var todo = state.todos.find(function (t) { return t.id === m.meta.todoId; });
    var done = todo ? todo.status === 'done' : !!m.meta.todoDone;
    var title = todo ? todo.title : (m.meta.todoTitle || '群待办');
    var who = todo && todo.assigneeId ? memberById(todo.assigneeId).name : '';
    return '<div class="card-msg"><div class="card-msg-head"><span class="card-tag urgent">群待办</span></div>' +
      '<label class="todo-card-line' + (done ? ' done' : '') + '"><input type="checkbox" data-todo-check="' + escapeHtml(m.meta.todoId) + '"' + (done ? ' checked' : '') + '/><span>' + escapeHtml(title) + '</span></label>' +
      '<div class="card-foot"><span>' + (who ? '指派给 ' + escapeHtml(who) : '未指派') + (todo && todo.due ? ' · ' + escapeHtml(todo.due) : '') + '</span></div></div>';
  }
  function renderForwardCard(m) {
    var f = m.meta.forward;
    return '<div class="card-msg forward-card"><div class="card-msg-head"><span class="card-tag">' + (f.single ? '转发消息' : '合并转发') + '</span></div>' +
      '<div class="card-title">' + escapeHtml(f.title) + '</div>' +
      '<div class="forward-lines">' + (f.lines || []).map(function (line) {
        return '<div class="forward-line">' + escapeHtml(line.name) + '：' + escapeHtml(line.text) + '</div>';
      }).join('') + '</div></div>';
  }
  function renderGiftCard(m) {
    var g = m.meta.gift;
    var item = SHOP_ITEMS.find(function (x) { return x.id === g.itemId; }) || SHOP_ITEMS[0];
    var mine = state.currentUser && m.sender === state.currentUser.id;
    var status = g.accepted ? '已收下' : (mine ? '等待对方收下' : '可收下或回赠');
    return '<div class="card-msg gift-card"><div class="card-msg-head"><span class="card-tag">' + (g.returned ? '回赠礼物' : '礼物') + '</span></div>' +
      '<div class="packet-head"><span class="gift-art"' + artStyle(item) + '>' + drawShopArt(item, 30) + '</span><div><div class="card-title">' + escapeHtml(item.name) + ' × ' + (g.count || 1) + '</div><div class="card-foot" style="margin-top:2px">' + escapeHtml(status) + '</div></div></div>' +
      '<div class="card-btn-row"><span class="muted">' + escapeHtml(g.wish || '送给会话里的伙伴') + '</span>' +
      (!g.accepted && !mine ? '<button type="button" class="ghost-btn" data-act="acceptGift" data-msg="' + escapeHtml(m.id) + '">收下</button>' : '') +
      (!mine ? '<button type="button" class="ghost-btn" data-act="returnGift" data-msg="' + escapeHtml(m.id) + '">回赠</button>' : '') +
      '</div></div>';
  }
  function rpClaimOf(p, userId) {
    if (!p || !p.claims || !userId) return null;
    var claims = p.claims;
    var key = String(userId);
    if (claims[key] != null) return claims[key];
    var lower = key.toLowerCase();
    var found = Object.keys(claims).find(function (k) { return String(k).toLowerCase() === lower; });
    return found ? claims[found] : null;
  }
  function renderRedPacketCard(m) {
    var p = m.meta.packet;
    var mine = state.currentUser && m.sender === state.currentUser.id;
    var claims = p.claims || {};
    var claimedKeys = Object.keys(claims);
    var myClaim = state.currentUser ? rpClaimOf(p, state.currentUser.id) : null;
    var remain = Math.max(0, p.count - claimedKeys.length);
    var action = myClaim
      ? '<span class="rp-done-text">已领取 ' + myClaim + ' 金币</span>'
      : (remain > 0 ? '<button type="button" class="rp-open-btn" data-act="openPacket" data-msg="' + escapeHtml(m.id) + '">开红包</button>' : '<span class="rp-done-text">已领完</span>');
    var detail = p.detailOpen
      ? '<div class="rp-record-list">' + (claimedKeys.length ? claimedKeys.map(function (uid) {
          return '<div class="rp-record-line"><span>' + escapeHtml(memberById(uid).name) + (uid === (state.currentUser && state.currentUser.id) ? '（我）' : '') + '</span><strong>' + claims[uid] + ' 金币</strong></div>';
        }).join('') : '<div class="rp-record-line muted">还没有人领取，快来抢第一份</div>') + '</div>'
      : '';
    return '<div class="card-msg packet-card">' +
      '<div class="rp-card-red"><div class="rp-card-top"><span class="rp-card-tag">TeamFlow 红包</span><span class="rp-card-status">' + (remain > 0 ? '还有 ' + remain + ' 份' : '已领完') + '</span></div>' +
      '<div class="rp-card-main"><div class="rp-card-wish">' + escapeHtml(p.wish || '恭喜发财，大吉大利') + '</div>' +
      '<div class="rp-card-sub">' + (p.mode === 'equal' ? '均分' : '拼手气') + ' · ' + p.count + ' 份 · ' + p.total + ' 金币</div></div>' +
      '<div class="rp-card-bottom"><span>' + escapeHtml(memberById(m.sender).name) + ' 的红包</span>' + action + '</div></div>' +
      '<div class="rp-card-foot"><button type="button" class="link-btn" data-act="packetDetail" data-msg="' + escapeHtml(m.id) + '">' + (p.detailOpen ? '收起记录' : '领取记录 ' + claimedKeys.length + '/' + p.count) + '</button>' +
      '<span class="rp-mine-tip">' + (mine ? '自己也可领取' : '每人限领一次') + '</span></div>' + detail + '</div>';
  }
  function renderCelebrateCard(m) {
    var c = m.meta.celebrate;
    var item = celebrationById(c.type);
    var participants = c.participants || [];
    var target = Math.max(1, Number(c.target) || item.target || 3);
    var joined = state.currentUser && participants.indexOf(state.currentUser.id) >= 0;
    var active = c.mode === 'solo' || c.status === 'active';
    var pct = active ? 100 : Math.min(100, Math.round(participants.length / target * 100));
    var names = participants.map(function (id) { return memberById(id).name; });
    var statusText = c.mode === 'solo'
      ? '单人庆祝 · 已为全群点亮'
      : (active ? '合力成功 · ' + participants.length + ' 人共同触发' : '还需 ' + Math.max(0, target - participants.length) + ' 人点击参与（' + participants.length + '/' + target + '）');
    var btns = c.mode === 'group' && !active
      ? (joined
        ? '<span class="muted">已参与 · 等待群友</span>'
        : '<button type="button" class="primary-btn" data-act="joinCelebrate" data-msg="' + escapeHtml(m.id) + '">我也参与</button>')
      : ((c.mode === 'solo' || participants.length <= 2 || target <= 2)
        ? '<span class="muted">仅可观看一次</span>'
        : '<button type="button" class="ghost-btn" data-act="replayCelebrate" data-msg="' + escapeHtml(m.id) + '">再看一次</button>');
    return '<div class="card-msg celebrate-card' + (active ? ' is-active' : '') + '"><div class="card-msg-head"><span class="card-tag">' +
      (c.mode === 'solo' ? '单人庆祝' : '多人共同庆祝') + '</span></div>' +
      '<div class="packet-head"><span class="celebrate-art-mini"' + artStyle(item) + '>' + drawShopArt(item, 30) + '</span><div><div class="card-title">' + escapeHtml(item.name) + (c.wish ? ' · ' + escapeHtml(c.wish) : '') + '</div><div class="card-foot" style="margin-top:2px">' + escapeHtml(statusText) + '</div></div></div>' +
      (c.mode === 'group' ? '<div class="celebrate-progress"><div class="celebrate-progress-bar"><span style="width:' + pct + '%"></span></div>' +
        '<div class="celebrate-participants">' + escapeHtml(names.length ? ('已参与：' + names.join('、')) : '等待第一位参与者') + '</div></div>' : '') +
      '<div class="card-btn-row"><span class="muted">' + escapeHtml(memberById(m.sender).name) + ' 发起</span>' + btns + '</div></div>';
  }

  /* ---------------- 消息区交互 ---------------- */
  var quickReactions = ['👍', '❤️', '😂', '🚀', '🎉', '👀', '🔥', '💡'];
  $('reactionPicker').innerHTML = quickReactions.map(function (e) {
    return '<button type="button" data-quick-react="' + e + '">' + e + '</button>';
  }).join('');
  $('messageList').addEventListener('click', function (e) {
    if (state.multiSelect && !e.target.closest('button') && !e.target.closest('input')) {
      var row = e.target.closest('[data-row-msg]');
      if (row) toggleSelectedMsg(row.getAttribute('data-row-msg'));
      return;
    }
    var cardBtn = e.target.closest('[data-card-url]');
    if (cardBtn) { handleCardAction(cardBtn.getAttribute('data-card-url')); return; }
    var chip = e.target.closest('[data-reaction]');
    if (chip) {
      toggleReaction(chip.getAttribute('data-msg'), chip.getAttribute('data-reaction'));
      return;
    }
    var chainBtn = e.target.closest('[data-chain-join]');
    if (chainBtn && !chainBtn.disabled) { joinChain(chainBtn.getAttribute('data-chain-join')); return; }
    var opt = e.target.closest('[data-poll-opt]');
    if (opt && !opt.disabled) { votePoll(opt.getAttribute('data-msg'), opt.getAttribute('data-poll-opt')); return; }
    var closeBtn = e.target.closest('[data-poll-close]');
    if (closeBtn) { closePoll(closeBtn.getAttribute('data-poll-close')); return; }
    var actBtn = e.target.closest('[data-act]');
    if (!actBtn) return;
    var act = actBtn.getAttribute('data-act');
    var msgId = actBtn.getAttribute('data-msg');
    var conv = currentConv();
    if (!conv) return;
    var msg = (state.messages[conv.id] || []).find(function (m) { return m.id === msgId; });
    if (!msg) return;
    if (act === 'acceptGift') {
      msg.meta.gift.accepted = true;
      persistMessageUpdate(conv, msg);  renderChat(); renderNotices();
    } else if (act === 'returnGift') {
      var item = itemById(msg.meta.gift.itemId);
      var cnt = msg.meta.gift.count || 1;
      if (state.wallet.coins < item.price * cnt) { $('syncStatus').textContent = '金币不足，无法回赠'; return; }
      adjustCoins(state.currentUser.id, -item.price * cnt, '回赠礼物：' + item.name);
      appendMessage({ id: uid(), sender: state.currentUser.id, text: '[礼物] ' + item.name, kind: 'gift', time: nowLabel(),
        meta: { gift: { itemId: item.id, count: cnt, accepted: false, returned: true, wish: '回赠给你' } } });
    } else if (act === 'openPacket') {
      if (msg.meta && msg.meta.packet && msg.meta.packet.claiming) return;
      if (msg.meta && msg.meta.packet) msg.meta.packet.claiming = true;
      actBtn.disabled = true;
      claimRedPacket(msg, conv, state.currentUser.id).then(function (r) {
        if (msg.meta && msg.meta.packet) msg.meta.packet.claiming = false;
        if (!r) { renderChat(); return; }
        if (r.status === 'ok' && r.amount > 0) {
          if (typeof r.balance === 'number' && state.currentUser) {
            state.currentUser.coins = r.balance;
            state.wallet.coins = r.balance;
            updateCoinDisplays();
          }
          openPacketOverlay(msg, conv, r.amount);
        } else if (r.status === 'already') {
          showToast('已经领过啦', '每个红包每人限领一次，你已领取 ' + r.amount + ' 金币');
        } else if (r.status === 'sold_out') {
          showToast('已领完', '这个红包已经被领完了');
        }
        renderChat();
      });
    } else if (act === 'packetDetail') {
      msg.meta.packet.detailOpen = !msg.meta.packet.detailOpen;
      persistMessageUpdate(conv, msg);  renderChat();
    } else if (act === 'joinCelebrate') {
      joinCelebration(msg, conv, state.currentUser.id);
    } else if (act === 'replayCelebrate') {
      var cc2 = msg.meta.celebrate;
      if ((cc2.mode === 'solo') || (cc2.participants || []).length <= 2 || (cc2.target || 0) <= 2) {
        showAlert('提示', '单人 / 双人庆祝仅可观看一次', { tone: 'warn' }); return;
      }
      var ci = celebrationById(cc2.type);
      openCelebrateOverlay(ci, ci.name + '庆祝', cc2.wish || '一起庆祝这一刻', { grand: true });
    } else if (act === 'reply') startReply(msg);
    else if (act === 'react') startReaction(msgId, e);
    else if (act === 'forward') openForwardModal([msg]);
    else if (act === 'recall') recallMessage(msg, conv);
  });
  function startReply(msg) {
    var fallback = '';
    if (msg.meta && msg.meta.card) fallback = '[卡片] ' + (msg.meta.card.title || '');
    else if (msg.kind === 'announcement') fallback = '[公告] ' + (msg.text || '');
    else if (msg.meta && msg.meta.fileName) fallback = '[文件] ' + msg.meta.fileName;
    else if (msg.meta && msg.meta.forward) fallback = '[转发] ' + ((msg.meta.forward.title || msg.text || '').slice(0, 60));
    if (!fallback && messageHasImages(msg)) fallback = '[图片]';
    state.quote = { id: msg.id, name: displayNameInConv(currentConv(), memberById(msg.sender)), text: String(msg.text || fallback || '') };
    $('quoteBar').innerHTML = '<span>引用 ' + escapeHtml(state.quote.name) + '：' + escapeHtml(state.quote.text.slice(0, 60)) + '</span><button type="button" class="icon-btn" id="btnClearQuote" title="取消引用">×</button>';
    $('quoteBar').classList.remove('hidden');
    $('btnClearQuote').addEventListener('click', function () { state.quote = null; $('quoteBar').classList.add('hidden'); });
    $('messageInput').focus();
  }
  function startReaction(msgId, anchor) {
    state.reactionTarget = msgId;
    $('emojiPicker').classList.add('hidden'); $('mentionPopover').classList.add('hidden');
    var picker = $('reactionPicker');
    var wasHidden = picker.classList.contains('hidden');
    if (anchor) {
      // 锚定到右键菜单点击处，避免弹到输入框旁边看不见
      var w = Math.min(280, window.innerWidth - 16), h = 46;
      picker.style.left = Math.max(8, Math.min(anchor.clientX - w / 2, window.innerWidth - w - 8)) + 'px';
      picker.style.top = Math.max(8, Math.min(anchor.clientY - h - 8, window.innerHeight - h - 8)) + 'px';
      picker.style.bottom = 'auto';
      picker.classList.add('is-anchored');
    } else {
      picker.classList.remove('is-anchored');
      picker.style.left = ''; picker.style.top = ''; picker.style.bottom = '';
    }
    if (wasHidden) {
      // 等本次点击冒泡走完再显示，防止全局「收起浮层」立刻把它关掉
      setTimeout(function () {
        if (state.reactionTarget === msgId) picker.classList.remove('hidden');
      }, 0);
    } else picker.classList.add('hidden');
  }
  function recallMessage(msg, conv) {
    msg.kind = 'system'; msg.text = '你撤回了一条消息'; msg.meta = { system_event: 'message.recalled' }; msg.reactions = {};
    persistMessageUpdate(conv, msg);  renderChat(); renderConversations();
  }
  $('messageList').addEventListener('change', function (e) {
    var sel = e.target.closest('[data-msg-select]');
    if (sel) { toggleSelectedMsg(sel.getAttribute('data-msg-select')); return; }
    var box = e.target.closest('[data-todo-check]');
    if (!box) return;
    var todoId = box.getAttribute('data-todo-check');
    var todo = state.todos.find(function (t) { return t.id === todoId; });
    if (todo) {
      todo.status = box.checked ? 'done' : 'todo';
      if (isCloud) cloudUpsert('todos', todoRow(todo)).catch(function () {});
    }
    var conv = currentConv();
    if (conv) (state.messages[conv.id] || []).forEach(function (m) {
      if (m.kind === 'todo' && m.meta && m.meta.todoId === todoId) m.meta.todoDone = box.checked;
    });
     renderChat(); renderTodos();
  });
  $('reactionPicker').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-quick-react]');
    if (btn && state.reactionTarget) toggleReaction(state.reactionTarget, btn.getAttribute('data-quick-react'));
    $('reactionPicker').classList.add('hidden');
  });
  function persistMessageUpdate(conv, msg) {
    if (!isCloud) return;
    cloudUpsert('messages', { id: msg.id, conversation_id: conv.id, sender_id: msg.sender, content: msg.text, kind: msg.kind, meta: msg.meta }).catch(function () {});
  }
  function toggleReaction(msgId, emoji) {
    var conv = currentConv(); if (!conv) return;
    var msg = (state.messages[conv.id] || []).find(function (m) { return m.id === msgId; });
    if (!msg) return;
    var before = Object.assign({}, msg.reactions || {});
    var ids = (before[emoji] || []).slice();
    var uid0 = state.currentUser && state.currentUser.id;
    var idx = ids.indexOf(uid0);
    if (idx >= 0) ids.splice(idx, 1); else ids.push(uid0);
    if (!ids.length) delete before[emoji]; else before[emoji] = ids;
    msg.reactions = before;
    msg.meta = Object.assign({}, msg.meta || {}, { reactions: before });
    renderChat();
    if (!isCloud) return;
    // 服务端权威 RPC：普通成员不能 UPDATE 他人消息（messages update own RLS）
    api('/rest/v1/rpc/toggle_message_reaction', {
      method: 'POST', headers: cloudHeaders(),
      body: JSON.stringify({ p_message_id: msgId, p_emoji: emoji })
    }).then(function (res) {
      msg.reactions = (res && res.reactions) || {};
      msg.meta = Object.assign({}, msg.meta || {}, { reactions: msg.reactions });
      renderChat();
    }).catch(function (err) {
      msg.reactions = before;
      msg.meta = Object.assign({}, msg.meta || {}, { reactions: before });
      renderChat();
      showAlert('表情回应失败', (err && err.message) || '请稍后重试', { tone: 'warn' });
    });
  }
  function votePoll(msgId, optionId) {
    var conv = currentConv(); if (!conv) return;
    var msg = (state.messages[conv.id] || []).find(function (m) { return m.id === msgId; });
    if (!msg || !msg.meta || !msg.meta.poll) return;
    var p = msg.meta.poll;
    if (p.closed || (p.closesAt && new Date(p.closesAt).getTime() < Date.now())) return;
    var optId = Number(optionId);
    var old = p.myOptionIds || [];
    var next;
    if (p.multiple) next = old.indexOf(optId) >= 0 ? old.filter(function (x) { return x !== optId; }) : old.concat([optId]);
    else next = old.indexOf(optId) >= 0 ? [] : [optId];
    p.options.forEach(function (o) { o.votes = Math.max(0, o.votes - (old.indexOf(o.id) >= 0 ? 1 : 0)); });
    next.forEach(function (id) {
      var o = p.options.find(function (x) { return x.id === id; });
      if (o) o.votes += 1;
    });
    p.myOptionIds = next;
    p.totalVoters = Math.max(0, p.totalVoters - (old.length ? 1 : 0)) + (next.length ? 1 : 0);
    persistMessageUpdate(conv, msg);  renderChat();
  }
  function closePoll(msgId) {
    var conv = currentConv(); if (!conv) return;
    var msg = (state.messages[conv.id] || []).find(function (m) { return m.id === msgId; });
    if (!msg || !msg.meta || !msg.meta.poll) return;
    msg.meta.poll.closed = true;
    persistMessageUpdate(conv, msg);  renderChat();
  }

  /* ---------------- 右键菜单 ---------------- */
  var ctxMenu = $('contextMenu');
  function closeContextMenu() { ctxMenu.classList.add('hidden'); ctxMenu.innerHTML = ''; }
  function showContextMenu(x, y, items) {
    ctxMenu.innerHTML = items.map(function (it) {
      if (it.sep) return '<div class="ctx-sep"></div>';
      return '<button type="button" class="ctx-item' + (it.danger ? ' danger' : '') + '" data-ctx="' + escapeHtml(it.id) + '">' +
        (it.icon ? ico(it.icon) : '<span style="width:14px"></span>') + '<span>' + escapeHtml(it.label) + '</span></button>';
    }).join('');
    ctxMenu.classList.remove('hidden');
    var rect = ctxMenu.getBoundingClientRect();
    ctxMenu.style.left = Math.max(6, Math.min(x, window.innerWidth - rect.width - 10)) + 'px';
    ctxMenu.style.top = Math.max(6, Math.min(y, window.innerHeight - rect.height - 10)) + 'px';
    Array.prototype.forEach.call(ctxMenu.querySelectorAll('[data-ctx]'), function (btn) {
      btn.addEventListener('click', function () {
        var item = items.find(function (i) { return i.id === btn.getAttribute('data-ctx'); });
        closeContextMenu();
        if (item && item.run) item.run();
      });
    });
  }
  function copyText(text) {
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      ta.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(fallback);
    else fallback();
    $('syncStatus').textContent = '已复制';
    setTimeout(function () { $('syncStatus').textContent = '实时同步已连接'; }, 1800);
  }
  function openMessageContextMenu(ev, msgId) {
    var conv = currentConv(); if (!conv) return;
    var msg = (state.messages[conv.id] || []).find(function (m) { return m.id === msgId; });
    if (!msg) return;
    var mine = state.currentUser && msg.sender === state.currentUser.id;
    var text = msg.text || (msg.meta && (msg.meta.fileName || (msg.meta.poll && '[投票] ' + msg.meta.poll.title) ||
      (msg.meta.forward && msg.meta.forward.title) || (msg.meta.todoTitle && '[群待办] ' + msg.meta.todoTitle))) || '';
    var items = [];
    if (text && msg.kind !== 'system') items.push({ id: 'copy', label: '复制', icon: 'copy', run: function () { copyText(text); } });
    items.push({ id: 'reply', label: '引用', icon: 'reply', run: function () { startReply(msg); } });
    items.push({ id: 'react', label: '表情回应', icon: 'star', run: function () { startReaction(msg.id, ev); } });
    items.push({ id: 'forward', label: '转发', icon: 'forward', run: function () { openForwardModal([msg]); } });
    items.push({ id: 'multi', label: '多选消息', icon: 'check', run: function () { setMultiSelect(true); toggleSelectedMsg(msg.id); } });
    if (conv.type === 'group' && canManageEssence(conv) && msg.kind !== 'system') {
      var added = isGroupEssence(conv.id, msg.id);
      items.push({ id: 'essence', label: added ? '取消群精华' : '设为群精华', icon: 'star',
        run: function () { toggleGroupEssence(conv, [msg.id], !added); } });
    }
    if (!mine) {
      items.push({ id: 'shake', label: '发送震动提醒', icon: 'target', run: function () { triggerShake(conv, true); } });
      if (msg.kind !== 'system') items.push({ id: 'report', label: '举报消息', icon: 'report', run: function () { openReportModal(msg, conv); } });
    }
    if (mine) {
      items.push({ sep: true });
      items.push({ id: 'recall', label: '撤回', icon: 'recall', run: function () { recallMessage(msg, conv); } });
    }
    showContextMenu(ev.clientX, ev.clientY, items);
  }
  function openReportModal(msg, conv) {
    if (!msg || !conv || !state.currentUser) return;
    state.reportTarget = { msgId: msg.id, convId: conv.id };
    var sender = memberById(msg.sender);
    var snippet = msg.text || (msg.meta && (msg.meta.fileName || (msg.meta.poll && '[投票]') || (msg.meta.gift && '[礼物]'))) || '[消息]';
    $('reportTargetInfo').innerHTML = '被举报人：<strong>' + escapeHtml(sender.name) + '</strong> · 来自「' + escapeHtml(convDisplayName(conv)) + '」<br>内容摘录：' + escapeHtml(snippet.slice(0, 70));
    $('reportDetail').value = '';
    var first = $('reportModal').querySelector('input[name="reportReason"]');
    if (first) first.checked = true;
    $('reportHint').textContent = '举报会直接送达管理员后台，你的身份对普通成员不可见。';
    $('reportModal').classList.remove('hidden');
  }
  // 屏蔽弹窗里的「举报对方」：以人为举报对象，不必绑定某一条消息
  function openUserReportModal(conv, targetId) {
    if (!conv || !targetId || !state.currentUser) return;
    var target = memberById(targetId);
    state.reportTarget = { convId: conv.id, msgId: '', targetUserId: targetId };
    $('reportTargetInfo').innerHTML = '被举报人：<strong>' + escapeHtml(target.name) + '</strong> · 来自临时会话「' + escapeHtml(convDisplayName(conv)) + '」<br>请说明骚扰或其他违规行为，便于管理员核实处理。';
    $('reportDetail').value = '';
    var har = $('reportModal').querySelector('input[name="reportReason"][value="骚扰或辱骂"]');
    if (har) har.checked = true;
    $('reportHint').textContent = '举报会直接送达管理员后台，你的身份对普通成员不可见。';
    $('reportModal').classList.remove('hidden');
  }
  function submitReport() {
    var t = state.reportTarget;
    if (!t || !state.currentUser) return;
    var conv = state.conversations.find(function (c) { return c.id === t.convId; });
    var msg = t.targetUserId ? null : (state.messages[t.convId] || []).find(function (m) { return m.id === t.msgId; });
    if (!conv || (!msg && !t.targetUserId)) { $('reportModal').classList.add('hidden'); return; }
    var reasonEl = $('reportModal').querySelector('input[name="reportReason"]:checked');
    var reason = reasonEl ? reasonEl.value : '其他';
    var detail = $('reportDetail').value.trim();
    var isUserReport = !!t.targetUserId;
    var targetUserId = isUserReport ? t.targetUserId : msg.sender;
    var sender = memberById(targetUserId);
    var snippet = isUserReport ? '临时会话骚扰 / 不当行为举报' : (msg.text || (msg.meta && msg.meta.fileName) || '[卡片消息]');
    var convList = state.messages[conv.id] || [];
    var msgIdx = isUserReport ? -1 : convList.findIndex(function (x) { return x.id === msg.id; });
    var packCtx = function (m) {
      var sd = memberById(m.sender);
      return { senderId: m.sender, name: sd.name, time: m.time || '', kind: m.kind || 'text',
        text: String(m.text || (m.meta && m.meta.fileName) || '[卡片消息]').slice(0, 600) };
    };
    var ctxBefore = msgIdx >= 0 ? convList.slice(Math.max(0, msgIdx - 6), msgIdx).map(packCtx) : [];
    var ctxAfter = msgIdx >= 0 ? convList.slice(msgIdx + 1, msgIdx + 4).map(packCtx) : [];
    var report = {
      id: uid(), convId: conv.id, convName: convDisplayName(conv), msgId: isUserReport ? '' : msg.id,
      reporterId: state.currentUser.id, reporterName: state.currentUser.name,
      targetId: targetUserId, targetName: sender.name, targetType: isUserReport ? 'user' : 'message',
      snippet: snippet.slice(0, 120), reason: reason, detail: detail,
      msgTime: isUserReport ? nowLabel() : (msg.time || nowLabel()), contextBefore: ctxBefore, contextAfter: ctxAfter,
      status: 'open', time: nowLabel()
    };
    state.reports.unshift(report);
    if (isCloud) {
      api('/rest/v1/reports', {
        method: 'POST', headers: Object.assign({ Prefer: 'return=representation' }, cloudHeaders()),
        body: JSON.stringify({ id: report.id, reporter_id: state.currentUser.id, conv_id: conv.id, conv_name: convDisplayName(conv),
          target_type: report.targetType, target_id: isUserReport ? targetUserId : msg.id, target_user_id: targetUserId,
          target_name: sender.name, reporter_name: state.currentUser.name, snippet: snippet.slice(0, 120),
          reason: reason, detail: detail, msg_time: report.msgTime,
          context_before: JSON.stringify(ctxBefore), context_after: JSON.stringify(ctxAfter), status: 'open' })
      }).catch(function () {});
    }
    adminLog('收到举报', reason + ' · ' + sender.name + ' @ ' + convDisplayName(conv));
    var admins = state.members.filter(function (m) { return m.role === 'admin'; });
    admins.forEach(function (a) {
      pushNotice({ type: 'report', title: isUserReport ? '新的用户举报' : '新的消息举报', body: reason + '：' + sender.name + '（' + convDisplayName(conv) + '）', urgent: true }, a.id);
    });
    if (!admins.length) pushNotice({ type: 'report', title: '举报已提交', body: reason + '，管理员可在后台受理' });
    $('reportModal').classList.add('hidden');
    updateBadges();
        $('syncStatus').textContent = '举报已提交给管理员';
  }
  $('btnCancelReport').addEventListener('click', function () { $('reportModal').classList.add('hidden'); });
  $('btnCloseReport').addEventListener('click', function () { $('reportModal').classList.add('hidden'); });
  $('btnConfirmReport').addEventListener('click', submitReport);
  /* 临时会话右上角「屏蔽对方」确认弹窗 */
  var blockDialogTarget = null;
  function openBlockDialog(targetId) {
    var conv = currentConv(), m = memberById(targetId);
    if (!conv || !m || !state.currentUser) return;
    blockDialogTarget = { convId: conv.id, targetId: targetId };
    $('blockConfirmTarget').innerHTML = '确定屏蔽 <strong>' + escapeHtml(m.name) + '</strong>（' + escapeHtml(m.code || m.email || '') + '）吗？';
    $('blockConfirmModal').classList.remove('hidden');
  }
  $('btnConvBlock').addEventListener('click', function () { openBlockDialog($('btnConvBlock').getAttribute('data-block-id')); });
  $('btnCancelBlock').addEventListener('click', function () { $('blockConfirmModal').classList.add('hidden'); });
  $('btnBlockReport').addEventListener('click', function () {
    var t = blockDialogTarget;
    $('blockConfirmModal').classList.add('hidden');
    if (!t) return;
    var c = state.conversations.find(function (x) { return x.id === t.convId; });
    if (c) openUserReportModal(c, t.targetId);
  });
  $('btnConfirmBlock').addEventListener('click', function () {
    var t = blockDialogTarget; if (!t) return;
    var m = memberById(t.targetId); if (!m) return;
    var me = state.currentUser && state.currentUser.id;
    $('blockConfirmModal').classList.add('hidden');
    callRpc('block_member', { p_code: m.code || m.email }, '已屏蔽', m.name + ' 已加入「屏蔽的人」', function () {
      state.blocks = state.blocks.filter(function (b) { return !(b.blockerId === me && b.blockedId === t.targetId); });
      state.blocks.push({ id: uid(), blockerId: me, blockedId: t.targetId, createdAt: new Date().toISOString() });
      state.friendships = state.friendships.filter(function (f) {
        return !((f.requesterId === me && f.addresseeId === t.targetId) || (f.addresseeId === me && f.requesterId === t.targetId));
      });
      state.conversations = state.conversations.filter(function (c) { return c.id !== t.convId; });
      delete state.messages[t.convId];
      if (state.activeConv === t.convId) {
        state.activeConv = '';
        if (state.conversations.length) selectConversation(state.conversations[0].id);
      }
      renderConversations(); renderChat(); updateBadges();
    });
  });
  function openConvContextMenu(ev, convId) {
    var conv = state.conversations.find(function (c) { return c.id === convId; });
    if (!conv) return;
    var otherId = conv.type === 'direct'
      ? (conv.memberIds.find(function (id) { return !state.currentUser || id !== state.currentUser.id; }) || conv.memberIds[0]) : null;
    var saveConv = function () {
      if (isCloud) cloudUpsert('conversations', convRow(conv)).catch(function () {});
       renderConversations(); renderChat();
    };
    var items = [
      { id: 'pin', label: conv.pinned ? '取消置顶' : '置顶会话', icon: 'pin', run: function () { conv.pinned = !conv.pinned; saveConv(); } },
      { id: 'mute', label: conv.muted ? '取消免打扰' : '消息免打扰', icon: 'mute', run: function () { conv.muted = !conv.muted; saveConv(); } },
      { id: 'unread', label: '标记为未读', icon: 'message', run: function () { state.manualUnread[conv.id] = true; renderConversations(); updateBadges(); } },
      { id: 'shake', label: '发送震动提醒', icon: 'target', run: function () { selectConversation(conv.id); triggerShake(conv, false); } },
      { id: 'detail', label: '会话详情', icon: 'eye', run: function () { selectConversation(conv.id); $('detailPanel').classList.remove('hidden'); } }
    ];
    if (otherId) items.push({ id: 'fav', label: isFavorite(otherId) ? '取消特别关心' : '设为特别关心', icon: 'star', run: function () { toggleFavorite(otherId); } });
    if (conv.type === 'group') {
      items.push({ id: 'gsettings', label: '群设置', icon: 'users', run: function () { selectConversation(conv.id); openGroupSettings(); } });
      items.push({ id: 'ann', label: '群公告', icon: 'megaphone', run: function () { selectConversation(conv.id); openAnnouncement(); } });
    }
    items.push({ sep: true });
    items.push({ id: 'remove', label: conv.type === 'group' ? '移除会话' : '删除会话', icon: 'trash', danger: true, run: function () {
      askConfirm('移除会话', '确定从列表中移除该会话？', { tone: 'danger' }).then(function (ok) {
        if (!ok) return;
        state.conversations = state.conversations.filter(function (c) { return c.id !== conv.id; });
        delete state.messages[conv.id];
        if (state.activeConv === conv.id) { state.activeConv = null; renderChat(); }
        renderConversations();
      });
    }});
    showContextMenu(ev.clientX, ev.clientY, items);
  }
  document.addEventListener('contextmenu', function (e) {
    if (e.target.closest('#contextMenu')) { e.preventDefault(); return; }
    var row = e.target.closest('[data-row-msg]');
    if (row && $('messageList').contains(row)) { e.preventDefault(); openMessageContextMenu(e, row.getAttribute('data-row-msg')); return; }
    var convItem = e.target.closest('[data-conv]');
    if (convItem && $('conversationList').contains(convItem)) { e.preventDefault(); openConvContextMenu(e, convItem.getAttribute('data-conv')); }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('#contextMenu, #btnComposerMore, [data-gsm-more], #railAvatar')) closeContextMenu();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeContextMenu(); $('shakeOverlay').classList.add('hidden'); }
  });

  /* ---------------- 多选与转发（QQ 式） ---------------- */
  function setMultiSelect(on) {
    state.multiSelect = !!on;
    if (!state.multiSelect) state.selectedMsgIds = [];
    $('multiBar').classList.toggle('hidden', !state.multiSelect);
    updateMultiBar();
    renderChat();
  }
  function updateMultiBar() {
    $('multiBarLabel').textContent = '已选 ' + state.selectedMsgIds.length + ' 条消息';
    $('btnMergeForward').disabled = state.selectedMsgIds.length === 0;
    var essBtn = $('btnMultiEssence');
    if (essBtn) {
      var conv = currentConv();
      essBtn.classList.toggle('hidden', !canManageEssence(conv));
      var allAdded = conv && state.selectedMsgIds.length > 0 && state.selectedMsgIds.every(function (id) { return isGroupEssence(conv.id, id); });
      essBtn.textContent = allAdded ? '取消精华' : '设为精华';
      essBtn.disabled = state.selectedMsgIds.length === 0;
    }
  }
  function toggleSelectedMsg(msgId) {
    var idx = state.selectedMsgIds.indexOf(msgId);
    if (idx >= 0) state.selectedMsgIds.splice(idx, 1); else state.selectedMsgIds.push(msgId);
    updateMultiBar(); renderChat();
  }
  function forwardSummary(msgs) {
    return msgs.map(function (m) {
      var text = m.text || (m.meta && m.meta.fileName ? '[文件] ' + m.meta.fileName
        : (m.kind === 'poll' ? '[投票] ' + ((m.meta && m.meta.poll && m.meta.poll.title) || '')
        : (m.kind === 'todo' ? '[群待办] ' + ((m.meta && m.meta.todoTitle) || '')
        : (m.kind === 'forward' ? '[转发卡片]' : '[消息]'))));
      return { name: memberById(m.sender).name, text: text.slice(0, 120) };
    });
  }
  function forwardTargetAvatar(conv) {
    if (conv.isAssistant) return assistantAvatar(false);
    if (conv.type === 'group') return convAvatarHtml(conv, 'avatar fw-avatar', true);
    var otherId = (conv.memberIds || []).find(function (id) {
      return !state.currentUser || id !== state.currentUser.id;
    }) || (conv.memberIds || [])[0];
    return avatarHtml(memberById(otherId), true);
  }
  function updateForwardSelectionUi() {
    var ids = Object.keys(state.forwardSelected || {}).filter(function (k) { return state.forwardSelected[k]; });
    var countEl = $('forwardSelectedCount');
    if (countEl) countEl.textContent = '已选 ' + ids.length + ' 个';
    var btn = $('btnConfirmForward');
    if (btn) btn.disabled = ids.length === 0;
  }
  function renderForwardTargets(query) {
    var q = String(query || '').trim().toLowerCase();
    var all = state.conversations.filter(function (c) {
      return !q || convDisplayName(c).toLowerCase().indexOf(q) >= 0;
    });
    var groups = [
      { label: '聊群', list: all.filter(function (c) { return c.type === 'group' && !c.isAssistant; }) },
      { label: '单聊与临时会话', list: all.filter(function (c) { return c.type !== 'group' && !c.isAssistant; }) },
      { label: '官方客服会话', list: all.filter(function (c) { return !!c.isAssistant; }) }
    ];
    var html = '';
    groups.forEach(function (g) {
      if (!g.list.length) return;
      html += '<div class="fw-group-label"><span>' + escapeHtml(g.label) + '</span><small>' + g.list.length + '</small></div>';
      html += g.list.map(function (c) {
        var sel = !!(state.forwardSelected && state.forwardSelected[c.id]);
        var sub = c.isAssistant ? 'TeamFlow 小助手'
          : (c.type === 'group' ? ((c.id === state.activeConv ? '本群 · ' : '') + (c.memberIds ? c.memberIds.length : 0) + ' 人') : '单聊');
        return '<label class="fw-target' + (sel ? ' selected' : '') + '" data-fw-id="' + escapeHtml(c.id) + '">' +
          '<input type="checkbox" class="fw-checkbox" value="' + escapeHtml(c.id) + '"' + (sel ? ' checked' : '') + ' />' +
          forwardTargetAvatar(c) +
          '<span class="fw-target-main"><strong>' + escapeHtml(convDisplayName(c)) + '</strong><small>' + escapeHtml(sub) + '</small></span>' +
          '<span class="fw-check-mark" aria-hidden="true"></span></label>';
      }).join('');
    });
    var root = $('forwardChecklist');
    if (!html) html = '<div class="fw-empty">' + (q ? '没有匹配的会话或聊群' : '暂无可转发的会话') + '</div>';
    root.innerHTML = html;
    Array.prototype.forEach.call(root.querySelectorAll('.fw-target'), function (el) {
      var cb = el.querySelector('.fw-checkbox');
      cb.addEventListener('change', function () {
        if (cb.checked) state.forwardSelected[cb.value] = true;
        else delete state.forwardSelected[cb.value];
        el.classList.toggle('selected', cb.checked);
        updateForwardSelectionUi();
      });
    });
    updateForwardSelectionUi();
  }
  function openForwardModal(msgs) {
    if (!msgs || !msgs.length) return;
    state.forwardSource = msgs;
    state.forwardSelected = {};
    var lines = forwardSummary(msgs);
    $('forwardModalTitle').textContent = msgs.length > 1 ? '合并转发（' + msgs.length + ' 条）' : '转发消息';
    $('forwardPreview').innerHTML = '<div class="fw-preview-label">转发内容</div><div class="fw-preview-text">' +
      (msgs.length === 1
        ? '<strong>' + escapeHtml(lines[0].name) + '</strong>：' + escapeHtml(lines[0].text)
        : '将把 ' + msgs.length + ' 条消息合并为一张卡片发送') + '</div>';
    var search = $('forwardSearch');
    if (search) search.value = '';
    renderForwardTargets('');
    $('forwardModal').classList.remove('hidden');
    setTimeout(function () { if (search) search.focus(); }, 30);
  }
  function appendToConversation(convId, msg) {
    if (!state.messages[convId]) state.messages[convId] = [];
    state.messages[convId].push(msg);
    if (isCloud) {
      api('/rest/v1/messages', {
        method: 'POST', headers: Object.assign({ Prefer: 'return=representation' }, cloudHeaders()),
        body: JSON.stringify({ id: msg.id, conversation_id: convId, sender_id: state.currentUser.id, content: msg.text, kind: msg.kind, meta: msg.meta || null })
      }).catch(function (err) { $('syncStatus').textContent = '同步失败：' + err.message; });
    }
    var conv = state.conversations.find(function (c) { return c.id === convId; });
    markConvRead(convId, msg.createdAt || new Date().toISOString());
    if (conv) conv.unread = unreadMessagesInConv(conv, state.messages[convId] || [], state.convReadAt[convId]);
    if (conv && convIsFavorite(conv) && state.activeConv !== convId) flashWindow();
    renderChat(); renderConversations();   }
  $('btnMultiSelect').addEventListener('click', function () {
    if (!currentConv()) return;
    setMultiSelect(!state.multiSelect);
  });
  $('btnCancelMulti').addEventListener('click', function () { setMultiSelect(false); });
  $('btnMergeForward').addEventListener('click', function () {
    var conv = currentConv(); if (!conv || !state.selectedMsgIds.length) return;
    var msgs = (state.messages[conv.id] || []).filter(function (m) { return state.selectedMsgIds.indexOf(m.id) >= 0; });
    openForwardModal(msgs);
  });
  $('btnMultiEssence').addEventListener('click', function () {
    var conv = currentConv(); if (!conv || !state.selectedMsgIds.length || !canManageEssence(conv)) return;
    var allAdded = state.selectedMsgIds.every(function (id) { return isGroupEssence(conv.id, id); });
    toggleGroupEssence(conv, state.selectedMsgIds.slice(), !allAdded);
  });
  function closeForwardModal() {
    $('forwardModal').classList.add('hidden');
    state.forwardSelected = {};
    state.forwardSource = null;
  }
  $('btnCloseForward').addEventListener('click', closeForwardModal);
  $('btnCancelForward').addEventListener('click', closeForwardModal);
  var forwardSearchInput = $('forwardSearch');
  if (forwardSearchInput) forwardSearchInput.addEventListener('input', function () { renderForwardTargets(this.value); });
  $('btnConfirmForward').addEventListener('click', function () {
    var ids = Object.keys(state.forwardSelected || {}).filter(function (k) { return state.forwardSelected[k]; });
    if (!ids.length) return;
    var msgs = state.forwardSource || [];
    var lines = forwardSummary(msgs);
    var title = msgs.length > 1 ? '合并转发 · ' + msgs.length + ' 条消息' : '转发：' + lines[0].text.slice(0, 28);
    ids.forEach(function (convId) {
      appendToConversation(convId, {
        id: uid(), sender: state.currentUser.id, text: '[合并转发] ' + title, kind: 'forward',
        meta: { forward: { title: title, lines: lines, single: msgs.length === 1 } }, time: nowLabel()
      });
    });
    setMultiSelect(false);
    closeForwardModal();
  });

  /* ---------------- 会话详情 ---------------- */
  function convRow(conv) {
    return {
      id: conv.id, name: conv.name, type: conv.type, created_by: conv.ownerId || (state.currentUser && state.currentUser.id),
      pinned: !!conv.pinned, muted: !!conv.muted, slow_mode: !!conv.slowMode,
      announcement: conv.announcement || '', announcement_urgent: !!conv.announcementUrgent,
      announcement_pinned: !!conv.announcementPinned,
      announcement_acks: conv.announcementAck || [],
      description: conv.desc || '', allow_invite: conv.allowInvite !== false,
      mute_all: !!conv.muteAll, invite_confirm: !!conv.inviteConfirm,
      show_level_badge: conv.showLevelBadge !== false,
      avatar_url: conv.avatarUrl || '', avatar_color: conv.avatarColor || '#3370ff'
    };
  }
  var GROUP_AVATAR_COLORS = ['#3370ff', '#5b8cff', '#8a6bff', '#e0524d', '#f08b3c', '#2b9e86', '#5a6478'];
  function convAvatarHtml(conv, extraCls, round) {
    var url = conv && conv.avatarUrl ? teamImageUrl(conv.avatarUrl) : '';
    var label = (conv && conv.name || '群').slice(0, 1);
    return '<span class="' + (extraCls || 'avatar') + (round ? ' round' : '') + '" style="background:' +
      escapeHtml((conv && conv.avatarColor) || '#3370ff') + '">' + escapeHtml(label) +
      (url ? '<img class="avatar-img" src="' + escapeHtml(url) + '" alt="" onerror="this.remove()" />' : '') + '</span>';
  }
  function isGroupOwner(conv) {
    return !!(conv && conv.type === 'group' && state.currentUser && conv.ownerId === state.currentUser.id);
  }
  function isGroupAdminOf(conv) {
    if (!conv || conv.type !== 'group' || !state.currentUser) return false;
    if (isGroupOwner(conv) || isAdmin()) return true;
    var r = (conv.memberRoles || {})[state.currentUser.id];
    return r === 'admin' || r === 'owner';
  }
  function canManageGroupSettings(conv) {
    return isGroupAdminOf(conv);
  }
  function groupRoleLabel(conv, uid0) {
    if (!conv || conv.type !== 'group') return '';
    if (conv.ownerId === uid0) return '群主';
    var r = (conv.memberRoles || {})[uid0];
    return r === 'admin' ? '管理员' : '';
  }
  function groupRoleRank(conv, uid0) {
    var label = groupRoleLabel(conv, uid0);
    return label === '群主' ? 0 : (label === '管理员' ? 1 : 2);
  }
  function isMemberMuted(conv, id) {
    var until = (conv.memberMute || {})[id];
    if (!until) return false;
    if (until === 'forever') return true;
    if (Number(until) > Date.now()) return true;
    delete conv.memberMute[id];
    return false;
  }
  function renderDetail(conv) {
    if (!conv) { $('detailBody').innerHTML = ''; return; }
    var members = conv.memberIds.map(memberById).sort(function (a, b) {
      return groupRoleRank(conv, a.id) - groupRoleRank(conv, b.id);
    });
    var isGroup = conv.type === 'group';
    var html = '';
    if (isGroup) {
      var gfSub = groupFilePlanOf(conv.id);
      var gfPlan = groupFileCurrentPlan(conv.id);
      var gfNow = Date.now();
      var gfRows = state.groupFiles.filter(function (f) { return f.convId === conv.id && new Date(f.expiresAt).getTime() > gfNow; });
      var gfSize = gfRows.reduce(function (s, f) { return s + (f.fileSize || 0); }, 0);
      var isLobbyConv = !!(conv.isLobby || conv.is_lobby || conv.id === LOBBY_ID);
      var latestGlobal = isLobbyConv ? state.globalAnnouncements.slice().sort(function (a, b) {
        if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      })[0] : null;
      html = '<div class="qq-side-card">' +
        '<div class="qq-card-section"><div class="qq-card-head"><strong>群公告</strong>' +
        (canManageGroupSettings(conv) ? '<button type="button" class="hm-mini-btn" data-dact="announcement">编辑</button>' : '') + '</div>' +
        (conv.announcement ? '<div class="qq-announce-box">' + (conv.announcementPinned ? '<span class="ann-pin-tag">置顶</span>' : '') + renderAnnouncementRich(conv.announcement, '', true) +
          '<div class="ann-ack-row"><span class="chat-ann-count">已确认 ' + (conv.announcementAck || []).length + ' / ' + members.length + ' 人</span>' +
          ((conv.announcementAck || []).indexOf(state.currentUser.id) >= 0 ? '<span class="ann-ack-done">✓ 已确认</span>' : '<button type="button" class="ann-ack-btn" data-ack-ann="side">确认已读</button>') +
          '</div></div>'
          : '<div class="qq-announce-empty">群主暂未发布群公告</div>') +
        (latestGlobal ? '<div class="qq-global-ann"><b>全站公告</b> · ' + escapeHtml(latestGlobal.title || '公告') + '</div>' : '') +
        '</div>' +
        (function () {
          var ge = state.groupEssences[conv.id] || [];
          var quota = groupEssenceQuota(conv.id);
          var lv = groupLevelOf(conv.id);
          var first = ge.length ? essencePreview(conv, ge[0].messageId) : null;
          return '<div class="qq-card-section"><div class="qq-card-head"><strong>群精华</strong>' +
            '<button type="button" class="hm-mini-btn" data-dact="groupEssence">查看</button></div>' +
            '<div class="qq-gf-brief"><span class="tag-badge' + (ge.length ? ' admin' : '') + '">' + escapeHtml(lv.badge) + '</span>' +
            '<small>' + ge.length + ' / ' + quota + ' 条</small></div>' +
            '<div class="qq-gf-meta">' + (first ? escapeHtml(first.sender.name + '：' + first.text.slice(0, 46)) : '右键消息或勾选多条消息设为精华') + '</div></div>';
        })() +
        '<div class="qq-card-section"><div class="qq-card-head"><strong>群文件</strong>' +
        '<button type="button" class="hm-mini-btn" data-dact="groupFiles">查看</button></div>' +
        '<div class="qq-gf-brief"><span class="tag-badge' + ((gfSub || isLobbyConv) ? ' admin' : '') + '">' + escapeHtml(gfPlan.name) + '</span>' +
        '<small>' + (isLobbyConv ? '统一大群 · 长期有效' : (gfSub ? ('有效期至 ' + escapeHtml(formatCloudDate(gfSub.paid_until))) : '免费 3 小时 · 到期自动清理')) + '</small></div>' +
        '<div class="qq-gf-meta">' + gfRows.length + ' 个文件 · ' + formatBytes(gfSize) + ' · ' +
        (isLobbyConv ? '主管理员可免费调整' : (canUpgradeGroupFiles(conv) ? '可升级至 24 小时 / 7 天 / 30 天' : '仅群主 / 群管理可升级')) + '</div></div>' +
        '<div class="qq-card-section"><div class="qq-card-head"><strong>群成员（' + members.length + '）</strong>' +
        '<button type="button" class="hm-mini-btn" data-dact="invite">+ 邀请</button></div>' +
        '<div class="qq-member-list">' + members.map(function (m) {
          return '<div class="qq-member" data-dact="memberCard" data-id="' + escapeHtml(m.id) + '" title="' + escapeHtml(displayNameInConv(conv, m)) + '">' +
            avatarWithStatus(displayMemberForConv(conv, m), true) +
            '<div class="qq-member-name">' + medalsHtml(conv, m, 'mini') + '<span class="qq-member-text">' + escapeHtml(displayNameInConv(conv, m)) + '</span></div>' +
            '</div>';
        }).join('') + '</div></div>' +
        '<div class="qq-card-foot"><button type="button" class="hm-manage-btn" data-dact="groupSettings">群管理</button></div></div>' +
        '<div class="detail-block"><div class="detail-section-title"><span>本群设置</span></div>' +
        '<label class="detail-setting"><span>置顶会话</span><input type="checkbox" data-setting="pinned"' + (conv.pinned ? ' checked' : '') + '/></label>' +
        '<label class="detail-setting"><span>消息免打扰</span><input type="checkbox" data-setting="muted"' + (conv.muted ? ' checked' : '') + '/></label>' +
        (canManageEssence(conv) ? '<label class="detail-setting"><span>佩戴群等级头衔</span><input type="checkbox" data-setting="showLevelBadge"' + (conv.showLevelBadge !== false ? ' checked' : '') + '/></label>' : '') +
        '<button type="button" class="hm-action-btn" data-dact="groupTodo"><span>+</span>发起群待办</button></div>';
    } else {
      var otherDetail = conv.type === 'direct' ? memberById(conv.memberIds.find(function (id) { return !state.currentUser || id !== state.currentUser.id; }) || conv.memberIds[0]) : null;
      var canAddFriend = !!(otherDetail && otherDetail.id && otherDetail.id !== (state.currentUser && state.currentUser.id) &&
        !isFriend(otherDetail.id) && !isAssistantIdentityMember(conv, otherDetail) && !conv.isAssistant);
      html = '<div class="detail-section-title"><span>会话设置</span></div>' +
        '<label class="detail-setting"><span>置顶会话</span><input type="checkbox" data-setting="pinned"' + (conv.pinned ? ' checked' : '') + '/></label>' +
        '<label class="detail-setting"><span>免打扰</span><input type="checkbox" data-setting="muted"' + (conv.muted ? ' checked' : '') + '/></label>' +
        '<div class="detail-block"><div class="detail-section-title"><span>会话成员（' + members.length + '）</span></div>' +
        members.map(function (m) {
          var isMe = m.id === (state.currentUser && state.currentUser.id);
          var asstIdent = isAssistantIdentityMember(conv, m);
          return '<div class="detail-member">' + avatarWithStatus(displayMemberForConv(conv, m), true) +
            '<div class="detail-member-main"><div class="detail-member-name">' + medalsHtml(conv, m, 'mini') + escapeHtml(displayNameInConv(conv, m)) +
            (asstIdent ? ' <span class="member-code">官方客服</span>' : (m.code ? ' <span class="member-code">' + escapeHtml(m.code) + '</span>' : '')) + '</div>' +
            '<div class="detail-member-meta">' + escapeHtml(STATUS_LABELS[statusOf(m)] || '在线') + '</div></div>' +
            (isMe || asstIdent || conv.isAssistant ? '' : '<button type="button" class="hm-mini-btn" data-dact="poke" data-id="' + escapeHtml(m.id) + '">戳</button>') + '</div>';
        }).join('') + '</div>' +
        (canAddFriend ? '<div class="qq-card-foot"><button type="button" class="hm-manage-btn detail-add-friend" data-dact="addFriend" data-id="' +
          escapeHtml(otherDetail.code || otherDetail.email || otherDetail.id) + '">+ 加为好友</button></div>' : '');
    }
    $('detailBody').innerHTML = html;
    trimMemberBadges($('detailBody'));
    Array.prototype.forEach.call($('detailBody').querySelectorAll('[data-setting]'), function (input) {
      input.addEventListener('change', function () {
        var key = input.getAttribute('data-setting');
        if (key === 'showLevelBadge') { setGroupLevelBadge(conv, input.checked, input); return; }
        conv[key] = input.checked;
        if (isCloud) cloudUpsert('conversations', convRow(conv)).catch(function () {});
         renderConversations(); renderChat();
      });
    });
    Array.prototype.forEach.call($('detailBody').querySelectorAll('[data-dact]'), function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-dact');
        var id = btn.getAttribute('data-id');
        if (act === 'invite') openInvite();
        else if (act === 'groupFiles') openGroupFilesModal(conv.id);
        else if (act === 'groupSettings') openGroupSettings();
        else if (act === 'announcement') openAnnouncement();
        else if (act === 'groupEssence') openGroupEssenceModal(conv.id);
        else if (act === 'groupTodo') openTodoModal(true);
        else if (act === 'addFriend') sendFriendRequestTo(id, '');
        else if (act === 'poke') pokeMember(id, conv);
        else if (act === 'remove') removeMember(id);
        else if (act === 'nickname') openNicknameModal(id);
        else if (act === 'memberCard') {
          if (isAssistantIdentityMember(conv, { id: id })) {
            showAlert(ASSISTANT_NAME, '官方客服');
            return;
          }
          if (id === (state.currentUser && state.currentUser.id)) {
            state.groupSettingsTab = 'nickname'; openGroupSettings();
          } else {
            var rect = btn.getBoundingClientRect();
            showContextMenu(rect.left, rect.bottom + 4,
              [{ id: 'nick', label: '设置群名片', icon: 'at', run: function () { openNicknameModal(id); } }]
                .concat(canPokeTarget(id, conv) ? [{ id: 'poke', label: '戳一戳', icon: 'poke', run: function () { pokeMember(id, conv); } }] : [])
                .concat(canManageGroupSettings(conv) ? [
                { id: 'title', label: '设置群头衔', icon: 'star', run: function () { state.groupSettingsTab = 'nickname'; openGroupSettings(); } },
                { id: 'mute', label: '固定禁言', icon: 'mute', run: function () { state.groupMuteTarget = id; state.groupSettingsTab = 'mute'; openGroupSettings(); } }
              ] : []));
          }
        }
      });
    });
  }
  /* ---------------- 仿 QQ 群设置 ---------------- */
  function saveConvSettings(conv, extra) {
    if (isCloud) cloudUpsert('conversations', convRow(conv)).catch(function () {});
     renderConversations(); renderChat();
    if (state.detailMode === 'manage') renderGroupSettings();
    if (extra) $(extra) && $(extra).classList.add('hidden');
  }
  function upsertGroupMember(conv, userId, patch) {
    var row = Object.assign({ conversation_id: conv.id, user_id: userId }, patch || {});
    return isCloud ? cloudUpsert('conversation_members', row) : Promise.resolve([]);
  }
  function syncDetailToggle() {
    var panel = $('detailPanel'), btn = $('btnToggleDetail');
    if (btn && panel) btn.classList.toggle('active', !panel.classList.contains('hidden'));
  }
  function setDetailMode(mode) {
    state.detailMode = mode;
    var panel = $('detailPanel');
    panel.classList.toggle('is-manage', mode === 'manage');
    $('groupSettingsTabs').classList.toggle('hidden', mode !== 'manage');
    $('detailBody').classList.toggle('hidden', mode === 'manage');
    $('groupSettingsBody').classList.toggle('hidden', mode !== 'manage');
    $('btnDetailBack').classList.toggle('hidden', mode !== 'manage');
  }
  function openGroupSettings() {
    var conv = currentConv();
    if (!conv || conv.type !== 'group') return;
    state.groupSettingsConvId = conv.id;
    state.groupSettingsTab = state.groupSettingsTab || 'info';
    $('detailTitle').textContent = '群管理 · ' + convDisplayName(conv);
    $('detailPanel').classList.remove('hidden');
    setDetailMode('manage'); syncDetailToggle();
    window.dispatchEvent(new Event('tf-layout-change'));
    renderGroupSettings();
  }
  function closeGroupSettings() {
    var conv = currentConv();
    setDetailMode('overview');
    $('detailTitle').textContent = conv ? (conv.type === 'group' ? '群资料概览' : '会话详情') : '会话详情';
    if (conv) renderDetail(conv);
  }
  function renderGroupSettings() {
    var conv = state.conversations.find(function (c) { return c.id === state.groupSettingsConvId; }) || currentConv();
    if (!conv || conv.type !== 'group') return;
    state.groupSettingsConvId = conv.id;
    $('detailTitle').textContent = '群管理 · ' + convDisplayName(conv);
    Array.prototype.forEach.call(document.querySelectorAll('[data-gtab]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-gtab') === state.groupSettingsTab);
    });
    var canManage = canManageGroupSettings(conv);
    var owner = memberById(conv.ownerId);
    var myId = state.currentUser && state.currentUser.id;
    var myNick = (state.groupNicknames[conv.id] || {})[myId] || '';
    var root = $('groupSettingsBody');
    var tab = state.groupSettingsTab;
    if (tab === 'info') {
      var colorSwatches = GROUP_AVATAR_COLORS.map(function (c) {
        return '<button type="button" class="gs-color-swatch' + ((conv.avatarColor || '#3370ff') === c ? ' active' : '') +
          '" data-gscolor="' + c + '" style="background:' + c + '" title="群头像配色"></button>';
      }).join('');
      root.innerHTML = '<div class="gs-group-card"><div class="gs-avatar-col">' + convAvatarHtml(conv, 'gs-avatar') +
        (canManage ? '<button type="button" class="hm-mini-btn" id="btnUploadGroupAvatar">上传群头像</button>' +
          '<input type="file" id="groupAvatarInput" accept="image/*" class="hidden" />' : '') + '</div>' +
        '<div class="gs-group-meta"><div class="gs-group-name">' + escapeHtml(convDisplayName(conv)) + '</div>' +
        '<div class="muted">群号 ' + escapeHtml(conv.id.slice(0, 8).toUpperCase()) + ' · ' + conv.memberIds.length + ' 人 · 群主 ' + escapeHtml(owner.name) + '</div>' +
        (canManage ? '<div class="gs-color-row"><span>头像配色</span>' + colorSwatches + '</div>' +
          (conv.avatarUrl ? '<button type="button" class="link-btn" id="btnResetGroupAvatar">移除上传的群头像</button>' : '') : '') + '</div>' +
        '<button type="button" class="ghost-btn" id="btnCopyGroupId">复制群号</button></div>' +
        '<label class="field-label">群名称</label><div class="inline-input"><input id="gsGroupName" class="text-input" maxlength="30" value="' + escapeHtml(conv.name || '') + '"' + (canManage ? '' : ' disabled') + '/>' +
        (canManage ? '<button type="button" class="ghost-btn" id="btnSaveGroupName">保存</button>' : '') + '</div>' +
        '<label class="field-label">群简介</label><div class="inline-input"><input id="gsGroupDesc" class="text-input" maxlength="120" value="' + escapeHtml(conv.desc || '') + '" placeholder="介绍这个群"' + (canManage ? '' : ' disabled') + '/>' +
        (canManage ? '<button type="button" class="ghost-btn" id="btnSaveGroupDesc">保存</button>' : '') + '</div>' +
        '<div class="settings-block"><div class="settings-block-head"><span>群公告</span>' + (canManage ? '<button type="button" class="hm-mini-btn" id="btnGSEditAnnouncement">编辑群公告</button>' : '') + '</div>' +
        '<div class="settings-lead">' + (conv.announcement ? renderAnnouncementRich(conv.announcement) : '暂无群公告') + '</div></div>' +
        '<div class="settings-block"><div class="settings-block-head"><span>群文件与存储</span>' +
        '<button type="button" class="hm-mini-btn" id="btnGSGroupFiles">打开群文件</button></div>' +
        '<div class="settings-lead">当前方案：<strong>' + escapeHtml(groupFileCurrentPlan(conv.id).name) + '</strong>（' + escapeHtml(groupFileCurrentPlan(conv.id).keep) + '）' +
        (convIsLobby(conv) ? ' · 统一大群默认最高等级，长期有效' : (groupFilePlanOf(conv.id) ? ' · 有效期至 ' + escapeHtml(formatCloudDate(groupFilePlanOf(conv.id).paid_until)) : ' · 免费档，到期自动清理')) +
        (canUpgradeGroupFiles(conv) ? ('。<button type="button" class="link-btn" id="btnGSUpgradeFiles">' + (convIsLobby(conv) ? '免费调整档位' : '升级存储方案') + '</button>')
          : '。仅群主 / 群管理员可升级存储方案') + '</div></div>' +
        '<div class="settings-block"><div class="settings-block-head"><span>群等级与精华</span>' +
        (canManageEssence(conv) ? '<label class="cfg-switch-wrap" title="是否在会话列表与聊天标题右侧佩戴群等级头衔"><input type="checkbox" class="cfg-switch" id="gsLevelBadgeSwitch"' + (conv.showLevelBadge !== false ? ' checked' : '') + '/><span class="cfg-switch-text">佩戴头衔</span></label>' : '') +
        '</div><div class="settings-lead">当前等级：<span class="group-level-badge ' + groupLevelOf(conv.id).cls + '">' + escapeHtml(groupLevelOf(conv.id).badge) + '</span>' +
        ' · 群精华 ' + (state.groupEssences[conv.id] || []).length + ' / ' + groupEssenceQuota(conv.id) + ' 条' +
        ' <button type="button" class="link-btn" id="btnGSGroupEssence">查看群精华</button></div></div>' +
        '<div class="settings-block"><div class="settings-block-head"><span>我在本群的群名片</span></div>' +
        '<div class="inline-input"><input id="gsMyNick" class="text-input" maxlength="16" value="' + escapeHtml(myNick) + '" placeholder="留空使用昵称"/>' +
        '<button type="button" class="ghost-btn" id="btnSaveMyNick">保存名片</button></div></div>';
      var copyBtn = $('btnCopyGroupId');
      if (copyBtn) copyBtn.addEventListener('click', function () { copyText(conv.id.slice(0, 8).toUpperCase()); });
      var uploadGroupAv = $('btnUploadGroupAvatar');
      var groupAvInput = $('groupAvatarInput');
      if (uploadGroupAv && groupAvInput) {
        uploadGroupAv.addEventListener('click', function () { groupAvInput.click(); });
        groupAvInput.addEventListener('change', function () {
          var file = this.files && this.files[0];
          this.value = '';
          if (!file) return;
          if (!/^image\//.test(file.type || '')) { showAlert('提示', '请选择图片文件', { tone: 'warn' }); return; }
          if (file.size > 5 * 1024 * 1024) { showAlert('提示', '群头像不能超过 5 MB', { tone: 'warn' }); return; }
          uploadGroupAv.textContent = '上传中…'; uploadGroupAv.disabled = true;
          uploadTeamImage(file).then(function (path) {
            uploadGroupAv.textContent = '上传群头像'; uploadGroupAv.disabled = false;
            if (!path) { showAlert('上传失败', '请稍后重试', { tone: 'warn' }); return; }
            conv.avatarUrl = path;
            state.teamImageCache[path.slice(8)] = { u: URL.createObjectURL(file), t: Date.now() };
            saveConvSettings(conv); renderGroupSettings();
            showToast('群头像已更新', convDisplayName(conv));
          }).catch(function (err) {
            uploadGroupAv.textContent = '上传群头像'; uploadGroupAv.disabled = false;
            showAlert('上传失败', err.message, { tone: 'warn' });
          });
        });
      }
      var resetGroupAv = $('btnResetGroupAvatar');
      if (resetGroupAv) resetGroupAv.addEventListener('click', function () {
        conv.avatarUrl = ''; saveConvSettings(conv); renderGroupSettings();
      });
      Array.prototype.forEach.call(root.querySelectorAll('[data-gscolor]'), function (sw) {
        sw.addEventListener('click', function () {
          conv.avatarColor = sw.getAttribute('data-gscolor');
          saveConvSettings(conv); renderGroupSettings();
        });
      });
      var saveName = $('btnSaveGroupName');
      if (saveName) saveName.addEventListener('click', function () {
        var v = $('gsGroupName').value.trim();
        if (!v) return;
        conv.name = v; saveConvSettings(conv);
        $('detailTitle').textContent = '群管理 · ' + conv.name;
      });
      var saveDesc = $('btnSaveGroupDesc');
      if (saveDesc) saveDesc.addEventListener('click', function () { conv.desc = $('gsGroupDesc').value.trim(); saveConvSettings(conv); });
      var editAnn = $('btnGSEditAnnouncement');
      if (editAnn) editAnn.addEventListener('click', function () { openAnnouncement(); });
      var openGF = $('btnGSGroupFiles');
      if (openGF) openGF.addEventListener('click', function () { openGroupFilesModal(conv.id); });
      var upgradeGF = $('btnGSUpgradeFiles');
      if (upgradeGF) upgradeGF.addEventListener('click', function () {
        var cur = groupFileCurrentPlan(conv.id);
        openGroupFilePlanModal(conv.id, convIsLobby(conv) ? cur.code : (cur.code === 'temp' ? 'week' : cur.code));
      });
      var openGE = $('btnGSGroupEssence');
      if (openGE) openGE.addEventListener('click', function () { openGroupEssenceModal(conv.id); });
      var badgeSwitch = $('gsLevelBadgeSwitch');
      if (badgeSwitch) badgeSwitch.addEventListener('change', function () {
        setGroupLevelBadge(conv, badgeSwitch.checked, badgeSwitch);
      });
      $('btnSaveMyNick').addEventListener('click', function () {
        var val = $('gsMyNick').value.trim();
        if (!state.groupNicknames[conv.id]) state.groupNicknames[conv.id] = {};
        if (val) state.groupNicknames[conv.id][myId] = val; else delete state.groupNicknames[conv.id][myId];
        upsertGroupMember(conv, myId, { group_nickname: val || null });
        renderChat(); renderGroupSettings();
      });
    } else if (tab === 'nickname') {
      var titles = conv.memberTitles || {};
      var titleTarget = conv.memberIds.indexOf(state.groupTitleTarget) >= 0 ? state.groupTitleTarget : conv.memberIds[0];
      state.groupTitleTarget = titleTarget;
      var memberOpts = conv.memberIds.map(function (id) {
        return '<option value="' + escapeHtml(id) + '"' + (id === titleTarget ? ' selected' : '') + '>' +
          escapeHtml(displayNameInConv(conv, memberById(id))) + '</option>';
      }).join('');
      var titleVal = titles[titleTarget] || '';
      root.innerHTML = '<div class="gs-inline-block"><div class="settings-block-head"><span>我在本群的群名片</span></div>' +
        '<div class="inline-input"><input id="gsMyNickTab" class="text-input" maxlength="16" value="' + escapeHtml(myNick) + '" placeholder="留空则显示昵称" />' +
        '<button type="button" class="ghost-btn" id="btnSaveMyNickTab">保存</button></div>' +
        '<p class="hint" style="margin-bottom:0">群名片只在本群展示，不影响账号昵称。</p></div>' +
        (canManage ? '<div class="gs-inline-block"><div class="settings-block-head"><span>设置群成员头衔</span></div>' +
          '<p class="hint" style="margin:0 0 8px">仅群主与群管理员可编辑，最多 12 个字；留空保存即清除该成员头衔。</p>' +
          '<div class="gs-field"><select id="gsTitleMember" class="text-input">' + memberOpts + '</select></div>' +
          '<div class="gs-field"><div class="inline-input"><input id="gsTitleValue" class="text-input" maxlength="12" value="' + escapeHtml(titleVal) + '" placeholder="例如：活跃之星 / 庆祝达人" />' +
          '<button type="button" class="primary-btn" id="btnSaveMemberTitle">保存头衔</button></div>' +
          '<div class="gs-title-counter" id="gsTitleCounter">' + Array.from(titleVal).length + '/12</div></div>' +
          '<div class="gs-title-preview-label">实时预览</div>' +
          '<div class="gs-title-preview" id="gsTitlePreview"></div></div>' :
          '<div class="gs-inline-block"><div class="settings-block-head"><span>群头衔</span></div>' +
          '<p class="hint" style="margin-bottom:0">群头衔仅群主与群管理员可设置或清除，你可在下方查看本群头衔一览。</p></div>') +
        '<div class="gs-inline-block"><div class="settings-block-head"><span>群内头衔一览</span></div>' +
        conv.memberIds.map(function (id) {
          var m = memberById(id);
          var t = titles[id] || '';
          return '<div class="detail-member">' + avatarWithStatus(m, true) +
            '<div class="detail-member-main"><div class="detail-member-name">' + escapeHtml(displayNameInConv(conv, m)) + '</div>' +
            '<div class="detail-member-meta">' + (t ? '<span class="medal-badge granted">' + escapeHtml(t) + '</span>' : escapeHtml(groupRoleLabel(conv, id) || '普通成员')) + '</div></div>' +
            (canManage && t ? '<button type="button" class="link-btn gs-title-clear-btn" data-clear-title="' + escapeHtml(id) + '">清除</button>' : '') +
            '</div>';
        }).join('') + '</div>';
      $('btnSaveMyNickTab').addEventListener('click', function () {
        var val = $('gsMyNickTab').value.trim();
        if (!state.groupNicknames[conv.id]) state.groupNicknames[conv.id] = {};
        if (val) state.groupNicknames[conv.id][myId] = val; else delete state.groupNicknames[conv.id][myId];
        upsertGroupMember(conv, myId, { group_nickname: val || null });
        renderChat(); renderGroupSettings();
      });
      var titleSel = $('gsTitleMember'), titleInput = $('gsTitleValue');
      if (titleSel && titleInput) {
        var syncTitlePreview = function () {
          var tid = titleSel.value;
          var m = memberById(tid);
          var v = titleInput.value.trim();
          var counter = $('gsTitleCounter');
          if (counter) counter.textContent = Array.from(v).length + '/12';
          var role = groupRoleLabel(conv, tid);
          var badges = (role ? '<span class="medal-badge ' + (role === '群主' ? 'owner' : 'manager') + '">' + escapeHtml(role) + '</span>' : '') +
            (m && m.title ? '<span class="medal-badge official">' + escapeHtml(m.title) + '</span>' : '') +
            (v ? '<span class="medal-badge granted">' + escapeHtml(v) + '</span>' : '');
          $('gsTitlePreview').innerHTML = (m ? avatarWithStatus(m, true) : '') +
            '<div class="detail-member-main"><div class="detail-member-name">' + escapeHtml(m ? displayNameInConv(conv, m) : '成员') + '</div>' +
            '<div class="detail-member-meta">' + (badges || '<span class="muted">清除后不显示群头衔</span>') + '</div></div>';
        };
        titleSel.addEventListener('change', function () {
          state.groupTitleTarget = titleSel.value;
          titleInput.value = (conv.memberTitles || {})[titleSel.value] || '';
          syncTitlePreview();
        });
        titleInput.addEventListener('input', syncTitlePreview);
        syncTitlePreview();
        $('btnSaveMemberTitle').addEventListener('click', function () {
          setMemberTitle(conv, titleSel.value, titleInput.value.trim());
        });
      }
      Array.prototype.forEach.call(root.querySelectorAll('[data-clear-title]'), function (btn) {
        btn.addEventListener('click', function () { setMemberTitle(conv, btn.getAttribute('data-clear-title'), ''); });
      });
    } else if (tab === 'signin') {
      var todayKey = conv.id + ':' + todayDateKey();
      var todayList = state.groupCheckins[todayKey] || [];
      var signed = todayList.indexOf(myId) >= 0;
      var total = Object.keys(state.groupCheckins).filter(function (k) { return k.indexOf(conv.id + ':') === 0; })
        .reduce(function (s, k) { return s + (state.groupCheckins[k].indexOf(myId) >= 0 ? 1 : 0); }, 0);
      var rank = conv.memberIds.map(function (id) {
        return { id: id, name: displayNameInConv(conv, memberById(id)), days: Object.keys(state.groupCheckins)
          .filter(function (k) { return k.indexOf(conv.id + ':') === 0 && state.groupCheckins[k].indexOf(id) >= 0; }).length };
      }).sort(function (a, b) { return b.days - a.days; });
      root.innerHTML = '<div class="gs-checkin-banner"><strong>' + (signed ? '今日已签到' : '每日群签到') + '</strong>' +
        '<p>每日打卡记录活跃天数，签到不发放金币 · 已累计签到 ' + total + ' 天</p>' +
        '<button type="button" class="primary-btn" id="btnGroupSignin"' + (signed ? ' disabled' : '') + '>' + (signed ? '明天再来' : '立即签到') + '</button></div>' +
        '<div class="gs-inline-block"><div class="settings-block-head"><span>今日已签到（' + todayList.length + '/' + conv.memberIds.length + '）</span></div>' +
        (todayList.length ? '<div class="celebrate-participants">' + todayList.map(function (id) { return escapeHtml(memberById(id).name); }).join('、') + '</div>'
          : '<p class="hint" style="margin-bottom:0">还没有人签到，来做第一个吧。</p>') + '</div>' +
        '<div class="gs-inline-block"><div class="settings-block-head"><span>签到榜</span></div>' +
        rank.map(function (r, i) {
          return '<div class="detail-member"><span class="muted" style="width:18px">' + (i + 1) + '</span>' +
            '<div class="detail-member-main"><div class="detail-member-name">' + escapeHtml(r.name) + '</div></div>' +
            '<span class="muted">' + r.days + ' 天</span></div>';
        }).join('') + '</div>';
      var signBtn = $('btnGroupSignin');
      if (signBtn) signBtn.addEventListener('click', function () {
        if (!state.groupCheckins[todayKey]) state.groupCheckins[todayKey] = [];
        if (state.groupCheckins[todayKey].indexOf(myId) >= 0) return;
        state.groupCheckins[todayKey].push(myId);
        if (isCloud) cloudUpsert('group_checkins', { conversation_id: conv.id, user_id: myId, checkin_date: todayDateKey(), coins_awarded: 0 }).catch(function () {});
         showToast('签到成功', '已在「' + convDisplayName(conv) + '」完成今日打卡');
        renderGroupSettings();
      });
    } else if (tab === 'mute') {
      var mutedIds = conv.memberIds.filter(function (id) { return isMemberMuted(conv, id) && id !== conv.ownerId; });
      var muteOpts = conv.memberIds.filter(function (id) { return id !== conv.ownerId; }).map(function (id) {
        return '<option value="' + escapeHtml(id) + '"' + (state.groupMuteTarget === id ? ' selected' : '') + '>' + escapeHtml(displayNameInConv(conv, memberById(id))) + '</option>';
      }).join('');
      state.groupMuteTarget = null;
      root.innerHTML = '<div class="gs-inline-block"><div class="settings-block-head"><span>固定时长禁言</span></div>' +
        '<p class="hint" style="margin:0 0 9px">选择成员与固定禁言时长，到期自动恢复发言；仅群主与群管理员可操作。</p>' +
        '<div class="gs-mute-row"><select id="gsMuteMember" class="text-input">' + muteOpts + '</select>' +
        '<select id="gsMuteDuration" class="text-input"><option value="600000">10 分钟</option><option value="3600000">1 小时</option><option value="86400000">24 小时</option><option value="forever">永久</option></select></div>' +
        '<div class="inline-input">' +
        '<button type="button" class="primary-btn" id="btnGsMute"' + (canManage ? '' : ' disabled') + '>禁言</button>' +
        '<button type="button" class="ghost-btn" id="btnGsUnmute"' + (canManage ? '' : ' disabled') + '>解除禁言</button></div></div>' +
        '<div class="gs-inline-block"><div class="settings-block-head"><span>当前禁言名单（' + mutedIds.length + '）</span></div>' +
        (mutedIds.length ? mutedIds.map(function (id) {
          var until = (conv.memberMute || {})[id];
          var label = until === 'forever' ? '永久禁言' : ('剩余 ' + Math.max(1, Math.ceil((Number(until) - Date.now()) / 60000)) + ' 分钟');
          return '<div class="detail-member">' + avatarWithStatus(memberById(id), true) +
            '<div class="detail-member-main"><div class="detail-member-name">' + escapeHtml(displayNameInConv(conv, memberById(id))) + '</div>' +
            '<div class="detail-member-meta">' + escapeHtml(label) + '</div></div>' +
            (canManage ? '<button type="button" class="hm-mini-btn" data-gsm="unmute" data-id="' + escapeHtml(id) + '">解除</button>' : '') + '</div>';
        }).join('') : '<p class="hint" style="margin-bottom:0">当前没有成员被禁言。</p>') + '</div>' +
        '<div class="gs-inline-block"><div class="settings-block-head"><span>全员禁言</span></div>' +
        '<label class="setting-row"><span><strong>仅管理员可发言</strong><small>开启后普通成员暂时无法发送消息</small></span>' +
        '<input type="checkbox" id="gsMuteAllToggle"' + (conv.muteAll ? ' checked' : '') + (canManage ? '' : ' disabled') + '/></label></div>';
      var doMute = $('btnGsMute');
      if (doMute) doMute.addEventListener('click', function () {
        if (!canManage) return;
        var id = $('gsMuteMember').value;
        var dur = $('gsMuteDuration').value;
        var until = dur === 'forever' ? 'forever' : Date.now() + Number(dur);
        conv.memberMute = conv.memberMute || {};
        conv.memberMute[id] = until;
        upsertGroupMember(conv, id, { is_muted: true, muted_until: (until === 'forever' ? '2099-12-31T23:59:59Z' : new Date(until).toISOString()) });
        appendMessage({ id: uid(), sender: myId, text: memberById(id).name + ' 被禁言（' + (dur === 'forever' ? '永久' : $('gsMuteDuration').selectedOptions[0].textContent) + '）', kind: 'system', time: nowLabel(), meta: { system_event: 'member.muted' } });
        renderGroupSettings();
      });
      var doUnmute = $('btnGsUnmute');
      if (doUnmute) doUnmute.addEventListener('click', function () {
        if (!canManage) return;
        var id = $('gsMuteMember').value;
        delete (conv.memberMute || {})[id];
        upsertGroupMember(conv, id, { is_muted: false, muted_until: null });
        renderGroupSettings();
      });
      Array.prototype.forEach.call(root.querySelectorAll('[data-gsm="unmute"]'), function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-id');
          delete (conv.memberMute || {})[id];
          upsertGroupMember(conv, id, { is_muted: false, muted_until: null });
          renderGroupSettings();
        });
      });
      var muteAllToggle = $('gsMuteAllToggle');
      if (muteAllToggle) muteAllToggle.addEventListener('change', function () {
        conv.muteAll = muteAllToggle.checked;
        saveConvSettings(conv);
      });
    } else if (tab === 'members') {
      var q = (state.groupMemberQuery || '').toLowerCase();
      var list = conv.memberIds.map(function (id) { return { m: memberById(id), role: groupRoleLabel(conv, id), muted: isMemberMuted(conv, id) }; })
        .filter(function (x) { return !q || (x.m.name || '').toLowerCase().indexOf(q) >= 0 || (x.m.code || '').toLowerCase().indexOf(q) >= 0 || ((canSeeMemberEmail(x.m) || isManager()) && (x.m.email || '').toLowerCase().indexOf(q) >= 0); })
        .sort(function (a, b) { return groupRoleRank(conv, a.m.id) - groupRoleRank(conv, b.m.id); });
      root.innerHTML = '<div class="inline-input member-search-row" style="margin-bottom:8px"><input id="gsMemberSearch" class="text-input" placeholder="搜索群成员" value="' + escapeHtml(state.groupMemberQuery || '') + '"/>' +
        '<button type="button" class="primary-btn" id="btnGSInvite">+ 邀请成员</button></div>' +
        '<div class="gs-member-list">' + (list.length ? list.map(function (x) {
          var isMe = x.m.id === myId;
          var roleTag = x.role ? '<span class="role-tag">' + escapeHtml(x.role) + '</span>' : '';
          var muteTag = x.muted ? '<span class="tag-badge banned">已禁言</span>' : '';
          var acts = [];
          if (canManage && !isMe && x.role !== '群主') {
            acts.push({ id: 'mute', label: x.muted ? '解除禁言' : '禁言', icon: 'mute' });
            acts.push({ id: 'remove', label: '移出群聊', icon: 'ban', danger: true });
          }
          if (isGroupOwner(conv) && !isMe && x.role !== '群主') {
            acts.push({ id: 'role', label: x.role === '管理员' ? '撤销管理员' : '设为管理员', icon: 'shield' });
          }
          if (canPokeTarget(x.m.id, conv)) acts.push({ id: 'poke', label: '戳一戳', icon: 'poke' });
          acts.push({ id: 'nick', label: '查看名片 / 群昵称', icon: 'user' });
          var moreBtn = acts.length
            ? '<button type="button" class="gs-member-more" data-gsm-more="1" data-id="' + escapeHtml(x.m.id) + '" title="更多操作" aria-label="更多操作">' +
              '<svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><circle cx="4.5" cy="10" r="1.5"/><circle cx="10" cy="10" r="1.5"/><circle cx="15.5" cy="10" r="1.5"/></svg></button>'
            : '';
          return '<div class="detail-member gs-member-row">' + avatarWithStatus(x.m, true) +
            '<div class="detail-member-main"><div class="detail-member-name">' + medalsHtml(conv, x.m, 'mini') +
            '<span class="gs-member-name-text">' + escapeHtml(displayNameInConv(conv, x.m)) + '</span>' +
            (x.m.code ? '<span class="member-code">' + escapeHtml(x.m.code) + '</span>' : '') + roleTag + muteTag + '</div>' +
            '<div class="detail-member-meta">' + escapeHtml(STATUS_LABELS[statusOf(x.m)] || '在线') + '</div></div>' + moreBtn + '</div>';
        }).join('') : '<div class="admin-empty">没有匹配的群成员</div>') + '</div>';
      $('gsMemberSearch').addEventListener('input', function () { state.groupMemberQuery = this.value; renderGroupSettings(); $('gsMemberSearch').focus(); });
      $('btnGSInvite').addEventListener('click', function () {
        if (conv.allowInvite === false && !canManage) { $('syncStatus').textContent = '本群已关闭成员邀请'; return; }
        openInvite();
      });
      var gsmActions = function (id) {
        var x = list.find(function (r) { return r.m.id === id; });
        if (!x) return [];
        var isMe = id === myId, arr = [];
        if (canManage && !isMe && x.role !== '群主') {
          arr.push({ id: 'mute', label: x.muted ? '解除禁言' : '禁言', icon: 'mute', run: function () {
            state.groupSettingsTab = 'mute'; state.groupMuteTarget = id; renderGroupSettings();
          } });
          arr.push({ id: 'remove', label: '移出群聊', icon: 'ban', danger: true, run: function () {
            askConfirm('移出群聊', '确定将 ' + x.m.name + ' 移出本群？', { tone: 'danger' }).then(function (ok) {
              if (!ok) return;
              conv.memberIds = conv.memberIds.filter(function (y) { return y !== id; });
              if (isCloud) api('/rest/v1/conversation_members?conversation_id=eq.' + encodeURIComponent(conv.id) + '&user_id=eq.' + encodeURIComponent(id),
                { method: 'DELETE', headers: cloudHeaders() }).catch(function () {});
              saveConvSettings(conv);
              appendMessage({ id: uid(), sender: myId, text: x.m.name + ' 已被移出群聊', kind: 'system', time: nowLabel(), meta: { system_event: 'member.removed' } });
            });
          } });
        }
        if (isGroupOwner(conv) && !isMe && x.role !== '群主') {
          arr.push({ id: 'role', label: x.role === '管理员' ? '撤销管理员' : '设为管理员', icon: 'shield', run: function () {
            conv.memberRoles = conv.memberRoles || {};
            var prev = conv.memberRoles[id];
            var next = prev === 'admin' ? 'member' : 'admin';
            conv.memberRoles[id] = next;
            renderGroupSettings();
            upsertGroupMember(conv, id, { role: next }).then(function () {
              showToast('群管理员已更新', next === 'admin' ? '已设为群管理员' : '已撤销群管理员');
              scheduleRefresh();
            }).catch(function (err) {
              if (prev === undefined) delete conv.memberRoles[id]; else conv.memberRoles[id] = prev;
              renderGroupSettings();
              showAlert('设置群管理员失败', String(err && err.message || err), { tone: 'danger' });
            });
          } });
        }
        if (canPokeTarget(id, conv)) arr.push({ id: 'poke', label: '戳一戳', icon: 'poke', run: function () { pokeMember(id, conv); } });
        arr.push({ id: 'nick', label: '查看名片 / 设置群昵称', icon: 'user', run: function () { openNicknameModal(id); } });
        return arr;
      };
      Array.prototype.forEach.call(root.querySelectorAll('[data-gsm-more]'), function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation(); // 防止冒泡到全局关闭菜单监听，导致三点菜单刚打开就被关掉
          var rect = btn.getBoundingClientRect();
          showContextMenu(rect.right - 180, rect.bottom + 4, gsmActions(btn.getAttribute('data-id')));
        });
      });
      Array.prototype.forEach.call(root.querySelectorAll('[data-gsm]'), function (btn) {
        btn.addEventListener('click', function () {
          var act = btn.getAttribute('data-gsm'), id = btn.getAttribute('data-id');
          if (act === 'mute') {
            state.groupSettingsTab = 'mute';
            state.groupMuteTarget = id;
            renderGroupSettings();
          } else if (act === 'role') {
            conv.memberRoles = conv.memberRoles || {};
            var prevRole = conv.memberRoles[id];
            var next = prevRole === 'admin' ? 'member' : 'admin';
            conv.memberRoles[id] = next;
            renderGroupSettings();
            upsertGroupMember(conv, id, { role: next }).then(function () {
              showToast('群管理员已更新', next === 'admin' ? '已设为群管理员' : '已撤销群管理员');
              scheduleRefresh();
            }).catch(function (err) {
              if (prevRole === undefined) delete conv.memberRoles[id]; else conv.memberRoles[id] = prevRole;
              renderGroupSettings();
              showAlert('设置群管理员失败', String(err && err.message || err), { tone: 'danger' });
            });
          } else if (act === 'remove') {
            askConfirm('移出群聊', '确定将 ' + memberById(id).name + ' 移出本群？', { tone: 'danger' }).then(function (ok) {
              if (!ok) return;
              conv.memberIds = conv.memberIds.filter(function (x) { return x !== id; });
              if (isCloud) api('/rest/v1/conversation_members?conversation_id=eq.' + encodeURIComponent(conv.id) + '&user_id=eq.' + encodeURIComponent(id),
                { method: 'DELETE', headers: cloudHeaders() }).catch(function () {});
              saveConvSettings(conv);
              appendMessage({ id: uid(), sender: myId, text: memberById(id).name + ' 已被移出群聊', kind: 'system', time: nowLabel(), meta: { system_event: 'member.removed' } });
            });
          } else if (act === 'poke') pokeMember(id, conv);
          else if (act === 'nick') openNicknameModal(id);
        });
      });
    } else if (tab === 'permissions') {
      root.innerHTML = '<div class="settings-block"><div class="settings-block-head"><span>消息设置</span></div>' +
        '<label class="setting-row"><span><strong>置顶会话</strong><small>在消息列表中置顶显示</small></span><input type="checkbox" data-gset="pinned"' + (conv.pinned ? ' checked' : '') + '/></label>' +
        '<label class="setting-row"><span><strong>消息免打扰</strong><small>不再提示本群新消息</small></span><input type="checkbox" data-gset="muted"' + (conv.muted ? ' checked' : '') + '/></label>' +
        '<label class="setting-row"><span><strong>慢速模式</strong><small>成员每 10 秒只能发一条消息</small></span><input type="checkbox" data-gset="slowMode"' + (conv.slowMode ? ' checked' : '') + (canManage ? '' : ' disabled') + '/></label>' +
        '<label class="setting-row"><span><strong>全员禁言</strong><small>仅群主与群管理员可发言</small></span><input type="checkbox" data-gset="muteAll"' + (conv.muteAll ? ' checked' : '') + (canManage ? '' : ' disabled') + '/></label></div>' +
        '<div class="settings-block"><div class="settings-block-head"><span>群权限</span></div>' +
        '<label class="setting-row"><span><strong>允许成员邀请新成员</strong><small>关闭后仅群主与群管理员可邀请</small></span><input type="checkbox" data-gset="allowInvite"' + (conv.allowInvite !== false ? ' checked' : '') + (canManage ? '' : ' disabled') + '/></label>' +
        '<label class="setting-row"><span><strong>入群需群主确认</strong><small>开启后新成员加入需管理员操作</small></span><input type="checkbox" data-gset="inviteConfirm"' + (conv.inviteConfirm ? ' checked' : '') + (canManage ? '' : ' disabled') + '/></label>' +
        '<div class="setting-row"><span><strong>@全体成员</strong><small>向群内所有人发送强提醒通知</small></span><button type="button" class="ghost-btn" id="btnGSAtAll"' + (canManage ? '' : ' disabled') + '>@全体成员</button></div></div>';
      Array.prototype.forEach.call(root.querySelectorAll('[data-gset]'), function (input) {
        input.addEventListener('change', function () {
          var key = input.getAttribute('data-gset');
          conv[key] = input.checked;
          saveConvSettings(conv);
        });
      });
      var atBtn = $('btnGSAtAll');
      if (atBtn) atBtn.addEventListener('click', function () {
        if (!canManage || !checkUrgeQuota(conv.id)) return;
        appendMessage({ id: uid(), sender: myId, text: '@全体成员 请注意群通知', kind: 'system', meta: { urgent: true }, time: nowLabel() });
        conv.memberIds.forEach(function (id) {
          if (id !== myId) pushNotice({ type: 'mention', title: '群内 @全体成员', body: '「' + convDisplayName(conv) + '」@了全体成员', convId: conv.id, urgent: true }, id);
        });
        $('syncStatus').textContent = '已 @ 全体成员';
      });
    } else {
      var ownerOpts = conv.memberIds.filter(function (id) { return id !== conv.ownerId; }).map(function (id) {
        return '<option value="' + escapeHtml(id) + '">' + escapeHtml(memberById(id).name) + '</option>';
      }).join('');
      root.innerHTML = '<div class="settings-block"><div class="settings-block-head"><span>群主管理</span></div>' +
        '<p class="settings-lead">当前群主：' + escapeHtml(owner.name) + '。群主可设置管理员、全员禁言、转让群主与解散群聊。</p>' +
        (isGroupOwner(conv) ? '<div class="inline-input"><select id="gsTransferSelect" class="text-input">' + ownerOpts + '</select>' +
          '<button type="button" class="ghost-btn" id="btnGSTransfer">转让群主</button></div>' : '<p class="hint">仅群主可转让群主。</p>') + '</div>' +
        '<div class="settings-block"><div class="settings-block-head"><span>群聊操作</span></div>' +
        '<div class="setting-row"><span><strong>退出群聊</strong><small>退出后不再接收本群消息</small></span>' +
        (isGroupOwner(conv) ? '<span class="muted">请先转让群主</span>' : '<button type="button" class="ghost-btn" id="btnGSLeave">退出群聊</button>') + '</div>' +
        (canManage ? '<div class="setting-row"><span><strong>解散群聊</strong><small>群成员与聊天记录将一并删除</small></span><button type="button" class="ghost-btn" id="btnGSDissolve">解散群聊</button></div>' : '') + '</div>';
      var transfer = $('btnGSTransfer');
      if (transfer) transfer.addEventListener('click', function () {
        var nextId = $('gsTransferSelect').value;
        if (!nextId) return;
        askConfirm('转让群主', '确定将群主转让给 ' + memberById(nextId).name + '？', { tone: 'warn' }).then(function (ok) {
          if (!ok) return;
          var oldId = conv.ownerId;
          conv.ownerId = nextId;
          conv.memberRoles = conv.memberRoles || {};
          conv.memberRoles[oldId] = 'member';
          conv.memberRoles[nextId] = 'owner';
          upsertGroupMember(conv, oldId, { role: 'member' }).catch(function () {});
          upsertGroupMember(conv, nextId, { role: 'owner' }).catch(function () {});
          saveConvSettings(conv);
          appendMessage({ id: uid(), sender: myId, text: memberById(oldId).name + ' 已将群主转让给 ' + memberById(nextId).name, kind: 'system', time: nowLabel(), meta: { system_event: 'group.owner_changed' } });
        });
      });
      var leave = $('btnGSLeave');
      if (leave) leave.classList.toggle('hidden', conv.id === LOBBY_ID);
      if (leave) leave.addEventListener('click', function () {
        if (conv.id === LOBBY_ID) { showToast('统一大群', '所有成员自动加入统一大群，不可退出'); return; }
        askConfirm('退出群聊', '确定退出「' + convDisplayName(conv) + '」？', { tone: 'warn' }).then(function (ok) {
          if (!ok) return;
          conv.memberIds = conv.memberIds.filter(function (x) { return x !== myId; });
          if (isCloud) api('/rest/v1/conversation_members?conversation_id=eq.' + encodeURIComponent(conv.id) + '&user_id=eq.' + encodeURIComponent(myId),
            { method: 'DELETE', headers: cloudHeaders() }).catch(function () {});
          state.conversations = state.conversations.filter(function (x) { return x.id !== conv.id; });
          state.activeConv = null;
          $('detailPanel').classList.add('hidden');
          setDetailMode('overview'); syncDetailToggle();
          renderConversations(); renderChat();
        });
      });
      var dissolve = $('btnGSDissolve');
      if (dissolve) dissolve.classList.toggle('hidden', conv.id === LOBBY_ID);
      if (dissolve) dissolve.addEventListener('click', function () {
        if (conv.id === LOBBY_ID) { showToast('统一大群', '统一大群由系统维护，不可解散'); return; }
        askConfirm('解散群聊', '确定解散「' + convDisplayName(conv) + '」？该操作不可撤销。', { tone: 'danger' }).then(function (ok) {
          if (!ok) return;
          state.conversations = state.conversations.filter(function (x) { return x.id !== conv.id; });
          delete state.messages[conv.id];
          state.activeConv = null;
          if (isCloud) api('/rest/v1/conversations?id=eq.' + encodeURIComponent(conv.id), { method: 'DELETE', headers: cloudHeaders() }).catch(function () {});
          $('detailPanel').classList.add('hidden');
          setDetailMode('overview'); syncDetailToggle();
          renderConversations(); renderChat(); renderAdmin();
        });
      });
    }
  }
  function todayDateKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function setMemberTitle(conv, userId, title) {
    if (!conv || conv.type !== 'group' || !userId) return false;
    if (!canManageGroupSettings(conv)) {
      showToast('无权限', '仅群主与群管理员可设置群头衔');
      return false;
    }
    var val = String(title || '').trim();
    if (Array.from(val).length > 12) {
      showAlert('头衔字数超限', '群头衔最多 12 个字，请精简后再保存。', { tone: 'danger' });
      return false;
    }
    var apply = function () {
      conv.memberTitles = conv.memberTitles || {};
      if (val) conv.memberTitles[userId] = val; else delete conv.memberTitles[userId];
      renderChat();
      if (state.detailMode === 'manage' && state.groupSettingsTab === 'nickname') renderGroupSettings();
    };
    if (isCloud) {
      return callRpc('set_group_member_title', { p_conversation_id: conv.id, p_user_id: userId, p_title: val },
        val ? '已保存群头衔' : '已清除群头衔',
        val ? '头衔「' + val + '」已同步至全员' : '该成员的群头衔已清除',
        function (res) { if (res) apply(); }).then(function (res) { return !!res; });
    }
    apply();
    return true;
  }
  $('btnGroupSettings').addEventListener('click', openGroupSettings);
  $('btnDetailBack').addEventListener('click', closeGroupSettings);
  Array.prototype.forEach.call(document.querySelectorAll('[data-gtab]'), function (btn) {
    btn.addEventListener('click', function () { state.groupSettingsTab = btn.getAttribute('data-gtab'); renderGroupSettings(); });
  });

  function openNicknameModal(targetId) {
    var conv = currentConv(); if (!conv || conv.type !== 'group') return;
    state.nicknameTarget = targetId;
    var cur = (state.groupNicknames[conv.id] || {})[targetId] || '';
    $('nicknameHint').textContent = '为 ' + memberById(targetId).name + ' 在「' + convDisplayName(conv) + '」设置群名片，留空恢复昵称。';
    $('nicknameInput').value = cur;
    $('nicknameModal').classList.remove('hidden'); $('nicknameInput').focus();
  }
  $('btnCloseNickname').addEventListener('click', function () { $('nicknameModal').classList.add('hidden'); });
  $('btnCancelNickname').addEventListener('click', function () { $('nicknameModal').classList.add('hidden'); });
  $('btnConfirmNickname').addEventListener('click', function () {
    var conv = currentConv(); var targetId = state.nicknameTarget;
    if (!conv || !targetId) return;
    var val = $('nicknameInput').value.trim();
    if (!state.groupNicknames[conv.id]) state.groupNicknames[conv.id] = {};
    if (val) state.groupNicknames[conv.id][targetId] = val; else delete state.groupNicknames[conv.id][targetId];
    if (isCloud) cloudUpsert('conversation_members', { conversation_id: conv.id, user_id: targetId, group_nickname: val || null }).catch(function () {});
     $('nicknameModal').classList.add('hidden'); renderChat();
  });
  function pokeMember(targetId, convOverride) {
    if (!state.currentUser || !targetId || targetId === state.currentUser.id) return;
    var cur = convOverride === null ? null : currentConv();
    if ((cur && cur.isAssistant) || (convOverride && convOverride.isAssistant) || isAssistantSeatId(targetId, convOverride === undefined ? cur : convOverride)) {
      showToast(ASSISTANT_NAME + ' 不支持拍一拍', '', { tone: 'warn' });
      return;
    }
    var target = memberById(targetId);
    if (!target || !target.id) return;
    var conv = convOverride;
    if (!conv) {
      if (cur && !cur.isAssistant && cur.type === 'direct' && cur.memberIds.indexOf(targetId) >= 0) conv = cur;
      else conv = state.conversations.find(function (c) {
        return !c.isAssistant && c.type === 'direct' && c.memberIds.length === 2 &&
          c.memberIds.indexOf(targetId) >= 0 && c.memberIds.indexOf(state.currentUser.id) >= 0;
      });
    }
    if (conv && (conv.isAssistant || conv.type !== 'direct')) {
      showToast('该会话不支持拍一拍', '', { tone: 'warn' });
      return;
    }
    if (!conv) {
      createConversation('direct', target.name, [targetId]).then(function (c) {
        setNav('chat'); selectConversation(c.id);
        pokeMember(targetId, c);
      }).catch(function () {});
      return;
    }
    var actions = ['戳', '拍', '摸', '揉', '敲'];
    var action = actions[Math.floor(Math.random() * actions.length)];
    var text = state.currentUser.name + ' ' + action + '了' + action + ' ' + displayNameInConv(conv, target);
    shakeWindow();
    appendMessage({ id: uid(), sender: state.currentUser.id, text: text, kind: 'system', meta: { system_event: 'conversation.member.poked' }, time: nowLabel() });
  }
  // 点击聊天头像进入个人主页；在群成员列表点击头像则直接戳一戳；后台客服界面禁止拍一拍
  document.addEventListener('click', function (e) {
    var av = e.target.closest('[data-avatar-id]');
    if (!av || !$('appWindow').contains(av)) return;
    if (av.closest('#pageAdmin, .desk-shell, [data-no-poke]')) return;
    var id = av.getAttribute('data-avatar-id');
    if (!id) return;
    var inMessages = !!av.closest('#messageList, #momentsList');
    if (inMessages) {
      e.preventDefault(); e.stopPropagation();
      hideProfileHoverCard();
      openProfileView(id);
    } else if (id !== (state.currentUser && state.currentUser.id)) {
      e.preventDefault(); e.stopPropagation();
      pokeMember(id);
    }
  }, true);

  /* 头像悬停 QQ 式资料卡 + 个人主页 */
  var profileHoverCard = null, hoverHideTimer = null;
  function hideProfileHoverCard() {
    if (hoverHideTimer) { clearTimeout(hoverHideTimer); hoverHideTimer = null; }
    if (profileHoverCard && profileHoverCard.parentNode) profileHoverCard.parentNode.removeChild(profileHoverCard);
    profileHoverCard = null;
  }
  function showProfileHoverCard(target, id) {
    var m = memberById(id);
    if (!m || !m.id) return;
    hideProfileHoverCard();
    var card = document.createElement('div');
    card.className = 'profile-hover-card';
    card.innerHTML = '<div class="phc-top">' + avatarHtml(m, true) +
      '<div class="phc-id"><strong>' + escapeHtml(m.name) + '</strong>' +
      '<small>ID ' + escapeHtml(m.code || '—') + '</small></div></div>' +
      (m.title ? '<div class="phc-title">' + escapeHtml(m.title) + '</div>' : '') +
      (visibleEmail(m) ? '<div class="phc-bio">' + escapeHtml(visibleEmail(m)) + '</div>' : '') +
      (m.bio ? '<div class="phc-bio">' + escapeHtml(m.bio) + '</div>' : '') +
      '<div class="phc-status">' + escapeHtml(STATUS_LABELS[statusOf(m)] || '在线') +
      (id === (state.currentUser && state.currentUser.id) ? ' · 我的分组：' + escapeHtml(state.currentUser.group || '未分组')
        : (isFriend(id) ? ' · 我的分组：' + escapeHtml(contactGroupOf(id)) : '')) + '</div>' +
      '<div class="phc-actions"><button type="button" class="primary-btn" data-phc="profile">个人主页</button>' +
      (id === (state.currentUser && state.currentUser.id) ? '' :
        '<button type="button" class="ghost-btn" data-phc="chat">发消息</button>' +
        (isAssistantSeatId(id) || (currentConv() && currentConv().isAssistant) ? '' : '<button type="button" class="ghost-btn" data-phc="poke">戳一戳</button>')) + '</div>';
    document.body.appendChild(card);
    profileHoverCard = card;
    var r = target.getBoundingClientRect();
    var cr = card.getBoundingClientRect();
    card.style.left = Math.max(8, Math.min(r.right + 10, window.innerWidth - cr.width - 10)) + 'px';
    card.style.top = Math.max(8, Math.min(r.top, window.innerHeight - cr.height - 10)) + 'px';
    card.addEventListener('mouseenter', function () { if (hoverHideTimer) { clearTimeout(hoverHideTimer); hoverHideTimer = null; } });
    card.addEventListener('mouseleave', scheduleHide);
    card.querySelector('[data-phc="profile"]').addEventListener('click', function () { hideProfileHoverCard(); openProfileView(id); });
    var chatBtn = card.querySelector('[data-phc="chat"]');
    if (chatBtn) chatBtn.addEventListener('click', function () { hideProfileHoverCard(); startDirectChat(id); });
    var pokeBtn = card.querySelector('[data-phc="poke"]');
    if (pokeBtn) pokeBtn.addEventListener('click', function () { hideProfileHoverCard(); pokeMember(id); });
  }
  function scheduleHide() { hoverHideTimer = setTimeout(hideProfileHoverCard, 260); }
  document.addEventListener('mouseover', function (e) {
    var av = e.target.closest('.avatar[data-avatar-id]');
    if (!av || !av.closest('#messageList, #momentsList, #memberGrid')) return;
    var id = av.getAttribute('data-avatar-id');
    if (!id || (profileHoverCard && profileHoverCard.contains(e.target))) return;
    showProfileHoverCard(av, id);
  });
  document.addEventListener('mouseout', function (e) {
    if (!profileHoverCard) return;
    var av = e.target.closest('.avatar[data-avatar-id]');
    if (av && !profileHoverCard.contains(e.relatedTarget)) scheduleHide();
  });
  function openProfileView(id) {
    var m = memberById(id);
    if (!m || !m.id || m.id === '用户') return;
    var self = id === (state.currentUser && state.currentUser.id);
    var myMoments = state.moments.filter(function (x) { return x.authorId === id; });
    var myTeams = state.teams.filter(function (t) {
      return t.ownerId === id && t.official || state.teamMembers.some(function (tm) { return tm.team_id === t.id && tm.user_id === id; });
    }).filter(function (t) { return t.status === 'approved'; });
    $('profileViewBody').innerHTML =
      '<div class="pv-banner"></div><div class="pv-head">' +
      avatarHtml(m, true, 'pv-avatar') +
      '<div class="pv-main"><div class="pv-name">' + escapeHtml(m.name) +
      (m.title ? '<span class="pv-title-badge">' + escapeHtml(m.title) + '</span>' : '') + '</div>' +
      '<div class="pv-code">成员 ID：' + escapeHtml(m.code || '—') + ' · ' + escapeHtml(STATUS_LABELS[statusOf(m)] || '在线') +
      (visibleEmail(m) ? ' · ' + escapeHtml(visibleEmail(m)) : '') +
      (self ? '' : ' · ' + (isBlockedByMe(id) ? '已屏蔽' : (isFriend(id) ? '我的好友' : '非好友'))) + '</div>' +
      (m.bio ? '<div class="pv-bio">' + escapeHtml(m.bio) + '</div>' : '') + '</div></div>' +
      '<div class="pv-stats"><div><strong>' + myMoments.length + '</strong><span>动态</span></div>' +
      '<div><strong>' + myTeams.length + '</strong><span>认证团队</span></div>' +
      '<div><strong>' + escapeHtml(id === (state.currentUser && state.currentUser.id) ? (state.currentUser.group || '未分组') : contactGroupOf(id)) + '</strong><span>我的分组</span></div></div>' +
      (myTeams.length ? '<div class="pv-section"><div class="pv-section-title">官方认证团队</div>' + myTeams.map(function (t) {
        return '<div class="pv-team">' + teamAvatarHtml(t, 'team-avatar-mini') +
          '<span>' + escapeHtml(t.name) + '</span></div>';
      }).join('') + '</div>' : '') +
      '<div class="pv-section"><div class="pv-section-title">最近动态</div>' +
      (myMoments.length ? myMoments.slice(0, 3).map(function (x) {
        return '<div class="pv-moment">' + escapeHtml((x.content || '[图片]').slice(0, 90)) + '</div>';
      }).join('') : '<p class="hint" style="margin:0">暂无动态</p>') + '</div>' +
      '<div class="pv-actions">' +
      (self ? '<button type="button" class="ghost-btn" id="btnPvEdit">编辑资料</button>'
        : isBlockedByMe(id)
          ? '<button type="button" class="ghost-btn" data-pvact="unblock">解除屏蔽</button>'
          : (isFriend(id)
            ? '<button type="button" class="primary-btn" data-pvact="chat">发消息</button>' +
              (canPokeTarget(id, null) ? '<button type="button" class="ghost-btn" data-pvact="poke">戳一戳</button>' : '') +
              '<button type="button" class="ghost-btn" data-pvact="remove">移除好友</button>' +
              '<button type="button" class="ghost-btn danger" data-pvact="block">屏蔽</button>'
            : '<button type="button" class="primary-btn" data-pvact="add">加为好友</button>' +
              '<button type="button" class="ghost-btn" data-pvact="temp">临时对话</button>' +
              (canPokeTarget(id, null) ? '<button type="button" class="ghost-btn" data-pvact="poke">戳一戳</button>' : '') +
              '<button type="button" class="ghost-btn danger" data-pvact="block">屏蔽</button>')) + '</div>';
    $('profileViewModal').classList.remove('hidden');
    var bEdit = $('btnPvEdit'); if (bEdit) bEdit.addEventListener('click', function () { $('profileViewModal').classList.add('hidden'); $('btnEditProfile').click(); });
    Array.prototype.forEach.call($('profileViewBody').querySelectorAll('[data-pvact]'), function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-pvact');
        $('profileViewModal').classList.add('hidden');
        if (act === 'chat') startDirectChat(id);
        else if (act === 'temp') openTempChat(id);
        else if (act === 'poke') pokeMember(id, null);
        else if (act === 'add') sendFriendRequestTo(m.code || m.email, '');
        else if (act === 'unblock') callRpc('unblock_member', { p_code: m.code || m.email }, '已解除屏蔽', m.name);
        else if (act === 'remove') askConfirm('移除好友', '确定将 ' + m.name + ' 从「我的好友」中移除？', { tone: 'danger' }).then(function (ok) { if (ok) callRpc('remove_friend', { p_code: m.code || m.email }, '已移除好友', m.name); });
        else if (act === 'block') askConfirm('屏蔽成员', '屏蔽后 ' + m.name + ' 无法给你发私信，群内消息也会折叠；同时解除好友关系。', { tone: 'danger' }).then(function (ok) { if (ok) callRpc('block_member', { p_code: m.code || m.email }, '已屏蔽', m.name + ' 已加入「屏蔽的人」', function () { renderConversations(); }); });
      });
    });
  }
  // 震动提醒按当前登录者视角渲染，不直接显示写入时的第一人称文本（兼容历史消息）
  function shakeSystemText(m, conv) {
    var c = conv || (m.convId && state.conversations.find(function (x) { return x.id === m.convId; })) || currentConv();
    var convName = convDisplayName(c);
    var mine = !!(state.currentUser && m.sender === state.currentUser.id);
    var actor = memberById(m.sender);
    var actorName = (actor && actor.name) || '成员';
    var isReply = !!(m.meta && m.meta.shakeReply) || /回应了窗口震动提醒/.test(String(m.text || ''));
    if (isReply) return mine ? '你回应了窗口震动提醒' : actorName + ' 回应了窗口震动提醒';
    return mine ? '你向「' + convName + '」发送了窗口震动提醒' : actorName + ' 向「' + convName + '」发送了窗口震动提醒';
  }
  function triggerShake(conv, isReply) {
    if (!conv || !state.currentUser) return;
    shakeWindow();
    var actorName = state.currentUser.name || '成员';
    var convName = convDisplayName(conv);
    var stored = isReply ? actorName + ' 回应了窗口震动提醒' : actorName + ' 向「' + convName + '」发送了窗口震动提醒';
    var mineText = isReply ? '你回应了窗口震动提醒' : '你向「' + convName + '」发送了窗口震动提醒';
    appendMessage({ id: uid(), sender: state.currentUser.id, text: stored, kind: 'system',
      meta: { system_event: 'conversation.shake', shakeReply: !!isReply }, time: nowLabel() });
    pushNotice({ type: 'urge', title: '震动提醒', body: mineText, convId: conv.id, urgent: true });
    openShakeOverlay(actorName, conv.id, true);
  }
  $('btnShake').addEventListener('click', function () { triggerShake(currentConv(), false); });
  function removeMember(targetId) {
    var conv = currentConv(); if (!conv) return;
    conv.memberIds = conv.memberIds.filter(function (id) { return id !== targetId; });
    appendMessage({ id: uid(), sender: state.currentUser.id, text: memberById(targetId).name + ' 已被移出群聊', kind: 'system', time: nowLabel() });
    if (isCloud) api('/rest/v1/conversation_members?conversation_id=eq.' + encodeURIComponent(conv.id) + '&user_id=eq.' + encodeURIComponent(targetId), {
      method: 'DELETE', headers: cloudHeaders()
    }).catch(function () {});
  }
  var btnConvAddFriend = $('btnConvAddFriend');
  if (btnConvAddFriend) btnConvAddFriend.addEventListener('click', function () {
    var key = btnConvAddFriend.getAttribute('data-add-key');
    if (key) sendFriendRequestTo(key, '');
  });
  $('btnToggleDetail').addEventListener('click', function () {
    var panel = $('detailPanel');
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) closeGroupSettings();
    syncDetailToggle();
    window.dispatchEvent(new Event('tf-layout-change'));
  });
  $('btnCloseDetail').addEventListener('click', function () {
    $('detailPanel').classList.add('hidden');
    setDetailMode('overview');
    syncDetailToggle();
    window.dispatchEvent(new Event('tf-layout-change'));
  });
  $('btnNewChat').addEventListener('click', openNewChat);

  /* ---------------- 发起会话弹窗 ---------------- */
  function openNewChat() {
    $('newChatModal').classList.remove('hidden');
    setNewChatKind('direct');
  }
  function setNewChatKind(kind) {
    state.newChatKind = kind;
    Array.prototype.forEach.call(document.querySelectorAll('#newChatModal .modal-tab'), function (t) {
      t.classList.toggle('active', t.getAttribute('data-kind') === kind);
    });
    $('newChatDirect').classList.toggle('hidden', kind !== 'direct');
    $('newChatGroup').classList.toggle('hidden', kind !== 'group');
    var allCandidates = state.members.filter(function (m) { return !state.currentUser || m.id !== state.currentUser.id; });
    var candidates = allCandidates.filter(function (m) { return isFriend(m.id); });
    $('directMemberSelect').innerHTML = candidates.length
      ? candidates.map(function (m) { return '<option value="' + escapeHtml(m.id) + '">' + escapeHtml(m.name + (m.code ? ' · ' + m.code : '')) + '</option>'; }).join('')
      : '<option value="">暂无好友，请先到通讯录「新的好友」发送申请</option>';
    // 同群不等于好友：建群只能邀请自己的好友
    var groupCandidates = allCandidates.filter(function (m) { return isFriend(m.id) && !isBlockedByMe(m.id) && !isBlockingMe(m.id); });
    $('groupMemberChecklist').innerHTML = groupCandidates.length
      ? groupCandidates.map(function (m) {
          return '<label class="check-item"><input type="checkbox" value="' + escapeHtml(m.id) + '"/>' + avatarHtml(m, true) + '<span>' + escapeHtml(m.name) + '</span></label>';
        }).join('')
      : '<div style="padding:10px;color:#8f959e;font-size:12px">暂无可选好友，请先到通讯录添加好友后再创建群聊</div>';
    if (kind === 'group') $('groupNameInput').focus();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#newChatModal .modal-tab'), function (t) {
    t.addEventListener('click', function () { setNewChatKind(t.getAttribute('data-kind')); });
  });
  $('btnCloseNewChat').addEventListener('click', function () { $('newChatModal').classList.add('hidden'); });
  $('btnCancelNewChat').addEventListener('click', function () { $('newChatModal').classList.add('hidden'); });
  $('btnConfirmNewChat').addEventListener('click', function () {
    if (!state.currentUser) return;
    if (state.newChatKind === 'direct') {
      var targetId = $('directMemberSelect').value;
      if (!targetId) return;
      var existing = state.conversations.find(function (c) {
        return c.type === 'direct' && c.memberIds.indexOf(targetId) >= 0 && c.memberIds.indexOf(state.currentUser.id) >= 0;
      });
      if (existing) { $('newChatModal').classList.add('hidden'); setNav('chat'); selectConversation(existing.id); return; }
      createConversation('direct', memberById(targetId).name, [targetId]).then(function (conv) {
        $('newChatModal').classList.add('hidden'); setNav('chat'); selectConversation(conv.id);
      }).catch(function (err) { showAlert('操作失败', '创建失败：' + err.message, { tone: 'danger' }); });
    } else {
      var name = $('groupNameInput').value.trim();
      if (!name) { $('groupNameInput').focus(); return; }
      var ids = Array.prototype.slice.call($('groupMemberChecklist').querySelectorAll('input:checked')).map(function (i) { return i.value; });
      var notFriend = ids.find(function (id) { return !isFriend(id); });
      if (notFriend) { showAlert('无法创建群聊', '只能邀请已是好友的成员，请先通过好友申请。', { tone: 'warn' }); return; }
      createConversation('group', name, ids).then(function (conv) {
        $('groupNameInput').value = ''; $('newChatModal').classList.add('hidden'); setNav('chat'); selectConversation(conv.id);
      }).catch(function (err) { showAlert('操作失败', '创建失败：' + err.message, { tone: 'danger' }); });
    }
  });
  function createConversation(type, name, memberIds) {
    var ids = memberIds.slice();
    if (ids.indexOf(state.currentUser.id) < 0) ids.push(state.currentUser.id);
    var conv = {
      id: uid(), name: name, type: type, memberIds: ids, ownerId: state.currentUser.id,
      pinned: false, muted: false, slowMode: false, announcement: '', announcementUrgent: false, announcementPinned: false, announcementAck: [], unread: 0,
      desc: '', allowInvite: true, muteAll: false, inviteConfirm: false, memberRoles: {}, memberMute: {}, memberTitles: {}
    };
    var createP = isCloud
      ? api('/rest/v1/rpc/create_conversation_with_members', {
          method: 'POST', headers: cloudHeaders(),
          body: JSON.stringify({ p_conversation: convRow(conv), p_members: ids })
        }).then(function (newId) { conv.id = newId; })
      : Promise.resolve();
    return createP.then(function () {
      state.conversations.unshift(conv); state.messages[conv.id] = [];
      return conv;
    });
  }
  function startDirectChat(memberId) {
    if (!state.currentUser || memberId === state.currentUser.id) return;
    if (!isFriend(memberId)) { openTempChat(memberId); return; }
    var existing = state.conversations.find(function (c) {
      return c.type === 'direct' && c.memberIds.indexOf(memberId) >= 0 && c.memberIds.indexOf(state.currentUser.id) >= 0;
    });
    if (existing) { setNav('chat'); selectConversation(existing.id); return; }
    createConversation('direct', memberById(memberId).name, [memberId]).then(function (conv) { setNav('chat'); selectConversation(conv.id); })
      .catch(function (err) { showAlert('操作失败', '创建失败：' + err.message, { tone: 'danger' }); });
  }
  function openInvite() {
    var conv = currentConv(); if (!conv) return;
    if (conv.type === 'group' && ((conv.allowInvite === false && !canManageGroupSettings(conv)) ||
        (conv.inviteConfirm && !canManageGroupSettings(conv)))) {
      $('syncStatus').textContent = '本群成员邀请受限制，请联系群主或管理员';
      return;
    }
    var candidates = state.members.filter(function (m) {
      return conv.memberIds.indexOf(m.id) < 0 && isFriend(m.id) && !isBlockedByMe(m.id) && !isBlockingMe(m.id);
    });
    $('inviteChecklist').innerHTML = candidates.length
      ? candidates.map(function (m) {
          return '<label class="check-item"><input type="checkbox" value="' + escapeHtml(m.id) + '"/>' + avatarHtml(m, true) + '<span>' + escapeHtml(m.name) + '</span></label>';
        }).join('')
      : '<div style="padding:10px;color:#8f959e;font-size:12px">暂无可邀请的好友（仅能邀请已是好友的成员）</div>';
    $('inviteModal').classList.remove('hidden');
  }
  $('btnCloseInvite').addEventListener('click', function () { $('inviteModal').classList.add('hidden'); });
  $('btnCancelInvite').addEventListener('click', function () { $('inviteModal').classList.add('hidden'); });
  $('btnConfirmInvite').addEventListener('click', function () {
    var conv = currentConv(); if (!conv) return;
    var ids = Array.prototype.slice.call($('inviteChecklist').querySelectorAll('input:checked')).map(function (i) { return i.value; });
    if (!ids.length) return;
    if (ids.some(function (id) { return !isFriend(id); })) { showAlert('无法邀请', '只能邀请已是好友的成员。', { tone: 'warn' }); return; }
    var done = function () {
      conv.memberIds = conv.memberIds.concat(ids);
      appendMessage({ id: uid(), sender: state.currentUser.id, text: ids.map(function (id) { return memberById(id).name; }).join('、') + ' 加入了群聊', kind: 'system', time: nowLabel() });
      $('inviteModal').classList.add('hidden');
    };
    if (isCloud) {
      api('/rest/v1/conversation_members', {
        method: 'POST', headers: Object.assign({ Prefer: 'return=representation' }, cloudHeaders()),
        body: JSON.stringify(ids.map(function (id) { return { conversation_id: conv.id, user_id: id, role: 'member' }; }))
      }).then(done).catch(function (err) { showAlert('操作失败', '邀请失败：' + err.message, { tone: 'danger' }); });
    } else done();
  });

  /* ---------------- 消息发送 ---------------- */
  function markBubbleEnter(id) {
    if (!id) return;
    state.animateMsgId = id;
    setTimeout(function () { if (state.animateMsgId === id) state.animateMsgId = null; }, 420);
  }
  function appendMessage(msg) {
    if (state.currentUser && state.currentUser.banned) { showBanScreenIfNeeded(); return; }
    var conv = currentConv();
    if (!conv) return;
    if (!state.messages[conv.id]) state.messages[conv.id] = [];
    if (state.currentUser && msg.sender === state.currentUser.id) state.scrollPinned = true;
    state.messages[conv.id].push(msg);
    if (isCloud) {
      api('/rest/v1/messages', {
        method: 'POST', headers: Object.assign({ Prefer: 'return=representation' }, cloudHeaders()),
        body: JSON.stringify({ id: msg.id, conversation_id: conv.id, sender_id: msg.sender, content: msg.text, kind: msg.kind, meta: msg.meta || null })
      }).catch(function (err) {
        var em = String(err && err.message || '');
        if (em.indexOf('URGE_DAILY_LIMIT') >= 0) {
          state.messages[conv.id] = state.messages[conv.id].filter(function (x) { return x.id !== msg.id; });
          renderChat();
          showAlert('强提醒已达上限', '你今天在该群已用满 ' + URGE_DAILY_LIMIT + ' 次强提醒，请明天再试。', { tone: 'warn' });
        } else $('syncStatus').textContent = '同步失败：' + em;
      });
    }
    if (msg.kind !== 'system' && msg.kind !== 'announcement') {
      if (conv.type === 'group' && isAtAllMessage(msg)) {
        conv.memberIds.forEach(function (id) {
          if (id !== state.currentUser.id) pushNotice({ type: 'mention', title: '群内 @全体成员',
            body: '「' + convDisplayName(conv) + '」@了全体成员', convId: conv.id, urgent: true }, id);
        });
      }
      var mentions = (msg.text || '').match(/@[\u4e00-\u9fa5A-Za-z0-9_]{1,12}/g) || [];
      mentions.forEach(function (token) {
        var name = token.slice(1);
        var target = state.members.find(function (m) { return m.name === name; });
        if (target && target.id !== state.currentUser.id && !conv.muted) {
          pushNotice({ type: 'mention', title: '有人 @ 了你', body: state.currentUser.name + ' 在「' + convDisplayName(conv) + '」中提到了 ' + name + '：' + msg.text.slice(0, 60), convId: conv.id }, target.id);
        }
      });
    }
    markConvRead(conv.id, msg.createdAt || new Date().toISOString());
    conv.unread = unreadMessagesInConv(conv, state.messages[conv.id] || [], state.convReadAt[conv.id]);
    markBubbleEnter(msg.id);
    renderChat(); renderConversations();
  }
  function sendCurrentMessage() {
    var conv = currentConv();
    var text = $('messageInput').value.trim();
    if (!conv || !text) return;
    if (conv.type === 'direct' && !conv.isAssistant && conv.memberIds.some(function (id) { return isBlockedByMe(id) || isBlockingMe(id); })) {
      showAlert('无法发送', '双方已屏蔽，解除屏蔽后才能继续发消息。', { tone: 'warn' }); return;
    }
    if (conv.type === 'group') {
      if (isMemberMuted(conv, state.currentUser.id) && !isGroupAdminOf(conv)) {
        $('syncStatus').textContent = '你已被群管理员禁言'; return;
      }
      if (conv.muteAll && !isGroupAdminOf(conv)) {
        $('syncStatus').textContent = '本群已开启全员禁言'; return;
      }
    }
    if (conv.slowMode && Date.now() - state.lastSendAt < 10000) {
      $('syncStatus').textContent = '慢速模式：请 10 秒后再发';
      return;
    }
    if (conv.type === 'group' && isAtAllMessage({ text: text }) && !checkUrgeQuota(conv.id)) return;
    state.lastSendAt = Date.now();
    $('messageInput').value = '';
    $('emojiPicker').classList.add('hidden'); $('mentionPopover').classList.add('hidden');
    $('quoteBar').classList.add('hidden');
    var rt = state.quote ? { id: state.quote.id || '', name: String(state.quote.name || '成员'), text: String(state.quote.text || '') } : null;
    var meta = {};
    if (rt) meta.reply_to = rt;
    if (conv.isAssistant && isManager() && can('assistant.reply')) meta.assistant = true;
    var msg = {
      id: uid(), sender: state.currentUser.id, text: text, kind: 'text', time: nowLabel(),
      meta: Object.keys(meta).length ? meta : null,
      replyTo: rt
    };
    state.quote = null;
    appendMessage(msg);
    $('syncStatus').textContent = '';
  }
  $('btnSend').addEventListener('click', sendCurrentMessage);
  $('messageList').addEventListener('scroll', function () {
    var el = $('messageList');
    var dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    state.scrollPinned = dist < 90;
    $('btnScrollBottom').classList.toggle('hidden', state.scrollPinned);
  });
  $('btnScrollBottom').addEventListener('click', function () {
    state.scrollPinned = true;
    $('btnScrollBottom').classList.add('hidden');
    var el = $('messageList');
    el.scrollTop = el.scrollHeight;
  });
  $('messageInput').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    if (settings.ctrlEnter) { if (e.ctrlKey || e.metaKey) { e.preventDefault(); sendCurrentMessage(); } }
    else if (!e.shiftKey) { e.preventDefault(); sendCurrentMessage(); }
  });
  var emojis = ['😀','😄','😊','😍','🤔','👍','👏','🎉','🚀','✅','🔥','💡','📌','📎','❤️','🙏','😅','😴','🤝','✨','☕','📊','🧩','⚡','🌟','🛠️','📝','🎯','😉','🙌','🧠','💬'];
  $('emojiPicker').innerHTML = emojis.map(function (e) { return '<button type="button">' + e + '</button>'; }).join('');
  Array.prototype.forEach.call($('emojiPicker').children, function (btn) {
    btn.addEventListener('click', function () { $('messageInput').value += btn.textContent; $('messageInput').focus(); });
  });
  $('btnEmoji').addEventListener('click', function () { $('mentionPopover').classList.add('hidden'); $('reactionPicker').classList.add('hidden'); $('emojiPicker').classList.toggle('hidden'); });
  function showMentionPicker() {
    var conv = currentConv(); if (!conv) return;
    var list = conv.memberIds.map(memberById).filter(function (m) { return m && (!state.currentUser || m.id !== state.currentUser.id); });
    var canAtAll = conv.type === 'group';
    var html = '';
    if (canAtAll) {
      html += '<button type="button" class="mention-item at-all" data-name="全体成员">' +
        '<span class="mention-all-ico"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="7.3"/><path d="M10 6.2v4.2M10 13.8h.1"/></svg></span>' +
        '<span>@全体成员</span></button>';
      if (list.length) html += '<div class="mention-divider"></div>';
    }
    html += list.length
      ? list.map(function (m) { return '<button type="button" class="mention-item" data-name="' + escapeHtml(m.name) + '">' + avatarHtml(m, true) + '<span>' + escapeHtml(m.name) + '</span></button>'; }).join('')
      : (canAtAll ? '' : '<div style="padding:10px;color:#8f959e;font-size:12px">会话中暂无其他成员</div>');
    $('mentionPopover').innerHTML = html;
    $('mentionPopover').classList.remove('hidden'); $('emojiPicker').classList.add('hidden');
    Array.prototype.forEach.call(document.querySelectorAll('.mention-item'), function (btn) {
      btn.addEventListener('click', function () {
        var el = $('messageInput');
        el.value = el.value.replace(/@[\u4e00-\u9fa5A-Za-z0-9_]*$/, '') + '@' + btn.getAttribute('data-name') + ' ';
        $('mentionPopover').classList.add('hidden'); el.focus();
      });
    });
  }
  $('btnMention').addEventListener('click', showMentionPicker);
  $('messageInput').addEventListener('input', function () {
    if (/@[\u4e00-\u9fa5A-Za-z0-9_]*$/.test(this.value)) showMentionPicker(); else $('mentionPopover').classList.add('hidden');
    sendTypingSignal();
  });
  $('btnImage').addEventListener('click', function () { $('imageInput').click(); });
  $('imageInput').addEventListener('change', function () {
    var files = this.files ? Array.prototype.slice.call(this.files) : [];
    this.value = '';
    if (files.length) sendChatImages(files);
  });
  document.addEventListener('paste', function (e) {
    if (!state.currentUser || $('pageChat').classList.contains('hidden')) return;
    var t = e.target;
    if (t && t !== $('messageInput') && /^(INPUT|TEXTAREA)$/.test(t.tagName)) return;
    var cd = e.clipboardData || window.clipboardData;
    if (!cd || !cd.items) return;
    var files = [];
    Array.prototype.forEach.call(cd.items, function (it) {
      if (it.kind === 'file' && /^image\//.test(it.type || '')) {
        var f = it.getAsFile();
        if (f) files.push(f);
      }
    });
    if (!files.length) return;
    e.preventDefault();
    sendChatImages(files);
  });
  $('btnAttach').addEventListener('click', function () { $('fileInput').click(); });
  $('fileInput').addEventListener('change', function () {
    var file = this.files && this.files[0];
    this.value = '';
    if (!file || !state.activeConv) return;
    if (/^image\//.test(file.type || '')) { sendChatImages([file]); return; }
    var meta = { fileName: file.name, fileSize: file.size };
    var msg = { id: uid(), sender: state.currentUser.id, text: '[文件] ' + file.name, kind: 'text', meta: meta, time: nowLabel() };
    if (isCloud) {
      var path = 'chat/' + state.currentUser.id + '/' + state.activeConv + '/' + Date.now() + '-' + file.name.replace(/[^\w.\-\u4e00-\u9fa5]/g, '_');
      meta.fileUrl = 'storage:' + path.slice(5);
      api('/storage/v1/object/' + path.split('/').map(encodeURIComponent).join('/'), {
        method: 'POST', headers: Object.assign({ 'Content-Type': file.type || 'application/octet-stream' }, cloudHeaders()), body: file
      }).then(function () { appendMessage(msg); }).catch(function (err) { $('syncStatus').textContent = '上传失败：' + err.message; });
    } else appendMessage(msg);
  });
  $('btnUrge').addEventListener('click', function () {
    var conv = currentConv(); if (!conv) return;
    if (!checkUrgeQuota(conv.id)) return;
    appendMessage({ id: uid(), sender: state.currentUser.id, text: '强提醒：请大家留意这条消息', kind: 'system', meta: { urgent: true, system_event: 'conversation.urge' }, time: nowLabel() });
    conv.memberIds.forEach(function (id) {
      pushNotice({ type: 'urge', title: '强提醒', body: state.currentUser.name + ' 在「' + convDisplayName(conv) + '」发起了强提醒', convId: conv.id, urgent: true }, id);
    });
  });
  $('btnSearchMessages').addEventListener('click', function () {
    $('msgSearchBar').classList.toggle('hidden');
    if (!$('msgSearchBar').classList.contains('hidden')) $('msgSearchInput').focus();
    else { $('msgSearchInput').value = ''; renderChat(); }
  });
  $('btnCloseMsgSearch').addEventListener('click', function () {
    $('msgSearchBar').classList.add('hidden'); $('msgSearchInput').value = ''; renderChat();
  });
  $('msgSearchInput').addEventListener('input', renderChat);

  /* ---------------- 投票 ---------------- */
  function addPollOptionRow(value) {
    var row = document.createElement('div');
    row.className = 'poll-option-row';
    var input = document.createElement('input');
    input.className = 'text-input poll-opt-input';
    input.maxLength = 40;
    input.placeholder = '选项 ' + ($('pollOptionsEditor').children.length + 1);
    if (value) input.value = value;
    var del = document.createElement('button');
    del.type = 'button'; del.className = 'icon-btn'; del.textContent = '×'; del.title = '删除选项';
    del.addEventListener('click', function () { if ($('pollOptionsEditor').children.length > 2) row.remove(); });
    row.appendChild(input); row.appendChild(del);
    $('pollOptionsEditor').appendChild(row);
  }
  function openPollModal() {
    if (!currentConv()) return;
    $('pollTitleInput').value = '';
    $('pollOptionsEditor').innerHTML = '';
    addPollOptionRow(''); addPollOptionRow('');
    $('pollMultiple').checked = false; $('pollAnonymous').checked = false; $('pollClosesAt').value = '';
    $('pollHint').textContent = '2–10 个选项，截止前可改票或撤票。';
    $('pollModal').classList.remove('hidden'); $('pollTitleInput').focus();
  }
  $('btnPoll').addEventListener('click', openPollModal);
  $('btnChain').addEventListener('click', function () {
    if (!currentConv()) return;
    $('chainTitleInput').value = ''; $('chainTemplateInput').value = ''; $('chainLimitInput').value = '';
    $('chainHint').textContent = '发布后群成员可在卡片内点击「参与接龙」，内容实时同步给全群。';
    $('chainModal').classList.remove('hidden'); $('chainTitleInput').focus();
  });
  $('btnCancelChain').addEventListener('click', function () { $('chainModal').classList.add('hidden'); });
  $('btnConfirmChain').addEventListener('click', function () {
    var conv = currentConv(); if (!conv || conv.type !== 'group') return;
    var title = $('chainTitleInput').value.trim();
    var tpl = $('chainTemplateInput').value.trim();
    var limit = Number($('chainLimitInput').value) || 0;
    if (!title) { $('chainHint').textContent = '请填写接龙标题。'; return; }
    appendMessage({ id: uid(), sender: state.currentUser.id, text: '[群接龙] ' + title, kind: 'chain',
      meta: { chain: { title: title, template: tpl, limit: limit, entries: [] } }, time: nowLabel() });
    $('chainModal').classList.add('hidden');
  });
  function renderChainCard(m) {
    var c = m.meta.chain || {};
    var entries = Array.isArray(c.entries) ? c.entries : [];
    var me = state.currentUser && state.currentUser.id;
    var mine = entries.find(function (e) { return e.userId === me; });
    var full = c.limit > 0 && entries.length >= c.limit && !mine;
    return '<div class="card-msg chain-card"><div class="card-msg-head"><span class="card-tag">群接龙</span>' +
      '<small class="muted">' + entries.length + (c.limit > 0 ? ' / ' + c.limit : '') + ' 人参与</small></div>' +
      '<div class="card-title">' + escapeHtml(c.title || '群接龙') + '</div>' +
      (c.template ? '<div class="chain-tpl">格式：' + escapeHtml(c.template) + '</div>' : '') +
      '<div class="chain-entries">' + (entries.length ? entries.map(function (e, i) {
        return '<div class="chain-entry"><span class="chain-no">' + (i + 1) + '</span><strong>' + escapeHtml(e.name || '成员') + '</strong>' +
          '<span>' + escapeHtml(e.text || '') + '</span></div>';
      }).join('') : '<div class="muted" style="padding:6px 0">还没有人参与，来抢第一个吧</div>') + '</div>' +
      '<div class="chain-join-row"><input type="text" class="text-input chain-input" data-chain-input="' + escapeHtml(m.id) + '" maxlength="120" value="' + escapeHtml(mine ? mine.text : '') + '" placeholder="' + escapeHtml(c.template || '填写接龙内容') + '"' + (full ? ' disabled' : '') + '/>' +
      '<button type="button" class="primary-btn" data-chain-join="' + escapeHtml(m.id) + '"' + (full ? ' disabled' : '') + '>' + (mine ? '更新接龙' : '参与接龙') + '</button></div></div>';
  }
  function joinChain(msgId) {
    var conv = currentConv(); if (!conv || !state.currentUser) return;
    var msg = (state.messages[conv.id] || []).find(function (m) { return m.id === msgId; });
    if (!msg || !msg.meta || !msg.meta.chain) return;
    var c = msg.meta.chain;
    c.entries = Array.isArray(c.entries) ? c.entries : [];
    var me = state.currentUser.id;
    var inp = document.querySelector('[data-chain-input="' + msgId + '"]');
    var text = inp ? inp.value.trim() : '';
    if (!text) { showToast('请填写接龙内容', '', { tone: 'warn' }); return; }
    var exist = c.entries.find(function (e) { return e.userId === me; });
    if (exist) exist.text = text;
    else {
      if (c.limit > 0 && c.entries.length >= c.limit) { showToast('接龙人数已满', '', { tone: 'warn' }); return; }
      c.entries.push({ userId: me, name: state.currentUser.name, text: text, at: nowLabel() });
    }
    persistMessageUpdate(conv, msg);
    renderChat();
  }
  $('btnAddPollOption').addEventListener('click', function () {
    if ($('pollOptionsEditor').children.length >= 10) { $('pollHint').textContent = '最多 10 个选项。'; return; }
    addPollOptionRow('');
  });
  $('btnClosePoll').addEventListener('click', function () { $('pollModal').classList.add('hidden'); });
  $('btnCancelPoll').addEventListener('click', function () { $('pollModal').classList.add('hidden'); });
  $('btnConfirmPoll').addEventListener('click', function () {
    var title = $('pollTitleInput').value.trim();
    var opts = Array.prototype.slice.call($('pollOptionsEditor').querySelectorAll('.poll-opt-input')).map(function (i) { return i.value.trim(); }).filter(Boolean);
    if (!title) { $('pollHint').textContent = '请填写投票标题。'; return; }
    if (opts.length < 2) { $('pollHint').textContent = '至少需要 2 个非空选项。'; return; }
    if (new Set(opts).size !== opts.length) { $('pollHint').textContent = '选项内容不能重复。'; return; }
    var closes = $('pollClosesAt').value ? new Date($('pollClosesAt').value).toISOString() : null;
    if (closes && new Date(closes).getTime() <= Date.now()) { $('pollHint').textContent = '截止时间需要在未来。'; return; }
    var poll = {
      id: Date.now(), title: title,
      options: opts.map(function (t, i) { return { id: i + 1, text: t, votes: 0 }; }),
      multiple: $('pollMultiple').checked, anonymous: $('pollAnonymous').checked,
      closesAt: closes, closed: false, totalVoters: 0, myOptionIds: []
    };
    appendMessage({ id: uid(), sender: state.currentUser.id, text: '[投票] ' + title, kind: 'poll', meta: { poll: poll }, time: nowLabel() });
    $('pollModal').classList.add('hidden');
  });

  /* ---------------- 公告发布器（纯文本 / Markdown / HTML + 实时预览） ---------------- */
  function bindAnnouncementComposer(opts) {
    var tabs = $(opts.tabs), toolbar = $(opts.toolbar), input = $(opts.input), preview = $(opts.preview), counter = $(opts.counter);
    var fmt = 'plain';
    var snippets = {
      md: [
        { label: '标题', text: '## 标题' }, { label: '加粗', text: '**加粗内容**' }, { label: '列表', text: '- 列表项' },
        { label: '引用', text: '> 引用内容' }, { label: '链接', text: '[链接文字](https://)' }, { label: '分割线', text: '\n---\n' }
      ],
      html: [
        { label: '标题', text: '<h3>标题</h3>' }, { label: '加粗', text: '<strong>加粗内容</strong>' }, { label: '列表', text: '<ul><li>列表项</li></ul>' },
        { label: '引用', text: '<blockquote>引用内容</blockquote>' }, { label: '链接', text: '<a href="https://">链接文字</a>' }, { label: '分割线', text: '<hr>' }
      ]
    };
    function syncPreview() {
      if (preview) preview.innerHTML = renderAnnouncementRich(encodeAnnouncementContent(input.value, fmt));
      if (counter) counter.textContent = input.value.length + ' / 2000';
      if (toolbar) {
        toolbar.classList.toggle('hidden', fmt === 'plain');
        toolbar.innerHTML = (snippets[fmt] || []).map(function (s, i) {
          return '<button type="button" data-ann-snip="' + i + '">' + escapeHtml(s.label) + '</button>';
        }).join('');
        Array.prototype.forEach.call(toolbar.querySelectorAll('[data-ann-snip]'), function (b) {
          b.addEventListener('click', function () {
            var snip = snippets[fmt][Number(b.getAttribute('data-ann-snip'))].text;
            var start = input.selectionStart, end = input.selectionEnd;
            input.value = input.value.slice(0, start) + snip + input.value.slice(end);
            input.focus(); input.selectionStart = input.selectionEnd = start + snip.length;
            syncPreview();
          });
        });
      }
    }
    function setFmt(next) {
      fmt = next;
      Array.prototype.forEach.call(tabs.querySelectorAll('[data-fmt]'), function (b) {
        b.classList.toggle('active', b.getAttribute('data-fmt') === fmt);
      });
      syncPreview();
    }
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-fmt]') : null;
      if (b && tabs.contains(b)) setFmt(b.getAttribute('data-fmt'));
    });
    input.addEventListener('input', syncPreview);
    return {
      setFormat: setFmt,
      getFormat: function () { return fmt; },
      encode: function () { return encodeAnnouncementContent(input.value, fmt); },
      sync: syncPreview
    };
  }
  var groupAnnComposer = bindAnnouncementComposer({ tabs: 'annFormat', toolbar: 'annToolbar', input: 'announcementInput', preview: 'announcementPreview', counter: 'annCounter' });

  /* ---------------- 群公告 ---------------- */
  function openAnnouncement() {
    var conv = currentConv(); if (!conv || !canManageGroupSettings(conv)) return;
    $('announcementInput').value = announcementBodyOf(conv.announcement || '');
    groupAnnComposer.setFormat(announcementFormatOf(conv.announcement || ''));
    $('announcementUrgent').checked = !!conv.announcementUrgent;
    $('announcementPinned').checked = !!conv.announcementPinned;
    $('announcementModal').classList.remove('hidden'); $('announcementInput').focus();
  }
  $('btnCloseAnnouncement').addEventListener('click', function () { $('announcementModal').classList.add('hidden'); });
  $('btnCancelAnnouncement').addEventListener('click', function () { $('announcementModal').classList.add('hidden'); });
  $('btnConfirmAnnouncement').addEventListener('click', function () {
    var conv = currentConv(); if (!conv || !canManageGroupSettings(conv)) return;
    var text = $('announcementInput').value.trim();
    var content = text ? groupAnnComposer.encode() : '';
    var urgent = $('announcementUrgent').checked, pinned = $('announcementPinned').checked;
    if (urgent && !checkUrgeQuota(conv.id)) return;
    var btn = $('btnConfirmAnnouncement');
    btn.disabled = true;
    function finish(r) {
      conv.announcement = content; conv.announcementUrgent = urgent; conv.announcementPinned = pinned; conv.announcementAck = [];
      var msg = { id: (r && r.id) || uid(), sender: state.currentUser.id,
        text: '[群公告] ' + announcementPlainOf(content).slice(0, 60), kind: 'announcement',
        meta: { announcement: content, urgent: urgent, pinned: pinned, acks: [] },
        time: (r && r.created_at) ? formatCloudTime(r.created_at) : nowLabel(),
        createdAt: (r && r.created_at) || new Date().toISOString() };
      if (!state.messages[conv.id]) state.messages[conv.id] = [];
      state.messages[conv.id].push(msg);
      state.scrollPinned = true;
      markConvRead(conv.id, msg.createdAt);
      conv.unread = unreadMessagesInConv(conv, state.messages[conv.id] || [], state.convReadAt[conv.id]);
      $('announcementModal').classList.add('hidden');
      renderChat(); renderConversations(); renderNotices(); updateBadges();
      btn.disabled = false;
    }
    if (isCloud) {
      callRpc('publish_group_announcement', { p_conversation_id: conv.id, p_content: content, p_urgent: urgent, p_pinned: pinned })
        .then(function (r) { if (r) finish(r); else btn.disabled = false; });
    } else {
      if (urgent) conv.memberIds.forEach(function (id) {
        pushNotice({ type: 'announcement', title: '群公告强提醒', body: '「' + convDisplayName(conv) + '」发布了需确认已读的群公告', convId: conv.id, urgent: true }, id);
      });
      finish(null);
    }
  });

  /* ---------------- 待办与项目协作 ---------------- */
  function todoRow(t) {
    return { id: t.id, title: t.title, project_id: t.projectId || null, assignee_id: t.assigneeId || null,
      creator_id: t.creatorId || (state.currentUser && state.currentUser.id), due_date: t.due || null,
      priority: t.priority || 'normal', status: t.status || 'todo' };
  }
  function renderProjects() {
    var items = state.projects.map(function (p) {
      var count = state.todos.filter(function (t) { return t.projectId === p.id && t.status !== 'done'; }).length;
      return '<button type="button" class="dept-item' + (state.activeProject === p.id ? ' active' : '') + '" data-project="' + escapeHtml(p.id) + '"><span>' + escapeHtml(p.name) + '</span><span>' + count + '</span></button>';
    }).join('');
    var allCount = state.todos.filter(function (t) { return t.status !== 'done'; }).length;
    $('projectList').innerHTML = '<button type="button" class="dept-item' + (state.activeProject === 'all' ? ' active' : '') + '" data-project="all"><span>全部待办</span><span>' + allCount + '</span></button>' + items;
    Array.prototype.forEach.call($('projectList').querySelectorAll('[data-project]'), function (btn) {
      btn.addEventListener('click', function () { state.activeProject = btn.getAttribute('data-project'); renderProjects(); renderTodos(); });
    });
  }
  function renderTodos() {
    var q = ($('taskSearch').value || '').trim().toLowerCase();
    var project = state.projects.find(function (p) { return p.id === state.activeProject; });
    $('tasksTitle').textContent = project ? project.name : '全部待办';
    $('tasksSubtitle').textContent = project ? (project.desc || '把想法拆成可执行的小任务') : '把想法拆成可执行的小任务';
    var list = state.todos.filter(function (t) {
      if (state.activeProject !== 'all' && t.projectId !== state.activeProject) return false;
      if (q && (t.title || '').toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var cols = [
      { key: 'todo', label: '待办' }, { key: 'doing', label: '进行中' }, { key: 'done', label: '已完成' }
    ];
    $('kanban').innerHTML = cols.map(function (col) {
      var items = list.filter(function (t) { return t.status === col.key; });
      return '<div class="kanban-col"><div class="kanban-col-head">' + col.label + '<span>' + items.length + '</span></div><div class="kanban-items">' +
        (items.length ? items.map(function (t) {
          var assignee = t.assigneeId ? memberById(t.assigneeId).name : '未指派';
          var prj = state.projects.find(function (p) { return p.id === t.projectId; });
          var nextStatus = col.key === 'todo' ? 'doing' : (col.key === 'doing' ? 'done' : 'todo');
          return '<div class="todo-item' + (col.key === 'done' ? ' done' : '') + '" data-todo="' + escapeHtml(t.id) + '">' +
            '<div class="todo-item-top"><input type="checkbox" data-todo-toggle="' + escapeHtml(t.id) + '"' + (col.key === 'done' ? ' checked' : '') + '/>' +
            '<div class="todo-title">' + escapeHtml(t.title) + '</div></div>' +
            '<div class="todo-meta">' +
            (prj ? '<span class="todo-pill">' + escapeHtml(prj.name) + '</span>' : '') +
            (t.priority === 'high' ? '<span class="todo-pill high">高优先级</span>' : '') +
            '<span class="todo-pill">' + escapeHtml(assignee) + '</span>' +
            (t.due ? '<span class="todo-pill due">' + escapeHtml(t.due) + '</span>' : '') +
            '</div><div class="todo-actions"><button type="button" class="link-btn" data-todo-move="' + escapeHtml(t.id) + '" data-next="' + nextStatus + '">' +
            (nextStatus === 'done' ? '标记完成' : (nextStatus === 'todo' ? '重新打开' : '开始处理')) +
            '</button><button type="button" class="link-btn" data-todo-del="' + escapeHtml(t.id) + '" style="color:#8f959e">删除</button></div></div>';
        }).join('') : '<div style="padding:14px 6px;font-size:11.5px;color:#a0a5ae;text-align:center">暂无任务</div>') +
        '</div></div>';
    }).join('');
  }
  $('taskSearch').addEventListener('input', renderTodos);
  $('kanban').addEventListener('click', function (e) {
    var toggle = e.target.closest('[data-todo-toggle]');
    if (toggle) {
      setTodoStatus(toggle.getAttribute('data-todo-toggle'), toggle.checked ? 'done' : 'todo'); return;
    }
    var move = e.target.closest('[data-todo-move]');
    if (move) { setTodoStatus(move.getAttribute('data-todo-move'), move.getAttribute('data-next')); return; }
    var del = e.target.closest('[data-todo-del]');
    if (del) {
      var id = del.getAttribute('data-todo-del');
      state.todos = state.todos.filter(function (t) { return t.id !== id; });
      if (isCloud) api('/rest/v1/todos?id=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: cloudHeaders() }).catch(function () {});
       renderProjects(); renderTodos(); renderChat();
    }
  });
  function setTodoStatus(id, status) {
    var todo = state.todos.find(function (t) { return t.id === id; });
    if (!todo) return;
    todo.status = status;
    state.conversations.forEach(function (conv) {
      (state.messages[conv.id] || []).forEach(function (m) {
        if (m.kind === 'todo' && m.meta && m.meta.todoId === id) m.meta.todoDone = status === 'done';
      });
    });
    if (isCloud) cloudUpsert('todos', todoRow(todo)).catch(function () {});
     renderProjects(); renderTodos(); renderChat();
  }
  $('btnNewProject').addEventListener('click', function () {
    $('projectNameInput').value = ''; $('projectDescInput').value = '';
    $('projectModal').classList.remove('hidden'); $('projectNameInput').focus();
  });
  $('btnCloseProject').addEventListener('click', function () { $('projectModal').classList.add('hidden'); });
  $('btnCancelProject').addEventListener('click', function () { $('projectModal').classList.add('hidden'); });
  $('btnConfirmProject').addEventListener('click', function () {
    var name = $('projectNameInput').value.trim();
    if (!name) return;
    var p = { id: uid(), name: name, desc: $('projectDescInput').value.trim(), color: '#3370ff' };
    state.projects.push(p);
    if (isCloud) cloudUpsert('projects', { id: p.id, name: p.name, description: p.desc, color: p.color, created_by: state.currentUser.id }).catch(function () {});
    state.activeProject = p.id;  $('projectModal').classList.add('hidden'); renderProjects(); renderTodos();
  });
  function openTodoModal(fromGroup) {
    state.todoFromGroup = !!fromGroup;
    $('todoModalTitle').textContent = fromGroup ? '发起群待办' : '新建待办';
    $('todoHint').textContent = fromGroup
      ? '创建后会在当前群聊中生成一张可勾选的群待办卡片，并同步到「协作」看板。'
      : '在「协作」看板中管理进度，也可从群聊工具栏发起群待办。';
    $('todoTitleInput').value = '';
    $('todoProjectSelect').innerHTML = '<option value="">不归属项目</option>' +
      state.projects.map(function (p) { return '<option value="' + escapeHtml(p.id) + '">' + escapeHtml(p.name) + '</option>'; }).join('');
    if (state.activeProject !== 'all') $('todoProjectSelect').value = state.activeProject;
    var conv = currentConv();
    var candidates = conv ? conv.memberIds.map(memberById) : state.members;
    $('todoAssigneeSelect').innerHTML = '<option value="">未指派</option>' +
      candidates.map(function (m) { return '<option value="' + escapeHtml(m.id) + '">' + escapeHtml(m.name) + '</option>'; }).join('');
    $('todoDueInput').value = ''; $('todoPrioritySelect').value = 'normal';
    $('todoModal').classList.remove('hidden'); $('todoTitleInput').focus();
  }
  $('btnNewTodo').addEventListener('click', function () { openTodoModal(false); });
  $('btnGroupTodo').addEventListener('click', function () { if (currentConv()) openTodoModal(true); });
  $('btnCloseTodo').addEventListener('click', function () { $('todoModal').classList.add('hidden'); });
  $('btnCancelTodo').addEventListener('click', function () { $('todoModal').classList.add('hidden'); });
  $('btnConfirmTodo').addEventListener('click', function () {
    var title = $('todoTitleInput').value.trim();
    if (!title) return;
    var todo = {
      id: uid(), title: title,
      projectId: $('todoProjectSelect').value || '',
      assigneeId: $('todoAssigneeSelect').value || '',
      creatorId: state.currentUser.id,
      due: $('todoDueInput').value || '',
      priority: $('todoPrioritySelect').value,
      status: 'todo', createdAt: new Date().toISOString()
    };
    state.todos.push(todo);
    if (isCloud) cloudUpsert('todos', todoRow(todo)).catch(function () {});
    if (state.todoFromGroup && currentConv()) {
      appendMessage({ id: uid(), sender: state.currentUser.id, text: '[群待办] ' + title, kind: 'todo',
        meta: { todoId: todo.id, todoTitle: title, todoDone: false }, time: nowLabel() });
    }
    if (todo.assigneeId) {
      pushNotice({ type: 'task', title: '新待办指派给你', body: title, urgent: todo.priority === 'high' }, todo.assigneeId);
    }
     $('todoModal').classList.add('hidden'); renderProjects(); renderTodos();
  });

  /* ---------------- 通知与强提醒 ---------------- */
  var NOTICE_META = {
    mention: { icon: 'at', cat: 'mention', label: '提及' },
    announcement: { icon: 'megaphone', cat: 'announcement', label: '公告' },
    role: { icon: 'shield', cat: 'announcement', label: '权限' },
    team: { icon: 'users', cat: 'work', label: '团队' },
    task: { icon: 'check', cat: 'work', label: '待办' },
    gift: { icon: 'gift', cat: 'reward', label: '礼物' },
    packet: { icon: 'packet', cat: 'reward', label: '金币' },
    report: { icon: 'report', cat: 'safety', label: '举报' },
    feedback: { icon: 'message', cat: 'safety', label: '受理' },
    warning: { icon: 'ban', cat: 'safety', label: '警告' },
    urge: { icon: 'target', cat: 'urgent', label: '强提醒' }
  };
  function renderNotices() {
    var f = state.noticeFilter || 'all';
    var list = state.notifications.filter(function (n) {
      if (f === 'unread') return !n.read;
      if (f === 'urgent') return !!n.urgent;
      if (f === 'all') return true;
      return ((NOTICE_META[n.type] || {}).cat || '') === f;
    });
    $('noticesList').innerHTML = list.length
      ? list.map(function (n) {
          var meta = NOTICE_META[n.type] || { icon: 'bell', label: '提醒' };
          return '<div class="notice-item' + (n.read ? '' : ' unread') + (n.urgent ? ' urgent' : '') + '">' +
            '<div class="notice-icon">' + ico(meta.icon) + '</div>' +
            '<div class="notice-body"><div class="notice-title">' + escapeHtml(n.title) +
            '<span class="notice-cat">' + escapeHtml(meta.label) + '</span>' + (n.urgent ? '<span class="notice-cat urgent">强提醒</span>' : '') + '</div>' +
            '<div class="notice-desc">' + escapeHtml(n.body) + '</div><div class="notice-time">' + escapeHtml(n.time) + '</div></div>' +
            '<div class="notice-actions">' +
            (n.convId ? '<button type="button" class="link-btn" data-njump="' + escapeHtml(n.convId) + '">查看</button>' : '') +
            '</div></div>';
        }).join('')
      : '<div class="empty-state"><div class="empty-illustration">' + ico('bell') + '</div><h4>暂无通知</h4><p>该分类下暂时没有消息。</p></div>';
    Array.prototype.forEach.call($('noticesList').querySelectorAll('[data-njump]'), function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-njump');
        var notice = state.notifications.find(function (n) { return n.convId === id; });
        if (isManager() && can('assistant.reply') && (notice && notice.type === 'assistant' ||
            state.assistantConvs.some(function (c) { return c.id === id; }))) {
          state.deskConvId = id; state.adminTab = 'assistant';
          markConvRead(id);
          setNav('admin'); renderAdmin(); return;
        }
        setNav('chat'); selectConversation(id);
      });
    });
    updateBadges();
  }
  function markAllNoticesRead() {
    var pending = state.notifications.filter(function (n) { return !n.read; });
    if (!pending.length) return;
    pending.forEach(function (n) { n.read = true; });
    if (isCloud) {
      Promise.all(pending.map(function (n) {
        return cloudUpsert('notifications', { id: n.id, read: true }).catch(function () {});
      })).catch(function () {});
    }
    updateBadges();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#noticeFilters .filter-chip'), function (chip) {
    chip.addEventListener('click', function () {
      state.noticeFilter = chip.getAttribute('data-nfilter');
      Array.prototype.forEach.call(document.querySelectorAll('#noticeFilters .filter-chip'), function (c) { c.classList.toggle('active', c === chip); });
      renderNotices();
    });
  });

  /* ---------------- 全站公告：管理员面向所有人 ---------------- */
  function isAnnouncementAcked(a) {
    var uid0 = state.currentUser && state.currentUser.id;
    return (a.ackedBy || []).indexOf(uid0) >= 0 || state.announcementAcks.indexOf(a.id) >= 0;
  }
  function announcementTimeLabel(a) {
    if (!a.createdAt) return a.time || '';
    var d = new Date(a.createdAt);
    if (isNaN(d.getTime())) return String(a.createdAt).slice(5, 16);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function renderAnnouncementFeed() {
    var items = state.globalAnnouncements.slice().sort(function (a, b) {
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    }).filter(function (a) {
      if (announcementFilter === 'urgent') return !!a.urgent;
      if (announcementFilter === 'acked') return isAnnouncementAcked(a);
      return true;
    });
    $('announcementFeed').innerHTML = items.length ? items.map(function (a) {
      var acked = isAnnouncementAcked(a);
      var ackCount = (a.ackedBy || []).length;
      var adminBtns = isAdmin()
        ? '<button type="button" class="link-btn" data-aedit="' + escapeHtml(a.id) + '">编辑</button>' +
          '<button type="button" class="link-btn" data-apin="' + escapeHtml(a.id) + '">' + (a.pinned ? '取消置顶' : '置顶') + '</button>' +
          '<button type="button" class="link-btn" data-adel="' + escapeHtml(a.id) + '">删除</button>'
        : '';
      var ackBtn = a.urgent
        ? (acked ? '<span class="ann-acked-tag">✓ 我已确认</span>'
          : '<button type="button" class="ann-ack-btn" data-aack="' + escapeHtml(a.id) + '">确认已读</button>')
        : '';
      var replies = state.announcementComments[a.id] || [];
      var replyHtml = replies.length ? replies.map(function (r) {
        return '<div class="ann-reply">' + avatarHtml({ id: r.authorId || '', name: r.authorName || '成',
          color: r.authorId ? memberById(r.authorId).color : '#3370ff',
          avatarUrl: r.authorId ? memberById(r.authorId).avatarUrl : '' }, true, 'ann-reply-avatar') +
          '<div class="ann-reply-body"><div class="ann-reply-head"><strong>' + escapeHtml(r.authorName || '成员') + '</strong><span>' + escapeHtml(r.time || '') + '</span></div>' +
          '<div class="ann-reply-text">' + escapeHtml(r.text) + '</div></div></div>';
      }).join('') : '';
      return '<article class="ann-card">' +
        '<div class="ann-card-head"><div class="ann-card-icon">' + ico('megaphone') + '</div>' +
        '<div style="flex:1;min-width:0">' +
        '<div class="ann-card-title-row">' + (a.pinned ? '<span class="tag-badge admin">置顶</span>' : '') +
        '<span class="ann-card-title">' + escapeHtml(a.title || '公告') + '</span>' +
        (a.urgent ? '<span class="tag-badge urgent">强提醒</span>' : '') + '</div>' +
        '<div class="ann-card-content">' + renderAnnouncementRich(a.content) + '</div>' +
        '<div class="ann-card-meta"><span>管理员发布 · ' + escapeHtml(announcementTimeLabel(a)) + '</span>' +
        (a.urgent ? '<span>已确认 ' + ackCount + '/' + Math.max(1, state.members.length) + ' 人</span>' : '') +
        '<span>' + replies.length + ' 条回复</span>' + ackBtn + '</div></div>' +
        '<div class="ann-card-actions">' + adminBtns + '</div></div>' +
        '<div class="ann-card-replies"><div class="ann-reply-title">回复讨论</div>' +
        (replyHtml ? '<div class="ann-reply-list">' + replyHtml + '</div>' : '') +
        '<div class="ann-reply-form"><input type="text" class="text-input" data-areply-input="' + escapeHtml(a.id) + '" maxlength="200" placeholder="写下你的回复，大家都能看到…" />' +
        '<button type="button" class="primary-btn" data-areply="' + escapeHtml(a.id) + '">回复</button></div></div></article>';
    }).join('') : '<div class="empty-state"><div class="empty-illustration">' + ico('megaphone') + '</div><h4>暂无公告</h4><p>' +
      (isAdmin() ? '点击右上角「发布公告」，向全体成员发布通知。' : '管理员发布的全站公告会显示在这里。') + '</p></div>';
    var root = $('announcementFeed');
    Array.prototype.forEach.call(root.querySelectorAll('[data-areply]'), function (btn) {
      btn.addEventListener('click', function () {
        var aid = btn.getAttribute('data-areply');
        var input = root.querySelector('[data-areply-input="' + aid + '"]');
        if (!input) return;
        var text = (input.value || '').trim();
        if (!text) { input.focus(); return; }
        postAnnouncementReply(aid, text);
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-areply-input]'), function (input) {
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); input.nextElementSibling.click(); }
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-aack]'), function (btn) {
      btn.addEventListener('click', function () { ackGlobalAnnouncement(btn.getAttribute('data-aack')); });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-aedit]'), function (btn) {
      btn.addEventListener('click', function () {
        var a = state.globalAnnouncements.find(function (x) { return x.id === btn.getAttribute('data-aedit'); });
        if (a) openGlobalAnnouncementModal(a);
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-apin]'), function (btn) {
      btn.addEventListener('click', function () {
        if (!isAdmin()) return;
        var a = state.globalAnnouncements.find(function (x) { return x.id === btn.getAttribute('data-apin'); });
        if (!a) return;
        a.pinned = !a.pinned;
        if (isCloud) cloudUpsert('announcements', globalAnnouncementRow(a)).catch(function () {});
        adminLog('公告置顶', (a.title || '公告') + ' → ' + (a.pinned ? '置顶' : '取消置顶'));
         renderAnnouncementFeed();
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-adel]'), function (btn) {
      btn.addEventListener('click', function () {
        if (!isAdmin()) return;
        var id = btn.getAttribute('data-adel');
        var a = state.globalAnnouncements.find(function (x) { return x.id === id; });
        if (!a) return;
        askConfirm('删除公告', '确定删除公告「' + (a.title || '公告') + '」？', { tone: 'danger' }).then(function (ok) {
          if (!ok) return;
          state.globalAnnouncements = state.globalAnnouncements.filter(function (x) { return x.id !== id; });
          if (isCloud) api('/rest/v1/announcements?id=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: cloudHeaders() }).catch(function () {});
          adminLog('删除公告', a.title || '公告');
          renderAnnouncementFeed(); updateBadges();
        });
      });
    });
  }
  function globalAnnouncementRow(a) {
    return { id: a.id, title: a.title, content: a.content, urgent: !!a.urgent, pinned: !!a.pinned,
      created_by: a.createdBy || (state.currentUser && state.currentUser.id) };
  }
  function postAnnouncementReply(aid, text) {
    if (!state.currentUser) return;
    var id = uid();
    var row = { id: id, announcement_id: aid, author_id: state.currentUser.id,
      author_name: state.currentUser.name, content: text, created_at: new Date().toISOString() };
    if (!state.announcementComments[aid]) state.announcementComments[aid] = [];
    state.announcementComments[aid].push({ id: id, authorId: row.author_id, authorName: row.author_name, text: text, time: nowLabel() });
    if (isCloud) cloudUpsert('announcement_comments', row).catch(function () {
      $('syncStatus').textContent = '公告回复未同步，请重新运行 schema.sql';
    });
     renderAnnouncementFeed();
  }
  function ackGlobalAnnouncement(id) {
    var a = state.globalAnnouncements.find(function (x) { return x.id === id; });
    if (!a) return;
    if (state.announcementAcks.indexOf(id) < 0) state.announcementAcks.push(id);
    if (isCloud) {
      api('/rest/v1/rpc/ack_announcement', {
        method: 'POST', headers: cloudHeaders(), body: JSON.stringify({ p_id: id })
      }).then(function () { scheduleRefresh(); }).catch(function () {
        $('syncStatus').textContent = '已读确认未同步，请重新运行 schema.sql';
      });
    }
     renderAnnouncementFeed(); updateBadges();
  }
  var editingGlobalAnnId = null;
  var globalAnnComposer = bindAnnouncementComposer({ tabs: 'globalAnnFormat', toolbar: 'globalAnnToolbar', input: 'globalAnnContentInput', preview: 'globalAnnPreview', counter: 'globalAnnCounter' });
  function openGlobalAnnouncementModal(a) {
    if (!isAdmin()) return;
    editingGlobalAnnId = a ? a.id : null;
    $('globalAnnouncementTitle').textContent = a ? '编辑公告' : '发布公告';
    $('globalAnnTitleInput').value = a ? (a.title || '') : '';
    $('globalAnnContentInput').value = a ? announcementBodyOf(a.content || '') : '';
    globalAnnComposer.setFormat(announcementFormatOf(a ? (a.content || '') : ''));
    $('globalAnnUrgent').checked = !!(a && a.urgent);
    $('globalAnnPinned').checked = !!(a && a.pinned);
    $('globalAnnouncementModal').classList.remove('hidden');
    $('globalAnnTitleInput').focus();
  }
  $('btnPublishGlobalAnnouncement').addEventListener('click', function () { openGlobalAnnouncementModal(null); });
  $('btnCancelGlobalAnnouncement').addEventListener('click', function () { $('globalAnnouncementModal').classList.add('hidden'); });
  $('btnCloseGlobalAnnouncement').addEventListener('click', function () { $('globalAnnouncementModal').classList.add('hidden'); });
  $('btnConfirmGlobalAnnouncement').addEventListener('click', function () {
    if (!isAdmin()) return;
    var title = $('globalAnnTitleInput').value.trim() || '公告';
    var content = $('globalAnnContentInput').value.trim();
    if (!content) { $('syncStatus').textContent = '请填写公告内容'; return; }
    var storedContent = globalAnnComposer.encode();
    var urgent = $('globalAnnUrgent').checked;
    var pinned = $('globalAnnPinned').checked;
    var a = editingGlobalAnnId ? state.globalAnnouncements.find(function (x) { return x.id === editingGlobalAnnId; }) : null;
    if (!a) {
      a = { id: uid(), title: title, content: storedContent, urgent: urgent, pinned: pinned, ackedBy: [], createdBy: state.currentUser.id, createdAt: new Date().toISOString() };
      state.globalAnnouncements.unshift(a);
    } else {
      a.title = title; a.content = storedContent; a.urgent = urgent; a.pinned = pinned; a.ackedBy = [];
    }
    if (isCloud) cloudUpsert('announcements', globalAnnouncementRow(a)).catch(function () {});
    if (urgent) {
      state.members.forEach(function (m) {
        if (m.id !== state.currentUser.id) {
          pushNotice({ type: 'announcement', title: '全站公告强提醒', body: title + '：' + announcementPlainOf(storedContent).slice(0, 60), urgent: true }, m.id);
        }
      });
    }
    adminLog(editingGlobalAnnId ? '编辑公告' : '发布全站公告', title + (urgent ? '（强提醒）' : ''));
    $('globalAnnouncementModal').classList.add('hidden');
     renderAnnouncementFeed(); renderNotices(); updateBadges();
  });
  Array.prototype.forEach.call(document.querySelectorAll('#announcementFilters .filter-chip'), function (chip) {
    chip.addEventListener('click', function () {
      announcementFilter = chip.getAttribute('data-afilter');
      Array.prototype.forEach.call(document.querySelectorAll('#announcementFilters .filter-chip'), function (c) { c.classList.toggle('active', c === chip); });
      renderAnnouncementFeed();
    });
  });

  /* ---------------- 共创广场入口（原渠道与受理位置） ---------------- */
  $('btnOpenChannels').addEventListener('click', function () { setNav('showcase'); });

  /* ---------------- 设置 ---------------- */
  function bindSettings() {
    var checks = [
      ['setCtrlEnter', 'ctrlEnter'], ['setSound', 'sound'], ['setReadReceipt', 'readReceipt'],
      ['setDesktopNotify', 'desktopNotify'], ['setShakeEnabled', 'shakeEnabled'],
      ['setStatusVisible', 'statusVisible']
    ];
    checks.forEach(function (pair) {
      var el = $(pair[0]);
      el.checked = !!settings[pair[1]];
      el.addEventListener('change', function () { settings[pair[1]] = this.checked; saveSettings(); });
    });
    var selects = [['setFontSize', 'fontSize'], ['setShakeStrength', 'shakeStrength'], ['setTheme', 'theme']];
    selects.forEach(function (pair) {
      var el = $(pair[0]);
      el.value = settings[pair[1]] || el.value;
      el.addEventListener('change', function () { settings[pair[1]] = this.value; saveSettings(); });
    });
    $('setDesktopNotify').addEventListener('change', function () {
      if (this.checked && 'Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(function () {});
      }
    });
    $('setMuteStart').value = settings.muteStart || '22:00';
    $('setMuteEnd').value = settings.muteEnd || '08:00';
    ['setMuteStart', 'setMuteEnd'].forEach(function (id) {
      $(id).addEventListener('change', function () {
        settings.muteStart = $('setMuteStart').value; settings.muteEnd = $('setMuteEnd').value; saveSettings();
      });
    });
    $('btnPreviewShake').addEventListener('click', function () {
      var prev = settings.shakeEnabled; settings.shakeEnabled = true;
      shakeWindow(); openShakeOverlay('', 'preview', false);
      settings.shakeEnabled = prev;
    });
    bindEmailVisibilitySettings();
    applySettings();
  }
  function bindEmailVisibilitySettings() {
    var pairs = [
      ['setShowEmailOthers', 'showEmailToOthers', 'show_email_to_others'],
      ['setShowEmailAdmin', 'showEmailToAdmin', 'show_email_to_admin'],
      ['setSecurityEmailAlert', 'securityEmailAlert', 'security_email_alert']
    ];
    pairs.forEach(function (p) {
      var el = $(p[0]); if (!el) return;
      el.checked = state.currentUser ? state.currentUser[p[1]] !== false : true;
      el.addEventListener('change', function () {
        var next = this.checked;
        if (!isCloud || !state.currentUser) { saveSettings(); return; }
        var patch = {}; patch[p[2]] = next;
        cloudUpsert('profiles', Object.assign({ id: state.currentUser.id }, patch)).then(function () {
          state.currentUser[p[1]] = next;
          var idx = state.members.findIndex(function (m) { return m.id === state.currentUser.id; });
          if (idx >= 0) { state.members[idx][p[1]] = next; state.members[idx].email = state.currentUser.email; }
          showToast('已保存', p[1] === 'securityEmailAlert'
            ? (next ? '低安全等级告警已开启' : '低安全等级告警已关闭')
            : (next ? '邮箱展示已开启' : '邮箱展示已关闭'));
          renderSettingsPane(); renderMembers(state.activeDept);
          if (p[1] === 'securityEmailAlert' && next) checkSecurityAlert();
          if (!$('pageAdmin').classList.contains('hidden')) renderAdmin();
          updateBadges();
        }).catch(function (err) {
          el.checked = !next;
          showAlert('保存失败', err.message || '邮箱展示设置未能同步', { tone: 'danger' });
        });
      });
    });
  }
  /* 设置分区切换与动态内容 */
  function recordPasswordChanged() {
    var nowIso = new Date().toISOString();
    if (state.currentUser) state.currentUser.passwordChangedAt = nowIso;
    if (isCloud && state.currentUser) {
      cloudUpsert('profiles', { id: state.currentUser.id, password_changed_at: nowIso }).catch(function () {});
    }
    renderSettingsPane();
  }
  function accountSecurityStatus() {
    var me = state.currentUser;
    if (!me) return { level: 'high', label: '高', reason: '' };
    var now = Date.now();
    var lastPwd = me.passwordChangedAt ? new Date(me.passwordChangedAt).getTime() : 0;
    var created = me.createdAt ? new Date(me.createdAt).getTime() : now;
    var days = (now - (lastPwd || created)) / 86400000;
    var banned = (state.bans || []).some(function (b) { return b.userId === me.id || b.name === me.name; });
    if (banned || days > 180) {
      return { level: 'low', label: '低', reason: banned ? '账号存在处罚或封禁记录，请尽快核对账号安全' : '密码已超过 180 天未更换，建议立即修改密码并核对注册邮箱' };
    }
    if (days > 90 || (!lastPwd && days > 30)) {
      return { level: 'medium', label: '中', reason: '密码较长时间未更换，建议定期更新密码' };
    }
    return { level: 'high', label: '高', reason: '密码近期已更新，暂未发现明显风险' };
  }
  function renderSecurityStatus() {
    var me = state.currentUser;
    var s = accountSecurityStatus();
    var badge = $('securityLevelBadge'), text = $('securityLevelText'), box = $('securityAlertBox');
    if (badge) {
      badge.textContent = s.label;
      badge.className = 'tag-badge ' + (s.level === 'low' ? 'urgent' : (s.level === 'medium' ? 'admin' : 'success'));
    }
    if (text) text.textContent = s.reason;
    if (box) {
      var show = s.level === 'low' && me && me.securityEmailAlert !== false;
      box.classList.toggle('hidden', !show);
      if (show) {
        box.innerHTML = '<strong>账户安全警告</strong>' + escapeHtml(s.reason) +
          '。已开启低安全等级告警，当前通过站内强提醒与小助手消息送达；接入服务端邮件网关后将同步发送至你的注册邮箱。';
      }
    }
  }
  function checkSecurityAlert() {
    var me = state.currentUser; if (!me || !isCloud) return;
    var s = accountSecurityStatus();
    if (s.level !== 'low' || me.securityEmailAlert === false) return;
    var key = 'tf_security_alert_' + todayDateKey() + '_' + me.id;
    if (readJson(key, false)) return;
    writeJson(key, true);
    pushNotice({ type: 'urge', title: '账户安全警告', body: s.reason + '（前往「设置 → 账号与安全」处理）', urgent: true });
  }
  function renderSettingsPane() {
    var tab = state.settingsTab || 'profile';
    Array.prototype.forEach.call(document.querySelectorAll('[data-settings-tab]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-settings-tab') === tab);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-settings-pane]'), function (p) {
      p.classList.toggle('hidden', p.getAttribute('data-settings-pane') !== tab);
    });
    var me = state.currentUser;
    if (me) {
      setTeamAvatarSlot('settingsSideAvatar', me.avatarUrl || '', me.color || '#3370ff', me.name || 'T');
      setTeamAvatarSlot('railAvatar', me.avatarUrl || '', me.color || '#3370ff', me.name || 'T');
      $('settingsSideName').textContent = me.name || '我的信息';
      $('settingsSideCode').textContent = 'ID ' + (me.code || '—');
      $('settingsMemberCode').textContent = me.code || '—';
      $('settingsMemberTitle').textContent = me.title === '官方' ? '官方' : '暂无';
      var pwdEmail = $('settingsPwdEmail');
      if (pwdEmail && !pwdEmail.value && me.email) pwdEmail.value = me.email;
      var seo = $('setShowEmailOthers'), sea = $('setShowEmailAdmin'), seaAlert = $('setSecurityEmailAlert');
      if (seo) seo.checked = me.showEmailToOthers !== false;
      if (sea) sea.checked = me.showEmailToAdmin !== false;
      if (seaAlert) seaAlert.checked = me.securityEmailAlert !== false;
      var bind = state.ccwBindings && state.ccwBindings[me.id];
      var bindText = $('settingsCcwBindText'), bindBtn = $('btnBindCcw');
      if (bindText) bindText.textContent = bind
        ? ('已绑定：' + (bind.ccw_name || '共创世界账号') + ' · ' + bind.ccw_uid + '（累计已自动入账 ' + (bind.verified_donated || 0) + ' 币）')
        : '尚未绑定，绑定后给指定作品投币即可自动 1:1 入账';
      if (bindBtn) bindBtn.textContent = bind ? '查看绑定' : '去绑定';
      var heroTitle = $('settingsHeroTitle');
      if (heroTitle) {
        heroTitle.classList.toggle('hidden', me.title !== '官方');
        if (me.title === '官方') heroTitle.textContent = '官方';
      }
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-theme-preset]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-theme-preset') === (settings.theme || 'light'));
    });
    var bgGrid = $('settingsBgGrid');
    if (bgGrid) {
      var owned = CHAT_BACKGROUNDS.filter(function (it) { return it.price <= 0 || (state.shopBag[it.id] || 0) > 0; });
      bgGrid.innerHTML = owned.map(function (it) {
        return '<button type="button" class="settings-bg-card' + (state.activeChatBg === it.id ? ' active' : '') + '" data-equip-bg="' + escapeHtml(it.id) + '">' + drawShopArt(it, 40) +
          '<span>' + escapeHtml(it.name) + '</span></button>';
      }).join('');
      Array.prototype.forEach.call(bgGrid.querySelectorAll('[data-equip-bg]'), function (b) {
        b.addEventListener('click', function () { equipChatBackground(b.getAttribute('data-equip-bg')); renderSettingsPane(); });
      });
    }
    var myReports = state.reports.filter(function (r) { return r.reporterId === (state.currentUser && state.currentUser.id); });
    var repRoot = $('myReportsList');
    if (repRoot) {
      repRoot.innerHTML = myReports.length ? myReports.map(function (r) {
        return '<div class="ledger-row" style="display:block;align-items:flex-start"><div style="display:flex;justify-content:space-between;gap:10px">' +
          '<strong>#' + escapeHtml(String(r.id).slice(0, 6)) + ' ' + escapeHtml(r.reason) + '</strong>' +
          '<span class="tag-badge ' + (r.status === 'resolved' ? 'admin' : '') + '">' + (r.status === 'resolved' ? '已处理' : '等待受理') + '</span></div>' +
          '<div style="margin-top:5px;font-size:11.5px;color:var(--text-sub)">被举报：' + escapeHtml(r.targetName || '成员') + ' · ' + escapeHtml(r.time) + '</div>' +
          (r.snippet ? '<div class="result-note">处理结果：' + escapeHtml(r.snippet.slice(0, 80)) + '</div>' : '') + '</div>';
      }).join('') : '<div class="admin-empty">暂无举报记录</div>';
    }
    var punishRoot = $('myPunishments');
    if (punishRoot) {
      var myBans = state.bans.filter(function (b) { return b.userId === (state.currentUser && state.currentUser.id) || b.name === (me && me.name); });
      punishRoot.innerHTML = myBans.length ? myBans.map(function (b) {
        return '<div class="ledger-row"><span>' + escapeHtml(b.reason || '违规封禁') + ' <span class="muted">' + escapeHtml(b.time) + '</span></span><span class="tag-badge banned">封禁</span></div>';
      }).join('') : '<div class="admin-empty">没有处罚记录</div>';
    }
    renderSecurityStatus();
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-settings-tab]'), function (b) {
    b.addEventListener('click', function () { state.settingsTab = b.getAttribute('data-settings-tab'); renderSettingsPane(); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-theme-preset]'), function (b) {
    b.addEventListener('click', function () {
      settings.theme = b.getAttribute('data-theme-preset');
      $('setTheme').value = settings.theme;
      saveSettings(); renderSettingsPane();
    });
  });
  $('btnViewMyProfile').addEventListener('click', function () { if (state.currentUser) openProfileView(state.currentUser.id); });
  $('btnHeroViewProfile').addEventListener('click', function () { $('btnViewMyProfile').click(); });
  $('btnHeroEditProfile').addEventListener('click', function () { $('btnEditProfile').click(); });
  $('btnGoShopBg').addEventListener('click', function () { showToast('商场下个版本开放', '聊天背景设置暂不可用'); });
  $('btnRefreshMyReports').addEventListener('click', function () { refreshCloudData(); renderSettingsPane(); });
  var pwdMode = 'old';
  Array.prototype.forEach.call(document.querySelectorAll('#pwdModeTabs [data-pwdmode]'), function (btn) {
    btn.addEventListener('click', function () {
      pwdMode = btn.getAttribute('data-pwdmode');
      Array.prototype.forEach.call(document.querySelectorAll('#pwdModeTabs [data-pwdmode]'), function (b) {
        b.classList.toggle('active', b === btn);
      });
      $('pwdByOld').classList.toggle('hidden', pwdMode !== 'old');
      $('pwdByEmail').classList.toggle('hidden', pwdMode !== 'email');
    });
  });
  $('btnChangePassword').addEventListener('click', function () {
    var oldPass = $('settingsOldPassword').value;
    var pass = $('settingsNewPassword').value;
    var email = state.currentUser && state.currentUser.email;
    if (!email) { showAlert('提示', '未获取到当前账号邮箱，请改用邮箱验证码修改', { tone: 'warn' }); return; }
    if (!oldPass) { showAlert('提示', '请先输入当前密码', { tone: 'warn' }); return; }
    if (pass.length < 6) { showAlert('提示', '新密码至少 6 位', { tone: 'warn' }); return; }
    if (oldPass === pass) { showAlert('提示', '新密码不能与当前密码相同', { tone: 'warn' }); return; }
    cloudVerifyPasswordToken(email, oldPass).then(function (token) {
      if (!token) throw new Error('当前密码验证失败');
      return cloudSetPassword(pass, token);
    }).then(function () {
      $('settingsOldPassword').value = ''; $('settingsNewPassword').value = '';
      recordPasswordChanged();
      showToast('密码已更新', '下次登录请使用新密码');
    }).catch(function (err) {
      var msg = String(err && err.message || '');
      showAlert('操作失败', /Invalid login credentials|400|401/i.test(msg) ? '当前密码不正确' : ('更新失败：' + msg), { tone: 'danger' });
    });
  });
  $('btnSendPwdCode').addEventListener('click', function () {
    var email = ($('settingsPwdEmail').value || '').trim();
    if (!validEmail(email)) { showAlert('提示', '请输入正确的注册邮箱', { tone: 'warn' }); return; }
    cloudSendPasswordCode(email).then(function () {
      showToast('验证码已发送', '请查收邮件并输入验证码');
    }).catch(function (err) { showAlert('发送失败', err.message, { tone: 'danger' }); });
  });
  $('btnChangePasswordByEmail').addEventListener('click', function () {
    var email = ($('settingsPwdEmail').value || '').trim();
    var code = ($('settingsPwdCode').value || '').trim();
    var pass = $('settingsPwdNewPassword').value;
    if (!validEmail(email)) { showAlert('提示', '请输入正确的注册邮箱', { tone: 'warn' }); return; }
    if (!code) { showAlert('提示', '请输入邮件验证码', { tone: 'warn' }); return; }
    if (pass.length < 6) { showAlert('提示', '新密码至少 6 位', { tone: 'warn' }); return; }
    cloudVerifyOtpOnly(email, code).then(function (data) {
      var token = data && data.access_token;
      if (!token) throw new Error('验证码无效或已过期');
      return cloudSetPassword(pass, token);
    }).then(function () {
      $('settingsPwdCode').value = ''; $('settingsPwdNewPassword').value = '';
      recordPasswordChanged();
      showToast('密码已更新', '下次登录请使用新密码');
    }).catch(function (err) { showAlert('操作失败', '更新失败：' + (err && err.message || ''), { tone: 'danger' }); });
  });
  // 左下角头像点击展开快捷菜单（退出登录更顺手）
  var railAvatarEl = $('railAvatar');
  if (railAvatarEl) railAvatarEl.addEventListener('click', function (e) {
    e.preventDefault(); e.stopPropagation();
    var r = railAvatarEl.getBoundingClientRect();
    showContextMenu(r.right + 8, Math.max(8, r.bottom - 128), [
      { id: 'profile', label: '个人主页', icon: 'user', run: function () { if (state.currentUser) openProfileView(state.currentUser.id); } },
      { id: 'settings', label: '偏好设置', icon: 'checkSmall', run: function () { setNav('settings'); } },
      { id: 'logout', label: '退出登录', icon: 'ban', danger: true, run: function () { $('btnLogout').click(); } }
    ]);
  });
  $('btnSubmitAppeal').addEventListener('click', function () { submitFeedbackForm('appeal', $('appealSubject').value, $('appealContent').value); });
  $('btnBanAppeal').addEventListener('click', function () {
    $('banAppealReason').value = ''; $('banAppealHint').textContent = '';
    $('banAppealModal').classList.remove('hidden');
    $('banAppealReason').focus();
  });
  $('btnSubmitBanAppeal').addEventListener('click', function () {
    var reason = ($('banAppealReason').value || '').trim();
    if (reason.length < 5) { $('banAppealHint').textContent = '请填写至少 5 个字的申诉理由。'; return; }
    submitFeedbackForm('appeal', '账号封禁申诉', reason, function () { $('banAppealModal').classList.add('hidden'); });
  });
  $('btnBanLogout').addEventListener('click', function () { $('btnLogout').click(); });
  $('btnOpenFeedback').addEventListener('click', function () { setNav('feedback'); });

  /* ---------------- 意见反馈 / 申诉接口 ---------------- */
  function openFeedbackModal(type) {
    $('feedbackModalTitle').textContent = type === 'appeal' ? '提交申诉' : '意见反馈';
    $('feedbackSubject').value = ''; $('feedbackContent').value = '';
    if ($('feedbackError')) $('feedbackError').value = '';
    $('feedbackModal').classList.remove('hidden');
    $('feedbackSubject').focus();
  }
  var FEEDBACK_STATUS = {
    ignored: '不作处理', open: '待处理', processing: '处理中', resolved: '已处理'
  };
  var BUG_LEVEL_LABELS = { level1: '一级 Bug', level2: '二级 Bug', level3: '三级 Bug' };
  function clientInfoString() {
    var ua = navigator.userAgent || '';
    var os = '未知系统';
    if (/Windows NT 10/.test(ua)) os = 'Windows 10/11';
    else if (/Windows/.test(ua)) os = 'Windows';
    else if (/Mac OS X/.test(ua)) os = 'macOS';
    else if (/Android/.test(ua)) os = 'Android';
    else if (/iPhone|iPad/.test(ua)) os = 'iOS';
    else if (/Linux/.test(ua)) os = 'Linux';
    var br = '未知浏览器';
    if (/Edg\//.test(ua)) br = 'Edge ' + (ua.match(/Edg\/([\d.]+)/) || [])[1];
    else if (/Chrome\//.test(ua)) br = 'Chrome ' + (ua.match(/Chrome\/([\d.]+)/) || [])[1];
    else if (/Firefox\//.test(ua)) br = 'Firefox ' + (ua.match(/Firefox\/([\d.]+)/) || [])[1];
    else if (/Safari\//.test(ua)) br = 'Safari ' + (ua.match(/Version\/([\d.]+)/) || [])[1];
    var theme = document.documentElement.getAttribute('data-theme') || 'default';
    var themeLabel = { default: '浅色', slate: '石板灰', dark: '深色' }[theme] || theme;
    return os + ' · ' + br + ' · 主题：' + themeLabel + ' · TeamFlow ' + APP_VERSION + ' · ' + (window.innerWidth || 0) + '×' + (window.innerHeight || 0);
  }
  function feedbackImagesHtml(list) {
    if (!Array.isArray(list) || !list.length) return '';
    return '<div class="fb-images">' + list.map(function (x) {
      var u = cloudImageUrl(typeof x === 'string' ? x : (x.url || ''));
      if (!u) return '';
      return '<a href="' + escapeHtml(u) + '" target="_blank" rel="noopener" title="查看大图"><img src="' + escapeHtml(u) + '" alt="反馈附件" onerror="this.parentNode.remove()" /></a>';
    }).join('') + '</div>';
  }
  function submitFeedbackForm(type, subject, content, onSuccess, errorText) {
    subject = (subject || '').trim() || (type === 'appeal' ? '账号申诉' : '用户反馈');
    content = (content || '').trim();
    errorText = (errorText || '').trim();
    if (errorText) content += (content ? '\n\n' : '') + '【报错信息（完整复制）】\n' + errorText;
    if (!content) {
      var emptyMsg = type === 'appeal' ? '请填写申诉理由。' : '请填写具体内容。';
      $('feedbackHint').textContent = emptyMsg;
      if ($('banAppealHint')) $('banAppealHint').textContent = emptyMsg;
      return;
    }
    var payload = { p_type: type, p_subject: subject, p_content: content,
      p_feedback_type: type === 'appeal' ? '账号申诉' : '设置内反馈', p_client_info: clientInfoString() };
    var p = isCloud
      ? api('/rest/v1/rpc/submit_feedback', { method: 'POST', headers: cloudHeaders(), body: JSON.stringify(payload) })
        .then(function (id) { return { id: id }; })
      : Promise.resolve({ id: uid() });
    p.then(function (row) {
      state.feedbacks.unshift({ id: row.id, userId: state.currentUser.id, type: type, subject: subject, content: content, status: 'open', reply: '', time: nowLabel() });
      $('feedbackModal').classList.add('hidden');
      if ($('feedbackError')) $('feedbackError').value = '';
      $('appealSubject').value = ''; $('appealContent').value = '';
      $('feedbackHint').textContent = '';
      if ($('banAppealHint')) $('banAppealHint').textContent = '';
      showToast('已提交', type === 'appeal' ? '管理员将在后台「举报审批 → 举报申诉」中受理' : '管理员将在后台「意见反馈」中受理');
      if (isManager()) renderAdmin();
      if (onSuccess) onSuccess();
    }).catch(function (err) {
      $('feedbackHint').textContent = '提交失败：' + err.message;
      if ($('banAppealHint')) $('banAppealHint').textContent = '提交失败：' + err.message;
    });
  }
  $('btnCancelFeedback').addEventListener('click', function () { $('feedbackModal').classList.add('hidden'); });
  $('btnConfirmFeedback').addEventListener('click', function () {
    submitFeedbackForm('feedback', $('feedbackSubject').value, $('feedbackContent').value, null,
      $('feedbackError') ? $('feedbackError').value : '');
  });

  /* ---------------- 版本反馈独立页面 ---------------- */
  function feedbackStatusBadge(status) {
    var cls = { ignored: '', open: 'urgent', processing: 'admin', resolved: 'success' }[status] || '';
    return '<span class="tag-badge ' + cls + '">' + escapeHtml(FEEDBACK_STATUS[status] || '待处理') + '</span>';
  }
  function renderFeedbackPage() {
    var root = $('myFeedbackList');
    if (!root || !state.currentUser) return;
    var mine = state.feedbacks.filter(function (f) { return f.userId === state.currentUser.id && f.type !== 'appeal'; });
    root.innerHTML = mine.length ? mine.map(function (f) {
      var bugTag = f.bugLevel ? '<span class="tag-badge ' + escapeHtml(f.bugLevel) + '">' + escapeHtml(BUG_LEVEL_LABELS[f.bugLevel] || '') + '</span>' : '';
      return '<div class="feedback-card"><div class="feedback-card-head">' +
        feedbackStatusBadge(f.status) + bugTag +
        '<span class="tag-badge">' + escapeHtml(f.feedbackType || '版本建议') + '</span>' +
        '<strong>' + escapeHtml(f.subject || '用户反馈') + '</strong>' +
        '<small class="muted">' + escapeHtml(f.time || '') + '</small></div>' +
        '<p>' + escapeHtml(f.content) + '</p>' +
        (f.clientInfo ? '<div class="fb-env-box"><span>提交环境</span><strong>' + escapeHtml(f.clientInfo) + '</strong></div>' : '') +
        feedbackImagesHtml(f.attachments) +
        (f.reply ? '<div class="feedback-reply">管理员回复：' + escapeHtml(f.reply) + '</div>' : '') + '</div>';
    }).join('') : '<div class="empty-state"><div class="empty-illustration">' + ico('message') + '</div><h4>还没有提交过反馈</h4><p>写下你对当前版本的意见或想法，管理员会在后台逐条受理。</p></div>';
  }
  Array.prototype.forEach.call(document.querySelectorAll('#feedbackTypes [data-ftype]'), function (b) {
    b.addEventListener('click', function () {
      state.feedbackType = b.getAttribute('data-ftype');
      Array.prototype.forEach.call(document.querySelectorAll('#feedbackTypes [data-ftype]'), function (x) {
        x.classList.toggle('active', x === b);
      });
      var row = $('bugLevelRow');
      if (row) row.classList.toggle('hidden', state.feedbackType !== '问题反馈');
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('#feedbackBugLevels [data-fbug]'), function (b) {
    b.addEventListener('click', function () {
      state.feedbackBugLevel = b.getAttribute('data-fbug');
      Array.prototype.forEach.call(document.querySelectorAll('#feedbackBugLevels [data-fbug]'), function (x) {
        x.classList.toggle('active', x === b);
      });
    });
  });
  function renderFbAttachPreview() {
    var box = $('fbAttachPreview');
    if (!box) return;
    box.innerHTML = state.feedbackAttachments.map(function (a, i) {
      return '<div class="fb-attach-thumb"><img src="' + escapeHtml(a.preview || cloudImageUrl(a.url)) + '" alt="附件" />' +
        '<button type="button" data-fb-rm="' + i + '" title="移除">×</button></div>';
    }).join('');
    Array.prototype.forEach.call(box.querySelectorAll('[data-fb-rm]'), function (btn) {
      btn.addEventListener('click', function () { state.feedbackAttachments.splice(Number(btn.getAttribute('data-fb-rm')), 1); renderFbAttachPreview(); });
    });
  }
  function uploadFeedbackImage(file) {
    if (!isCloud || !session || !state.currentUser) return Promise.resolve({ preview: URL.createObjectURL(file), local: true });
    var ext = (file.name.split('.').pop() || 'png').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6) || 'png';
    var path = state.currentUser.id + '/feedback/' + uid() + '.' + ext;
    return api('/storage/v1/object/chat/' + path, {
      method: 'POST', headers: Object.assign({ 'Content-Type': file.type || 'image/png', 'x-upsert': 'false' }, cloudHeaders()), body: file
    }).then(function () { return { url: 'storage:' + path, preview: URL.createObjectURL(file), name: file.name }; });
  }
  $('btnFbPickImage').addEventListener('click', function () { $('fbAttachInput').click(); });
  $('fbAttachInput').addEventListener('change', function () {
    var files = Array.prototype.slice.call(this.files || []);
    this.value = '';
    var remain = Math.max(0, 4 - state.feedbackAttachments.length);
    if (!remain) { $('fbAttachHint').textContent = '最多上传 4 张图片'; return; }
    files = files.slice(0, remain);
    Promise.all(files.map(function (f) {
      if (!/^image\//.test(f.type || '')) return Promise.resolve(null);
      if (f.size > 5 * 1024 * 1024) { $('fbAttachHint').textContent = f.name + ' 超过 5 MB，已跳过'; return Promise.resolve(null); }
      return uploadFeedbackImage(f);
    })).then(function (arr) {
      arr.filter(Boolean).forEach(function (a) { state.feedbackAttachments.push(a); });
      renderFbAttachPreview();
      $('fbAttachHint').textContent = '已选择 ' + state.feedbackAttachments.length + ' / 4 张图片';
    });
  });
  function refreshClientInfo() {
    var el = $('fbClientInfo');
    if (el) el.textContent = clientInfoString();
  }
  refreshClientInfo();
  $('btnRefreshMyFeedback').addEventListener('click', function () {
    if (isCloud) refreshCloudData(); else renderFeedbackPage();
  });
  $('btnFbPasteError').addEventListener('click', function () {
    if (!state.lastErrorText) {
      $('fbErrorHint').textContent = '还没有捕获到报错；请手动完整复制界面弹出的报错文字粘贴到上方。';
      return;
    }
    $('fbError').value = state.lastErrorText;
    $('fbErrorHint').textContent = '已粘贴最近一次报错，你可以继续补充或完整替换。';
  });
  $('btnSubmitVersionFeedback').addEventListener('click', function () {
    var subject = $('fbSubject').value.trim();
    var content = $('fbContent').value.trim();
    var errorText = ($('fbError') ? $('fbError').value : '').trim();
    if (!subject) { $('fbHint').textContent = '请填写反馈主题（必填）。'; $('fbSubject').focus(); return; }
    if (!content) { $('fbHint').textContent = '请填写详细内容（必填）。'; $('fbContent').focus(); return; }
    if (errorText) content += '\n\n【报错信息（完整复制）】\n' + errorText;
    var bugLevel = state.feedbackType === '问题反馈' ? state.feedbackBugLevel : '';
    if (state.feedbackType === '问题反馈' && !bugLevel) { $('fbHint').textContent = '请选择 Bug 等级。'; return; }
    var clientInfo = clientInfoString();
    refreshClientInfo();
    var attachments = state.feedbackAttachments.filter(function (a) { return a.url; }).map(function (a) {
      return { url: a.url, name: a.name || '图片' };
    });
    var typeLabel = state.feedbackType + (bugLevel ? ' · ' + BUG_LEVEL_LABELS[bugLevel] : '');
    var fullSubject = '[' + typeLabel + ' / ' + APP_VERSION + '] ' + subject;
    var payload = { p_type: 'feedback', p_subject: fullSubject, p_content: content,
      p_bug_level: bugLevel, p_feedback_type: state.feedbackType,
      p_client_info: clientInfo, p_attachments: attachments };
    var btn = $('btnSubmitVersionFeedback');
    btn.disabled = true; $('fbHint').textContent = '提交中…';
    var p = isCloud
      ? api('/rest/v1/rpc/submit_feedback', { method: 'POST', headers: cloudHeaders(), body: JSON.stringify(payload) })
        .then(function (id) { return { id: id }; })
      : Promise.resolve({ id: uid() });
    p.then(function (row) {
      btn.disabled = false;
      state.feedbacks.unshift({ id: row.id, userId: state.currentUser.id, type: 'feedback', subject: fullSubject,
        content: content, status: 'open', reply: '', time: nowLabel(), feedbackType: state.feedbackType,
        bugLevel: bugLevel, clientInfo: clientInfo, attachments: attachments });
      $('fbSubject').value = ''; $('fbContent').value = '';
      if ($('fbError')) $('fbError').value = '';
      if ($('fbErrorHint')) $('fbErrorHint').textContent = '选填；粘贴报错有助于管理员快速定位修复';
      state.feedbackAttachments = []; renderFbAttachPreview(); $('fbAttachHint').textContent = '支持 PNG / JPG / WebP，单张不超过 5 MB';
      $('fbHint').textContent = '已提交，管理员会在后台受理并回复；处理状态会实时同步到这里。';
      renderFeedbackPage();
      showToast('反馈已提交', '感谢你对 TeamFlow ' + APP_VERSION + ' 的意见与想法');
    }).catch(function (err) {
      btn.disabled = false; $('fbHint').textContent = '提交失败：' + err.message;
    });
  });

  /* ---------------- 商场、金币、红包、礼物与群庆祝 ---------------- */
  // 发送时预生成整数份额：每份至少 1 币，所有份额之和严格等于总金币
  function makePacketShares(total, count, mode) {
    var shares = [], i;
    if (mode === 'equal') {
      var each = Math.max(1, Math.floor(total / count));
      for (i = 0; i < count; i++) shares.push(each);
      var diff = total - each * count;
      for (i = 0; i < diff; i++) shares[i % count] += 1;
    } else {
      for (i = 0; i < count; i++) shares.push(1);
      var rest = Math.max(0, total - count);
      while (rest > 0) { shares[Math.floor(Math.random() * count)] += 1; rest -= 1; }
    }
    for (var n = shares.length - 1; n > 0; n--) {
      var r = Math.floor(Math.random() * (n + 1));
      var tmp = shares[n]; shares[n] = shares[r]; shares[r] = tmp;
    }
    return shares;
  }
  function claimRedPacket(msg, conv, userId) {
    var p = msg.meta.packet;
    // 云端以服务端 RPC 原子校验领取资格并发放金币（RLS 不允许普通成员改他人消息 meta）
    if (isCloud) {
      return callRpc('claim_red_packet', { p_message_id: msg.id }).then(function (res) {
        if (!res) {
          showAlert('领取失败', '请先更新云端 Schema（在 Supabase SQL Editor 完整重跑 schema.sql）后重试', { tone: 'danger' });
          return null;
        }
        p.claims = res.claims || p.claims || {};
        p.shares = p.shares || [];
        return res;
      });
    }
    // 本地兜底（仅无云端时使用），同样严格每人限领一次
    p.claims = p.claims || {};
    var prior = rpClaimOf(p, userId);
    if (prior != null) return Promise.resolve({ status: 'already', amount: prior, claims: p.claims, count: p.count, total: p.total });
    var claimedKeys = Object.keys(p.claims);
    if (claimedKeys.length >= p.count) return Promise.resolve({ status: 'sold_out', amount: 0, claims: p.claims, count: p.count, total: p.total });
    if (!Array.isArray(p.shares) || p.shares.length !== p.count) {
      p.shares = makePacketShares(p.total, p.count, p.mode);
    }
    var share = Math.max(1, Math.round(Number(p.shares[claimedKeys.length]) || 1));
    p.claims[String(userId)] = share;
    adjustCoins(userId, share, '领取红包：' + memberById(msg.sender).name);
    renderChat();
    return Promise.resolve({ status: 'ok', amount: share, claims: p.claims, count: p.count, total: p.total, balance: state.wallet.coins });
  }
  function openPacketOverlay(msg, conv, share) {
    var p = msg.meta.packet;
    var ov = $('packetOpenOverlay');
    if (!ov) return;
    var sender = memberById(msg.sender);
    $('rpOpenSender').textContent = (sender ? sender.name : '成员') + ' 的红包';
    $('rpOpenAmount').textContent = String(share);
    $('rpOpenWish').textContent = p.wish || '恭喜发财，大吉大利';
    $('rpOpenTip').textContent = state.currentUser && msg.sender === state.currentUser.id
      ? '已领回自己的 ' + share + ' 金币，存入钱包余额' : '已存入你的金币余额';
    var env = $('rpOpenEnvelope');
    env.classList.remove('opening');
    $('rpOpenCard').classList.remove('opened');
    env.classList.remove('hidden');
    $('rpOpenResult').classList.add('hidden');
    ov.classList.remove('hidden');
    setTimeout(function () { env.classList.add('opening'); }, 90);
    setTimeout(function () {
      env.classList.add('hidden');
      $('rpOpenResult').classList.remove('hidden');
      $('rpOpenCard').classList.add('opened');
    }, 620);
  }
  $('btnClosePacketOpen').addEventListener('click', function () { $('packetOpenOverlay').classList.add('hidden'); });
  $('packetOpenOverlay').addEventListener('click', function (e) { if (e.target === this) this.classList.add('hidden'); });
  function onCelebrationActivated(msg, conv, c, broadcast) {
    if (hasViewedCelebration(msg.id)) return;
    var item = celebrationById(c.type);
    var count = (c.participants || []).length;
    var names = (c.participants || []).map(function (id) { return memberById(id).name; });
    var sub = c.wish || (names.join('、') + ' 共同触发了「' + item.name + '」庆祝');
    if (broadcast && state.realtimeConvTopic) {
      sendWs({ topic: state.realtimeConvTopic, event: 'broadcast',
        payload: { event: 'celebrate', payload: { msgId: msg.id, type: c.type, wish: c.wish || '', names: names, count: count } }, ref: 'c' + (++wsRef) });
    }
    openCelebrateOverlay(item, item.name + '庆祝 · ' + count + ' 人合力', sub,
      { msgId: msg.id, once: count <= 2, grand: count > 2 });
    if (count > 2) markCelebrationViewed(msg.id);
    if (!c.announced) {
      c.announced = true;
      appendMessage({ id: uid(), sender: state.currentUser.id, text: names.join('、') + ' 等 ' + count + ' 人合力触发了「' + item.name + '」庆祝',
        kind: 'system', time: nowLabel(), meta: { system_event: 'celebration.triggered' } });
    }
  }
  function joinCelebration(msg, conv, userId) {
    var c = msg.meta.celebrate;
    if (!c || c.mode !== 'group' || c.status === 'active') return;
    if (isCloud) {
      if (userId !== (state.currentUser && state.currentUser.id)) return;
      api('/rest/v1/rpc/join_celebration', {
        method: 'POST', headers: cloudHeaders(), body: JSON.stringify({ p_message_id: msg.id })
      }).then(function (res) {
        if (!res) return;
        c.participants = res.participants || c.participants || [];
        c.target = res.target || c.target;
        c.status = res.status || c.status;
        if (res.justActivated || c.status === 'active') onCelebrationActivated(msg, conv, c, true);
         renderChat();
      }).catch(function () {
        $('syncStatus').textContent = '合力庆祝未同步，请重新运行 schema.sql';
      });
      return;
    }
    c.participants = c.participants || [];
    if (c.participants.indexOf(userId) >= 0) return;
    c.participants.push(userId);
    if (c.participants.length >= c.target) {
      c.status = 'active';
      onCelebrationActivated(msg, conv, c, false);
    }
    persistMessageUpdate(conv, msg);  renderChat();
  }
  var TOAST_ICON = { info: 'bell', success: 'check', warn: 'report', danger: 'ban', urgent: 'target' };
  function toastShell(title, body, opts) {
    opts = opts || {};
    var stack = $('toastStack');
    if (!stack) return null;
    var card = document.createElement('div');
    card.className = 'toast-card';
    var art = opts.item
      ? '<span class="toast-art"' + artStyle(opts.item) + '>' + drawShopArt(opts.item, 32) + '</span>'
      : '<div class="toast-icon ' + escapeHtml(opts.tone || '') + '">' + ico(TOAST_ICON[opts.tone] || 'bell') + '</div>';
    card.innerHTML = art +
      '<div class="toast-body"><div class="toast-title">' + escapeHtml(title) + '</div>' +
      (body ? '<div class="toast-text">' + escapeHtml(body) + '</div>' : '') + '</div>' +
      '<div class="toast-actions"></div>' +
      '<button type="button" class="icon-btn toast-close" title="关闭">' +
      '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>';
    stack.appendChild(card);
    while (stack.children.length > 4) stack.removeChild(stack.firstChild);
    return card;
  }
  function dismissToast(card) {
    if (!card || !card.parentNode) return;
    card.classList.add('out');
    setTimeout(function () { if (card.parentNode) card.parentNode.removeChild(card); }, 260);
  }
  function bindToastClose(card, onClose) {
    var btn = card.querySelector('.toast-close');
    if (btn) btn.addEventListener('click', function () { dismissToast(card); if (onClose) onClose(); });
  }
  function showToast(title, body, item) {
    var card = toastShell(title, body, { item: item, tone: item ? 'info' : 'success' });
    if (!card) return;
    bindToastClose(card);
    setTimeout(function () { dismissToast(card); }, 4600);
  }
  // 统一右上角提醒（替代网页 alert）
  function captureLastError(text) {
    var msg = String(text || '').trim();
    if (msg) state.lastErrorText = msg.slice(0, 2900);
  }
  window.addEventListener('error', function (e) {
    captureLastError((e.message || '脚本错误') + (e.filename ? '\n' + e.filename + ':' + (e.lineno || 0) : ''));
  });
  window.addEventListener('unhandledrejection', function (e) {
    captureLastError('未捕获的异步异常：' + String((e.reason && e.reason.message) || e.reason || '未知错误'));
  });
  function showAlert(title, body, opts) {
    opts = opts || {};
    if (opts.tone === 'danger' || /失败|错误|violates|exception|error/i.test(String(body || ''))) {
      captureLastError(String(title || '错误') + '：' + String(body || ''));
    }
    var card = toastShell(title, body, { tone: opts.tone || 'warn' });
    if (!card) return;
    if (opts.actionLabel && opts.onAction) {
      var act = document.createElement('button');
      act.type = 'button'; act.className = 'primary-btn'; act.textContent = opts.actionLabel;
      act.addEventListener('click', function () { dismissToast(card); opts.onAction(); });
      card.querySelector('.toast-actions').appendChild(act);
    }
    bindToastClose(card);
    setTimeout(function () { dismissToast(card); }, 7000);
  }
  // 统一右上角确认（替代网页 confirm）
  function askConfirm(title, body, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var settled = false;
      var card = toastShell(title, body, { tone: opts.tone || 'warn' });
      if (!card) { resolve(false); return; }
      var actions = card.querySelector('.toast-actions');
      var ok = document.createElement('button');
      ok.type = 'button'; ok.className = 'primary-btn'; ok.textContent = opts.okLabel || '确定';
      var cancel = document.createElement('button');
      cancel.type = 'button'; cancel.className = 'ghost-btn'; cancel.textContent = '取消';
      function done(val) { if (settled) return; settled = true; dismissToast(card); resolve(val); }
      ok.addEventListener('click', function () { done(true); });
      cancel.addEventListener('click', function () { done(false); });
      bindToastClose(card, function () { done(false); });
      actions.appendChild(ok); actions.appendChild(cancel);
      setTimeout(function () { done(false); }, 15000);
    });
  }
  function celebrationViewedList() {
    return readJson('tf_cele_viewed_v25', []);
  }
  function hasViewedCelebration(id) {
    return !!id && celebrationViewedList().indexOf(id) >= 0;
  }
  function markCelebrationViewed(id) {
    if (!id) return;
    var list = celebrationViewedList();
    if (list.indexOf(id) >= 0) return;
    list.push(id);
    writeJson('tf_cele_viewed_v25', list.slice(-200));
  }
  function startFireworks(grand) {
    var overlay = $('celebrateOverlay'), canvas = $('fireworksCanvas');
    if (!canvas || !overlay) return;
    if (state.fireworksFrame) cancelAnimationFrame(state.fireworksFrame);
    if (state.fireworksStopTimer) clearTimeout(state.fireworksStopTimer);
    var rect = overlay.getBoundingClientRect();
    var W = Math.max(1, rect.width), H = Math.max(1, rect.height);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var palette = ['#ffcf5c', '#ff8094', '#7ca9ff', '#b78cff', '#59dec4', '#fff0b2', '#ff9f5a'];
    var rockets = [], sparks = [];
    var duration = grand ? 8200 : 6200;
    var start = performance.now();
    var lastLaunch = 0;
    function launch() {
      var color = palette[Math.floor(Math.random() * palette.length)];
      rockets.push({ x: W * (0.1 + Math.random() * 0.8), y: H + 8, vx: (Math.random() - .5) * .7,
        vy: -(3.8 + Math.random() * 2.6), ty: H * (0.12 + Math.random() * 0.42), color: color });
    }
    function explode(r) {
      var n = grand ? (86 + Math.floor(Math.random() * 34)) : (56 + Math.floor(Math.random() * 22));
      for (var i = 0; i < n; i++) {
        var ang = (Math.PI * 2 * i) / n + (Math.random() - .5) * .18;
        var spd = (grand ? 1.4 : 1.05) + Math.random() * (grand ? 3.5 : 2.4);
        sparks.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          life: 1, decay: .008 + Math.random() * .012, size: 1.2 + Math.random() * 1.9,
          color: Math.random() < .22 ? '#fff8dc' : r.color });
      }
      if (grand && Math.random() < .4) {
        for (var j = 0; j < 24; j++) {
          var a2 = (Math.PI * 2 * j) / 24;
          sparks.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: Math.cos(a2) * 5.2, vy: Math.sin(a2) * 5.2,
            life: 1, decay: .011, size: 2.1, color: '#fff3c4' });
        }
      }
    }
    function frame(now) {
      var elapsed = now - start;
      if (elapsed < duration && now - lastLaunch > (grand ? 220 : 380)) { launch(); lastLaunch = now; }
      ctx.clearRect(0, 0, W, H);
      for (var i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i];
        var prx = r.x, pry = r.y;
        r.x += r.vx; r.y += r.vy; r.vy += .055;
        ctx.strokeStyle = r.color; ctx.lineWidth = 2; ctx.globalAlpha = .85;
        ctx.beginPath(); ctx.moveTo(prx, pry); ctx.lineTo(r.x, r.y); ctx.stroke();
        if (r.y <= r.ty || r.vy >= -.5) { explode(r); rockets.splice(i, 1); }
      }
      for (var k = sparks.length - 1; k >= 0; k--) {
        var s = sparks[k];
        s.px = s.x; s.py = s.y;
        s.x += s.vx; s.y += s.vy;
        s.vx *= .984; s.vy = s.vy * .984 + .042;
        s.life -= s.decay;
        if (s.life <= 0) { sparks.splice(k, 1); continue; }
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.strokeStyle = s.color; ctx.lineWidth = s.size; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.px, s.py); ctx.lineTo(s.x, s.y); ctx.stroke();
        ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.size * .55, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (elapsed < duration || rockets.length || sparks.length) {
        state.fireworksFrame = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, W, H);
        state.fireworksFrame = null;
      }
    }
    state.fireworksFrame = requestAnimationFrame(frame);
    state.fireworksStopTimer = setTimeout(function () {
      $('celebrateOverlay').classList.add('hidden');
      if (state.fireworksFrame) cancelAnimationFrame(state.fireworksFrame);
      state.fireworksFrame = null;
      var c = $('fireworksCanvas'); if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
    }, duration + 1400);
  }
  function openCelebrateOverlay(item, title, sub, opts) {
    opts = opts || {};
    if (opts.once && hasViewedCelebration(opts.msgId)) return;
    if (opts.once) markCelebrationViewed(opts.msgId);
    var overlay = $('celebrateOverlay');
    if (!overlay) return;
    $('fireworksCaption').textContent = title + (sub ? ' · ' + sub : '');
    overlay.classList.remove('hidden');
    startFireworks(!!opts.grand);
    showToast(title, sub, item);
    if (state.celebrateTimer) clearTimeout(state.celebrateTimer);
    state.celebrateTimer = setTimeout(function () { overlay.classList.add('hidden'); }, (opts.grand ? 8200 : 6200) + 1400);
  }

  /* ---------------- 群文件与分级存储套餐（v2.1.18） ---------------- */
  var GROUP_FILE_PLANS = [
    { code: 'temp', name: '临时存储', keep: '3 小时', hours: 3, price: 0, tag: '免费', desc: '所有聊群默认开启，到期后所有文件自动清理', perks: ['单文件最大 50 MB', '全群成员可上传与下载', '3 小时后自动清理'] },
    { code: 'day', name: '24 小时存储', keep: '24 小时', hours: 24, price: 30, tag: '实惠', desc: '适合日常文件流转与短时共享', perks: ['文件保留 24 小时', '全群成员共享空间', '按月订阅 30 天'] },
    { code: 'week', name: '一周存储', keep: '7 天', hours: 168, price: 68, tag: '推荐', desc: '适合项目协作与资料共享', perks: ['文件保留 7 天', '全群成员共享空间', '按月订阅 30 天'] },
    { code: 'month', name: '一月存储', keep: '30 天', hours: 720, price: 128, tag: '超值', desc: '适合长期资料归档与作品交付', perks: ['文件保留 30 天', '全群成员共享空间', '按月订阅 30 天'] }
  ];
  function groupFilePlanInfo(code) {
    return GROUP_FILE_PLANS.find(function (p) { return p.code === code; }) || GROUP_FILE_PLANS[0];
  }
  function convIsLobby(conv) {
    return !!(conv && (conv.isLobby || conv.is_lobby || conv.id === LOBBY_ID));
  }
  function canUpgradeGroupFiles(conv) {
    if (!conv || conv.type !== 'group' || !state.currentUser) return false;
    if (convIsLobby(conv)) return !!isAdmin();
    // 普通聊群：仅群主 / 群管理员可升级（与服务端 purchase_group_file_plan 一致）
    return isGroupOwner(conv) || ((conv.memberRoles || {})[state.currentUser.id] === 'admin');
  }
  function groupFilePlanOf(convId) {
    var p = state.groupFilePlans && state.groupFilePlans[convId];
    if (convIsLobby({ id: convId })) {
      // 大群默认最高等级（一月存储）；管理员随时免费调整且不受 30 天到期限制
      if (!p) return { conversation_id: convId, plan_code: 'month', paid_until: '2099-12-31T00:00:00.000Z', purchased_by: null };
      return p.plan_code === 'temp' ? null : p;
    }
    if (p && p.paid_until && new Date(p.paid_until).getTime() > Date.now()) return p;
    return null;
  }
  function groupFileCurrentPlan(convId) {
    var p = groupFilePlanOf(convId);
    return p ? groupFilePlanInfo(p.plan_code) : GROUP_FILE_PLANS[0];
  }
  var GROUP_LEVELS = [
    { code: 'temp', badge: '普通群', cls: 'normal', quota: 20 },
    { code: 'day', badge: '24小时群', cls: 'day', quota: 50 },
    { code: 'week', badge: '一周群', cls: 'week', quota: 100 },
    { code: 'month', badge: '一月群', cls: 'month', quota: 300 }
  ];
  function groupLevelOf(convId) {
    var p = groupFilePlanOf(convId);
    var code = p ? p.plan_code : 'temp';
    return GROUP_LEVELS.find(function (x) { return x.code === code; }) || GROUP_LEVELS[0];
  }
  function groupEssenceQuota(convId) { return groupLevelOf(convId).quota; }
  function groupLevelBadgeHtml(conv, pos) {
    if (!conv || conv.type !== 'group' || conv.showLevelBadge === false) return '';
    var lv = groupLevelOf(conv.id);
    return '<span class="group-level-badge ' + lv.cls + (pos ? ' ' + pos : '') +
      '" title="群等级：' + escapeHtml(lv.badge) + ' · 群精华上限 ' + lv.quota + ' 条">' + escapeHtml(lv.badge) + '</span>';
  }
  function isGroupEssence(convId, msgId) {
    return (state.groupEssences[convId] || []).some(function (e) { return e.messageId === msgId; });
  }
  function canManageEssence(conv) {
    if (!conv || conv.type !== 'group' || !state.currentUser) return false;
    return isGroupOwner(conv) || ((conv.memberRoles || {})[state.currentUser.id] === 'admin') || isAdmin();
  }
  function groupFileRemainText(iso) {
    var diff = new Date(iso).getTime() - Date.now();
    if (!isFinite(diff) || diff <= 0) return '已到期';
    var mins = Math.ceil(diff / 60000);
    if (mins < 60) return '剩 ' + mins + ' 分钟';
    var hours = Math.floor(mins / 60);
    if (hours < 48) return '剩 ' + hours + ' 小时 ' + (mins % 60) + ' 分';
    return '剩 ' + Math.ceil(hours / 24) + ' 天';
  }
  var lastGroupFileCleanupAt = 0;
  function triggerGroupFileCleanup(force) {
    if (!isCloud || !session || !session.access_token) return Promise.resolve(null);
    if (!force && Date.now() - lastGroupFileCleanupAt < 60000) return Promise.resolve(null);
    lastGroupFileCleanupAt = Date.now();
    return api('/functions/v1/group-file-cleanup', {
      method: 'POST', headers: cloudHeaders(), body: '{}'
    }).then(function (res) {
      if (res && res.deleted > 0) return refreshCloudData().then(function () { return res; });
      return res;
    }).catch(function () { return null; });
  }
  function groupFileIcon(name) {
    var ext = String(name || '').split('.').pop().toLowerCase();
    var color = 'var(--brand)';
    if (/^(png|jpg|jpeg|gif|webp|bmp|svg)$/.test(ext)) color = '#22a06b';
    else if (/^(zip|rar|7z|tar|gz)$/.test(ext)) color = '#e5a23a';
    else if (/^(pdf|doc|docx|txt|md)$/.test(ext)) color = '#d34843';
    else if (/^(mp4|mov|mp3|wav)$/.test(ext)) color = '#7c5cd6';
    return '<span class="gf-file-ico" style="color:' + color + '">' +
      '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M5 2.8h6.2L15.5 7v10.2a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V3.8a1 1 0 0 1 1-1z"/><path d="M11 2.8V7h4.5"/><path d="M7.2 11h5.6M7.2 13.8h4"/></svg></span>';
  }
  function openGroupFilesModal(convId) {
    var conv = state.conversations.find(function (c) { return c.id === convId && c.type === 'group'; });
    if (!conv) return;
    state.groupFilesConvId = convId;
    $('groupFilesModal').classList.remove('hidden');
    renderGroupFilesModal();
    if (isCloud) {
      refreshCloudData().then(renderGroupFilesModal);
      triggerGroupFileCleanup().then(renderGroupFilesModal);
    }
  }
  function closeGroupFilesModal() {
    $('groupFilesModal').classList.add('hidden');
    state.groupFilesConvId = '';
  }
  function renderGroupFilesModal() {
    var convId = state.groupFilesConvId;
    var conv = state.conversations.find(function (c) { return c.id === convId; });
    if (!conv || $('groupFilesModal').classList.contains('hidden')) return;
    var plan = groupFileCurrentPlan(convId);
    var sub = groupFilePlanOf(convId);
    var now = Date.now();
    var files = state.groupFiles.filter(function (f) {
      return f.convId === convId && new Date(f.expiresAt).getTime() > now;
    });
    var totalSize = files.reduce(function (s, f) { return s + (f.fileSize || 0); }, 0);
    var lobby = convIsLobby(conv);
    var mayUpgrade = canUpgradeGroupFiles(conv);
    $('gfTitle').textContent = '群文件 · ' + convDisplayName(conv);
    $('gfPlanBadge').textContent = lobby
      ? ('统一大群 · ' + plan.name + '（最高等级，管理员免费设置 · ' + plan.keep + '）')
      : (sub ? (plan.name + ' · 有效期至 ' + formatCloudDate(sub.paid_until)) : '免费临时存储 · 3 小时');
    $('gfSummary').textContent = files.length + ' 个文件 · ' + formatBytes(totalSize) + ' · 单文件最大 50 MB';
    var upBtn = $('btnGfUpgrade');
    upBtn.classList.toggle('hidden', !mayUpgrade);
    upBtn.textContent = lobby ? '免费调整档位' : (sub ? '续费 / 升级' : '升级存储');
    var root = $('gfFileList');
    root.innerHTML = files.length ? files.map(function (f) {
      var url = cloudImageUrl(f.storagePath);
      var mine = !state.currentUser || f.uploaderId === state.currentUser.id;
      var urgent = (new Date(f.expiresAt).getTime() - now) < 3600000;
      var uploader = memberById(f.uploaderId);
      return '<div class="gf-file-row">' + groupFileIcon(f.fileName) +
        '<div class="gf-file-main"><strong title="' + escapeHtml(f.fileName) + '">' + escapeHtml(f.fileName) + '</strong>' +
        '<small>' + formatBytes(f.fileSize) + ' · ' + escapeHtml(uploader ? uploader.name : '成员') + ' · ' +
        escapeHtml(formatCloudTime(f.createdAt)) + '</small></div>' +
        '<span class="gf-expire' + (urgent ? ' urgent' : '') + '">' + escapeHtml(groupFileRemainText(f.expiresAt)) + '</span>' +
        '<a class="hm-mini-btn" href="' + escapeHtml(url) + '" target="_blank" rel="noopener" download="' + escapeHtml(f.fileName) + '">下载</a>' +
        (mine ? '<button type="button" class="hm-mini-btn danger" data-gf-del="' + escapeHtml(f.id) + '">删除</button>' : '') +
        '</div>';
    }).join('') : '<div class="gf-empty">暂无群文件，点击「上传文件」开始共享。<br>' +
      (lobby ? '统一大群默认最高等级，文件保留 ' + escapeHtml(plan.keep) + '，到期前不会被清理。'
        : (plan.code === 'temp' ? '免费临时存储的文件将在上传 3 小时后自动清理。' : '当前套餐文件保留 ' + escapeHtml(plan.keep) + '。')) +
      (!mayUpgrade && !lobby ? '<br>仅群主 / 群管理员可升级群文件存储方案。' : '') + '</div>';
    Array.prototype.forEach.call(root.querySelectorAll('[data-gf-del]'), function (b) {
      b.addEventListener('click', function () {
        var f = files.find(function (x) { return x.id === b.getAttribute('data-gf-del'); });
        if (f) deleteGroupFile(f);
      });
    });
  }
  function uploadGroupFile(file) {
    var convId = state.groupFilesConvId;
    if (!file || !convId || !isCloud) return;
    if (file.size > 52428800) { showAlert('文件过大', '群文件单文件最大 50 MB', { tone: 'warn' }); return; }
    var safeName = file.name.replace(/[^\w.\-\u4e00-\u9fa5]/g, '_').slice(0, 100);
    var path = state.currentUser.id + '/groupfiles/' + convId + '/' + uid() + '-' + safeName;
    var objectUrl = '/storage/v1/object/' + path.split('/').map(encodeURIComponent).join('/');
    var hint = $('gfUploadHint');
    if (hint) hint.textContent = '正在上传「' + file.name + '」…';
    api(objectUrl, {
      method: 'POST', headers: Object.assign({ 'Content-Type': file.type || 'application/octet-stream' }, cloudHeaders()), body: file
    }).then(function () {
      return api('/rest/v1/rpc/register_group_file', {
        method: 'POST', headers: cloudHeaders(),
        body: JSON.stringify({ p_conversation_id: convId, p_file_name: file.name, p_file_size: file.size,
          p_mime_type: file.type || 'application/octet-stream', p_storage_path: path })
      });
    }).then(function (res) {
      return refreshCloudData().then(function () { renderGroupFilesModal(); return res; });
    }).then(function (res) {
      var p = groupFilePlanInfo(res && res.plan_code);
      showToast('上传成功', '文件将保留 ' + p.keep + '（' + p.name + '），到期自动清理');
    }).catch(function (err) {
      api(objectUrl, { method: 'DELETE', headers: cloudHeaders() }).catch(function () {});
      showAlert('上传失败', (err && err.message) || '请稍后重试', { tone: 'danger' });
    }).then(function () { if (hint) hint.textContent = ''; });
  }
  function deleteGroupFile(f) {
    askConfirm('删除群文件', '确定删除「' + f.fileName + '」？删除后立即释放存储空间。', { tone: 'danger' }).then(function (ok) {
      if (!ok) return;
      var objectUrl = '/storage/v1/object/' + String(f.storagePath || '').split('/').map(encodeURIComponent).join('/');
      api('/rest/v1/group_files?id=eq.' + encodeURIComponent(f.id), { method: 'DELETE', headers: cloudHeaders() })
        .then(function () { return api(objectUrl, { method: 'DELETE', headers: cloudHeaders() }).catch(function () {}); })
        .then(function () { return refreshCloudData(); })
        .then(function () { renderGroupFilesModal(); showToast('已删除'); })
        .catch(function (err) { showAlert('删除失败', err.message, { tone: 'danger' }); });
    });
  }
  function groupFileOperableConversations() {
    return state.conversations.filter(function (c) {
      return c.type === 'group' && !c.isAssistant && canUpgradeGroupFiles(c);
    });
  }
  function openGroupFilePlanModal(convId, planCode) {
    var groups = groupFileOperableConversations();
    if (!groups.length) {
      showAlert('无权限', '仅群主 / 群管理员可升级群文件存储方案；统一大群由主管理员免费调整。', { tone: 'warn' });
      return;
    }
    var target = convId || state.groupFilesConvId || (groups[0] && groups[0].id);
    if (!groups.some(function (c) { return c.id === target; })) target = groups[0].id;
    state.groupFilePlanConvId = target;
    var conv = groups.find(function (c) { return c.id === target; });
    state.groupFilePlanCode = groupFilePlanInfo(planCode || (convIsLobby(conv) ? 'month' : 'week')).code;
    renderGroupFilePlanModal();
    $('gfPlanModal').classList.remove('hidden');
  }
  function closeGroupFilePlanModal() { $('gfPlanModal').classList.add('hidden'); }
  function renderGroupFilePlanModal() {
    var groups = groupFileOperableConversations();
    if (!state.groupFilePlanConvId && groups.length) state.groupFilePlanConvId = groups[0].id;
    var conv = groups.find(function (c) { return c.id === state.groupFilePlanConvId; });
    var lobby = convIsLobby(conv);
    var plan = groupFilePlanInfo(state.groupFilePlanCode);
    var cards = lobby ? GROUP_FILE_PLANS : GROUP_FILE_PLANS.slice(1);
    if (!cards.some(function (p) { return p.code === plan.code; })) {
      plan = cards[0]; state.groupFilePlanCode = plan.code;
    }
    var plansRoot = $('gfPayPlans');
    if (plansRoot) {
      plansRoot.innerHTML = cards.map(function (p) {
        return '<button type="button" class="gf-pay-plan' + (p.code === plan.code ? ' active' : '') +
          '" data-gf-plan="' + p.code + '"><b>' + escapeHtml(p.keep) + '</b><span>' +
          (lobby ? '免费调整' : (p.price + ' 金币/月')) + '</span></button>';
      }).join('');
      Array.prototype.forEach.call(plansRoot.querySelectorAll('[data-gf-plan]'), function (b) {
        b.addEventListener('click', function () {
          state.groupFilePlanCode = b.getAttribute('data-gf-plan');
          renderGroupFilePlanModal();
        });
      });
    }
    var coins = Number(state.wallet && state.wallet.coins || 0);
    var current = conv ? groupFileCurrentPlan(conv.id) : GROUP_FILE_PLANS[0];
    var sel = $('gfPlanSelect');
    if (sel) {
      sel.innerHTML = groups.map(function (c) {
        return '<option value="' + escapeHtml(c.id) + '"' + (c.id === state.groupFilePlanConvId ? ' selected' : '') + '>' + escapeHtml(convDisplayName(c)) + '</option>';
      }).join('');
      sel.disabled = !!state.groupFilesConvId || groups.length <= 1;
    }
    $('gfPlanModalTitle').textContent = lobby ? '免费调整大群文件存储' : '订购群文件存储';
    $('gfPlanHeadNote').textContent = lobby
      ? '统一大群默认最高等级 · 主管理员可随时免费调整，不扣金币'
      : '按月订阅 · 全群成员共享 · 仅群主 / 群管理员可开通，到期自动回到 3 小时免费档';
    $('gfPlanCurrent').textContent = conv ? ('当前：' + current.name + '（' + current.keep + '）' + (lobby ? ' · 长期有效' : '')) : '请选择一个聊群';
    $('gfPlanPrice').innerHTML = lobby ? '免费' : (drawSvg(ICONS.coin, 17) + ' ' + plan.price);
    $('gfPlanBalance').textContent = coins + ' 金币';
    $('gfPlanAfter').textContent = Math.max(0, coins - plan.price) + ' 金币';
    $('gfPlanPayRow').classList.toggle('hidden', lobby);
    $('gfPlanAfterRow').classList.toggle('hidden', lobby);
    $('gfPlanName').textContent = plan.name + ' · 文件保留 ' + plan.keep;
    var btn = $('btnGfConfirmPay');
    btn.textContent = lobby ? ('免费设为 ' + plan.name) : ('确认支付 ' + plan.price + ' 金币');
    btn.disabled = !conv || (!lobby && coins < plan.price);
    $('gfPlanWarn').textContent = lobby
      ? (conv ? '大群存储调整不消耗金币；仅主管理员可操作，实时对所有成员生效。' : '请先选择一个聊群')
      : (!conv ? '请先选择一个聊群' : (coins < plan.price ? ('金币不足，还差 ' + (plan.price - coins) + ' 金币，可在「CCW 投币自动入账」获取') : '仅群主 / 群管理员可为普通聊群升级存储方案。'));
  }
  function confirmGroupFilePlanPay() {
    var convId = state.groupFilePlanConvId;
    var plan = groupFilePlanInfo(state.groupFilePlanCode);
    var conv = state.conversations.find(function (c) { return c.id === convId; });
    if (!convId || !conv) return;
    var lobby = convIsLobby(conv);
    var before = (state.groupFilePlans && state.groupFilePlans[convId]) || null;
    var beforeKey = before ? (before.plan_code + '|' + (before.paid_until || '')) : '';
    var btn = $('btnGfConfirmPay');
    btn.disabled = true; btn.textContent = lobby ? '调整中…' : '支付处理中…';
    var rpc = lobby ? 'admin_set_lobby_file_plan' : 'purchase_group_file_plan';
    var body = lobby ? { p_plan_code: plan.code } : { p_conversation_id: convId, p_plan_code: plan.code };
    var afterSuccess = function (title, message) {
      closeGroupFilePlanModal();
      return refreshCloudData().then(function () {
        if (state.groupFilesConvId === convId) renderGroupFilesModal();
        if (!$('pageShop').classList.contains('hidden')) renderShop();
        showToast(title, message);
      });
    };
    api('/rest/v1/rpc/' + rpc, {
      method: 'POST', headers: cloudHeaders(), body: JSON.stringify(body)
    }).then(function (res) {
      return afterSuccess(lobby ? '大群存储已调整' : '订购成功', lobby
        ? ('已免费设为 ' + plan.name + '，文件保留 ' + plan.keep + '，对所有成员生效')
        : ('已为「' + convDisplayName(conv) + '」开通 ' + plan.name + '，有效期 30 天，支付 ' + (res && res.cost || plan.price) + ' 金币'));
    }).catch(function (err) {
      // RPC 在数据库内是原子的；若仅网络/刷新异常，先复核云端，避免「已扣币却提示失败」误导重复支付
      refreshCloudData().then(function () {
        var after = (state.groupFilePlans && state.groupFilePlans[convId]) || null;
        var afterKey = after ? (after.plan_code + '|' + (after.paid_until || '')) : '';
        var committed = !!after && after.plan_code === plan.code && (lobby ? afterKey !== beforeKey : afterKey !== beforeKey);
        if (committed) {
          afterSuccess('支付已成功', '订单已在云端生效并扣费，无需重复支付。');
          return;
        }
        showAlert(lobby ? '调整失败' : '支付失败', (err && err.message) || '请稍后重试', { tone: 'danger' });
        renderGroupFilePlanModal();
      }).catch(function () {
        showAlert(lobby ? '调整失败' : '支付失败', (err && err.message) || '请稍后重试，若金币已扣除请刷新页面核实', { tone: 'danger' });
        renderGroupFilePlanModal();
      });
    });
  }
  /* ---------------- 群精华与群等级头衔（v2.1.19） ---------------- */
  function toggleGroupEssence(conv, ids, add) {
    if (!conv || conv.type !== 'group' || !ids || !ids.length || !canManageEssence(conv)) return;
    var targetIds = ids.filter(function (id) { return add ? !isGroupEssence(conv.id, id) : isGroupEssence(conv.id, id); });
    if (!targetIds.length) { showToast('无需变更', add ? '所选消息已是群精华' : '所选消息均不是群精华'); return; }
    var quota = groupEssenceQuota(conv.id);
    var count = (state.groupEssences[conv.id] || []).length;
    if (add && count + targetIds.length > quota) {
      showAlert('群精华已达上限', '当前群等级「' + groupLevelOf(conv.id).badge + '」最多 ' + quota + ' 条精华（已用 ' + count + ' 条）。升级群存储等级可提升配额。', { tone: 'warn' });
      return;
    }
    var chain = Promise.resolve();
    targetIds.forEach(function (mid) {
      chain = chain.then(function () {
        return api('/rest/v1/rpc/toggle_group_essence', {
          method: 'POST', headers: cloudHeaders(),
          body: JSON.stringify({ p_conversation_id: conv.id, p_message_id: mid, p_add: !!add })
        });
      });
    });
    chain.then(function () {
      return refreshCloudData().then(function () {
        showToast(add ? '已设为群精华' : '已取消群精华',
          add ? ('已添加 ' + targetIds.length + ' 条，当前 ' + ((state.groupEssences[conv.id] || []).length) + ' / ' + quota + ' 条')
              : ('已移除 ' + targetIds.length + ' 条'));
        if (!$('groupEssenceModal').classList.contains('hidden')) renderGroupEssenceModal();
        if (state.multiSelect) updateMultiBar();
      });
    }).catch(function (err) {
      showAlert('操作失败', (err && err.message) || '请稍后重试', { tone: 'danger' });
      refreshCloudData();
    });
  }
  function openGroupEssenceModal(convId) {
    var conv = state.conversations.find(function (c) { return c.id === (convId || (currentConv() && currentConv().id)); });
    if (!conv || conv.type !== 'group') return;
    state.groupEssenceConvId = conv.id;
    renderGroupEssenceModal();
    $('groupEssenceModal').classList.remove('hidden');
  }
  function essencePreview(conv, msgId) {
    var m = (state.messages[conv.id] || []).find(function (x) { return x.id === msgId; });
    if (!m) return null;
    var text = messageDisplayText(m) || (m.meta && (m.meta.fileName || (m.meta.poll && '[投票] ' + m.meta.poll.title))) || '[消息]';
    return { msg: m, sender: memberById(m.sender), text: String(text).replace(/\s+/g, ' ').slice(0, 140) };
  }
  function renderGroupEssenceModal() {
    var conv = state.conversations.find(function (c) { return c.id === state.groupEssenceConvId; });
    if (!conv) return;
    var list = state.groupEssences[conv.id] || [];
    var quota = groupEssenceQuota(conv.id);
    $('geTitle').textContent = '群精华 · ' + convDisplayName(conv);
    $('geSub').innerHTML = '<span class="group-level-badge ' + groupLevelOf(conv.id).cls + '">' + escapeHtml(groupLevelOf(conv.id).badge) + '</span>' +
      '已收藏 <b>' + list.length + ' / ' + quota + '</b> 条 · 升级群存储等级可提高精华上限' +
      (canUpgradeGroupFiles(conv) ? ' <button type="button" class="link-btn" id="btnGeUpgrade">升级存储</button>' : '');
    var upBtn = $('btnGeUpgrade');
    if (upBtn) upBtn.addEventListener('click', function () {
      closeModalById('groupEssenceModal');
      openGroupFilePlanModal(conv.id, groupFileCurrentPlan(conv.id).code === 'temp' ? 'week' : groupFileCurrentPlan(conv.id).code);
    });
    var rows = list.map(function (e) {
      var info = essencePreview(conv, e.messageId);
      if (!info) return '';
      var when = info.msg.createdAt ? formatCloudTime(info.msg.createdAt) : (info.msg.time || '');
      return '<div class="ge-row"><div class="ge-row-main"><div class="ge-row-head"><strong>' +
        escapeHtml(displayNameInConv(conv, info.sender)) + '</strong><span>' + escapeHtml(when) + '</span></div>' +
        '<div class="ge-row-text">' + escapeHtml(info.text) + '</div></div>' +
        '<div class="ge-row-actions"><button type="button" class="hm-mini-btn" data-ge-jump="' + escapeHtml(e.messageId) + '">定位</button>' +
        (canManageEssence(conv) ? '<button type="button" class="hm-mini-btn danger" data-ge-remove="' + escapeHtml(e.messageId) + '">移除</button>' : '') +
        '</div></div>';
    }).filter(Boolean).join('');
    $('geList').innerHTML = rows || '<div class="gf-empty">还没有群精华。群主 / 群管理员右键消息或勾选多条消息即可设为群精华。</div>';
    Array.prototype.forEach.call($('geList').querySelectorAll('[data-ge-jump]'), function (b) {
      b.addEventListener('click', function () {
        var mid = b.getAttribute('data-ge-jump');
        closeModalById('groupEssenceModal');
        var row = $('messageList').querySelector('[data-row-msg="' + mid + '"]');
        if (row) { row.scrollIntoView({ block: 'center', behavior: 'smooth' }); row.classList.add('essence-flash'); setTimeout(function () { row.classList.remove('essence-flash'); }, 1600); }
        else showToast('消息已超出本地加载范围', '该精华可能位于更早的聊天记录中');
      });
    });
    Array.prototype.forEach.call($('geList').querySelectorAll('[data-ge-remove]'), function (b) {
      b.addEventListener('click', function () { toggleGroupEssence(conv, [b.getAttribute('data-ge-remove')], false); });
    });
  }
  function setGroupLevelBadge(conv, show, checkbox) {
    if (!conv) return;
    api('/rest/v1/rpc/admin_set_group_level_badge', {
      method: 'POST', headers: cloudHeaders(),
      body: JSON.stringify({ p_conversation_id: conv.id, p_show: !!show })
    }).then(function () {
      conv.showLevelBadge = !!show;
      renderConversations(); renderChat();
      if (state.detailMode === 'manage') renderGroupSettings();
      showToast(show ? '已佩戴群等级头衔' : '已隐藏群等级头衔', convDisplayName(conv));
    }).catch(function (err) {
      if (checkbox) checkbox.checked = !show;
      showAlert('设置失败', (err && err.message) || '请稍后重试', { tone: 'danger' });
    });
  }
  $('btnReopenAnnouncement').addEventListener('click', function () {
    var conv = currentConv(); if (!conv || !conv.announcement) return;
    delete state.annPref.closed[conv.id];
    delete state.annPref.collapsed[conv.id];
    saveAnnouncementPref();
    renderAnnouncementBar(conv);
  });
  $('btnGroupFiles').addEventListener('click', function () {
    var conv = currentConv();
    if (!conv || conv.type !== 'group') return;
    openGroupFilesModal(conv.id);
  });
  $('btnGfCloseFiles').addEventListener('click', closeGroupFilesModal);
  $('btnGfUpgrade').addEventListener('click', function () {
    var convId = state.groupFilesConvId;
    if (!convId) return;
    var cur = groupFileCurrentPlan(convId);
    openGroupFilePlanModal(convId, convIsLobby({ id: convId }) ? cur.code : (cur.code === 'temp' ? 'week' : cur.code));
  });
  $('btnGfUpload').addEventListener('click', function () { $('gfFileInput').click(); });
  $('gfFileInput').addEventListener('change', function () {
    var file = this.files && this.files[0]; this.value = '';
    if (file) uploadGroupFile(file);
  });
  $('btnGfCancelPay').addEventListener('click', closeGroupFilePlanModal);
  $('btnGfConfirmPay').addEventListener('click', confirmGroupFilePlanPay);
  $('gfPlanSelect').addEventListener('change', function () {
    state.groupFilePlanConvId = this.value;
    renderGroupFilePlanModal();
  });
  // 登录后定时触发服务端到期清理（免费档 3 小时后物理删除文件对象与记录）
  setInterval(function () { if (isCloud && session && session.access_token) triggerGroupFileCleanup(); }, 300000);

  function renderShop() {
    updateCoinDisplays();
    $('shopTabs').classList.add('hidden');
    $('coinLedger').classList.add('hidden');
    $('shopGrid').classList.remove('hidden');
    triggerGroupFileCleanup();
    var groups = state.conversations.filter(function (c) { return c.type === 'group' && !c.isAssistant; });
    var operable = groupFileOperableConversations();
    var planCards = GROUP_FILE_PLANS.slice(1).map(function (p) {
      return '<div class="gf-plan-card' + (p.code === 'week' ? ' featured' : '') + '">' +
        '<span class="gf-plan-tag">' + escapeHtml(p.tag) + '</span>' +
        '<h4>' + escapeHtml(p.name) + '</h4><div class="gf-plan-keep">文件保留 <b>' + escapeHtml(p.keep) + '</b></div>' +
        '<div class="gf-plan-price">' + drawSvg(ICONS.coin, 16) + '<b>' + p.price + '</b><small>金币 / 30 天</small></div>' +
        '<p>' + escapeHtml(p.desc) + '</p><ul>' + p.perks.map(function (k) {
          return '<li>' + escapeHtml(k) + '</li>';
        }).join('') + '</ul>' +
        (operable.length ? '<button type="button" class="' + (p.code === 'week' ? 'primary-btn' : 'ghost-btn') + '" data-gf-buy="' + p.code + '">选择套餐</button>'
          : '<button type="button" class="ghost-btn" disabled>仅群主 / 群管理可开通</button>') + '</div>';
    }).join('');
    var mineRows = groups.map(function (c) {
      var plan = groupFileCurrentPlan(c.id);
      var sub = groupFilePlanOf(c.id);
      var lobby = convIsLobby(c);
      var may = canUpgradeGroupFiles(c);
      var desc = lobby ? '统一大群默认最高等级 · 管理员免费设置'
        : (sub ? '有效期至 ' + formatCloudDate(sub.paid_until) : '免费 3 小时档');
      return '<div class="gf-mine-row"><div><strong>' + escapeHtml(convDisplayName(c)) + '</strong>' +
        '<small>' + escapeHtml(plan.name) + ' · ' + escapeHtml(desc) + '</small></div>' +
        (may ? '<button type="button" class="hm-mini-btn" data-gf-renew="' + escapeHtml(c.id) + '">' +
          (lobby ? '免费调整档位' : (sub ? '续费 / 升级' : '开通存储')) + '</button>'
          : '<span class="hint">仅群主 / 群管理可升级</span>') + '</div>';
    }).join('');
    $('shopGrid').innerHTML =
      '<div class="gf-shop-intro"><span class="tag-badge admin">群文件存储</span><h4>让重要文件在群里多留一会儿</h4>' +
      '<p>统一大群默认最高等级（30 天），主管理员可随时免费调整。其他聊群默认「临时存储」保留 3 小时后自动清理；仅群主 / 群管理员可按月付费升级，全群成员共享，到期自动回到 3 小时免费档。</p></div>' +
      '<div class="gf-plan-grid">' + planCards + '</div>' +
      '<div class="gf-mine-block"><div class="settings-block-head"><span>我的聊群存储</span></div>' +
      (mineRows || '<p class="hint">暂无聊群，加入聊群后可开通存储套餐</p>') + '</div>';
    Array.prototype.forEach.call($('shopGrid').querySelectorAll('[data-gf-buy]'), function (b) {
      b.addEventListener('click', function () {
        state.groupFilesConvId = '';
        openGroupFilePlanModal('', b.getAttribute('data-gf-buy'));
      });
    });
    Array.prototype.forEach.call($('shopGrid').querySelectorAll('[data-gf-renew]'), function (b) {
      b.addEventListener('click', function () {
        state.groupFilesConvId = '';
        var cid = b.getAttribute('data-gf-renew');
        var cur = groupFileCurrentPlan(cid);
        openGroupFilePlanModal(cid, convIsLobby({ id: cid }) ? cur.code : (cur.code === 'temp' ? 'week' : cur.code));
      });
    });
    return;
    var tab = state.shopTab;
    Array.prototype.forEach.call(document.querySelectorAll('[data-stab]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-stab') === tab);
    });
    $('coinLedger').classList.toggle('hidden', tab !== 'ledger');
    $('shopGrid').classList.toggle('hidden', tab === 'ledger');
    if (tab === 'ledger') {
      $('coinLedger').innerHTML = (state.wallet.ledger || []).length
        ? state.wallet.ledger.map(function (l) {
            return '<div class="ledger-row"><span>' + escapeHtml(l.reason || '金币变动') + ' <span class="muted">' + escapeHtml(l.time || '') + '</span></span>' +
              '<span class="ledger-delta ' + (l.delta >= 0 ? 'plus' : 'minus') + '">' + (l.delta >= 0 ? '+' : '') + l.delta + '</span></div>';
          }).join('')
        : '<div class="admin-empty">暂无金币流水</div>';
      return;
    }
    if (tab === 'vip') {
      $('shopGrid').innerHTML = '<div class="vip-coming"><div class="vip-coming-art">' +
        '<svg viewBox="0 0 120 120" fill="none" aria-hidden="true">' +
        '<circle cx="60" cy="60" r="52" fill="var(--brand-soft)"/>' +
        '<path d="m28 78-4-34 18 12 18-24 18 24 18-12-4 34z" fill="var(--brand)" opacity=".9"/>' +
        '<rect x="26" y="78" width="68" height="10" rx="4" fill="var(--brand-dark)" opacity=".85"/>' +
        '<circle cx="64" cy="58" r="3.2" fill="#ffd166"/><circle cx="44" cy="62" r="2.4" fill="#ffd166"/><circle cx="82" cy="62" r="2.4" fill="#ffd166"/>' +
        '<path d="m96 22 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="var(--brand)"/>' +
        '</svg></div><span class="tag-badge admin">即将上线</span>' +
        '<h4>VIP 会员</h4><p>暂时还未开放，等待下个版本更新。<br>专属身份标识、特权与礼遇会在这里登场。</p></div>';
      return;
    }
    if (tab === 'bag') {
      var keys = Object.keys(state.shopBag).filter(function (k) { return state.shopBag[k] > 0; });
      $('shopGrid').innerHTML = keys.length
        ? keys.map(function (k) {
            var item = itemById(k);
            var equipped = item.cat === 'background' && state.activeChatBg === k;
            var bagAction = item.cat === 'gift'
              ? '<button type="button" class="ghost-btn" data-send-bag="' + escapeHtml(k) + '">去赠送</button>'
              : (item.cat === 'background'
                ? '<button type="button" class="' + (equipped ? 'ghost-btn' : 'primary-btn') + '" data-equip="' + escapeHtml(k) + '">' + (equipped ? '取消装备' : '装备背景') + '</button>'
                : '<span class="muted">可在聊天中使用</span>');
            return '<div class="shop-item"><div class="shop-art"' + artStyle(item) + '>' + drawShopArt(item, 52) + '</div>' +
              '<div class="shop-name">' + escapeHtml(item.name) + ' <span class="muted">× ' + state.shopBag[k] + '</span></div>' +
              '<div class="shop-desc">' + escapeHtml(item.desc) + '</div>' +
              '<div class="shop-foot"><span class="shop-price">' + (equipped ? '使用中' : '已拥有') + '</span>' + bagAction +
              '</div></div>';
          }).join('')
        : '<div class="admin-empty" style="grid-column:1/-1">背包还是空的，去「礼物」「红包封面」「聊天背景」挑一件吧。</div>';
      bindBagButtons();
      return;
    }
    var items = tab === 'background' ? CHAT_BACKGROUNDS : (tab === 'celebrate' ? CELEBRATIONS : SHOP_ITEMS.filter(function (x) { return x.cat === tab; }));
    $('shopGrid').innerHTML = items.map(function (item) {
      var owned = state.shopBag[item.id] || 0;
      var price = item.price !== undefined ? item.price : item.cost;
      var equipped = item.cat === 'background' && state.activeChatBg === item.id;
      var btn = item.cat === 'background' && owned
        ? '<button type="button" class="' + (equipped ? 'ghost-btn' : 'primary-btn') + '" data-equip="' + escapeHtml(item.id) + '">' + (equipped ? '使用中 · 取消' : '装备') + '</button>'
        : '<button type="button" class="' + (price === 0 ? 'ghost-btn' : 'primary-btn') + '" data-buy="' + escapeHtml(item.id) + '">' + (price === 0 ? '领取' : '购买') + '</button>';
      return '<div class="shop-item"><div class="shop-art"' + artStyle(item) + '>' + drawShopArt(item, 54) + '</div>' +
        '<div class="shop-name">' + escapeHtml(item.name) + (owned && item.cat !== 'background' ? ' <span class="muted">· 已有 ' + owned + '</span>' : '') + '</div>' +
        '<div class="shop-desc">' + escapeHtml(item.desc) + '</div>' +
        '<div class="shop-foot"><span class="shop-price">' + drawSvg(ICONS.coin, 13) + (price === 0 ? '免费' : price) + '</span>' + btn + '</div></div>';
    }).join('');
    Array.prototype.forEach.call($('shopGrid').querySelectorAll('[data-buy]'), function (btn) {
      btn.addEventListener('click', function () { buyShopItem(btn.getAttribute('data-buy')); });
    });
    Array.prototype.forEach.call($('shopGrid').querySelectorAll('[data-equip]'), function (btn) {
      btn.addEventListener('click', function () { equipChatBackground(btn.getAttribute('data-equip')); });
    });
  }
  function bindBagButtons() {
    Array.prototype.forEach.call($('shopGrid').querySelectorAll('[data-send-bag]'), function (btn) {
      btn.addEventListener('click', function () {
        state.giftChoice = btn.getAttribute('data-send-bag');
        openGiftModal();
      });
    });
    Array.prototype.forEach.call($('shopGrid').querySelectorAll('[data-equip]'), function (btn) {
      btn.addEventListener('click', function () { equipChatBackground(btn.getAttribute('data-equip')); });
    });
  }
  function equipChatBackground(id) {
    if (!(state.shopBag[id] > 0)) { $('syncStatus').textContent = '请先在商场购买此聊天背景'; return; }
    state.activeChatBg = state.activeChatBg === id ? '' : id;
    applyChatBackground();
    if (state.currentUser) state.currentUser.chatBackground = state.activeChatBg;
    if (isCloud && state.currentUser) cloudUpsert('profiles', { id: state.currentUser.id, chat_background: state.activeChatBg }).catch(function () {});
     renderShop();
    var item = itemById(id);
    showToast(state.activeChatBg ? '聊天背景已切换' : '已恢复默认背景', state.activeChatBg ? item.name : '聊天区恢复清爽底纹', item);
  }
  function buyShopItem(id) {
    var item = itemById(id);
    var price = item.price !== undefined ? item.price : item.cost;
    if (price > 0 && state.wallet.coins < price) { $('syncStatus').textContent = '金币不足，可由管理员后台发放'; return; }
    if (price > 0) {
      if (!adjustCoins(state.currentUser.id, -price, '购买：' + item.name)) return;
    }
    state.shopBag[id] = (state.shopBag[id] || 0) + 1;
        if (isCloud) cloudUpsert('shop_bag', { user_id: state.currentUser.id, item_id: id, qty: state.shopBag[id] }).catch(function () {});
    if (item.cat === 'background') equipChatBackground(id);
    else renderShop();
  }
  function renderGiftModal() {
    $('giftBalance').textContent = String(state.wallet.coins || 0);
    var gifts = SHOP_ITEMS.filter(function (x) { return x.cat === 'gift'; });
    $('giftChooseGrid').innerHTML = gifts.map(function (item) {
      var sel = state.giftChoice === item.id ? ' selected' : '';
      var owned = state.shopBag[item.id] || 0;
      return '<button type="button" class="gift-choice' + sel + '" data-gift="' + escapeHtml(item.id) + '"><span class="shop-art"' + artStyle(item) + '>' + drawShopArt(item, 42) + '</span>' +
        '<span>' + escapeHtml(item.name) + '</span><small>' + (owned ? '背包 ' + owned + ' · ' : '') + item.price + ' 金币</small></button>';
    }).join('');
    Array.prototype.forEach.call($('giftChooseGrid').querySelectorAll('[data-gift]'), function (btn) {
      btn.addEventListener('click', function () { state.giftChoice = btn.getAttribute('data-gift'); renderGiftModal(); });
    });
  }
  function openGiftModal() {
    if (!currentConv()) return;
    $('composerMoreMenu').classList.add('hidden'); $('emojiPicker').classList.add('hidden');
    $('giftCount').value = '1'; $('giftHint').textContent = '礼物将作为卡片发送到当前会话，对方可收下或回赠。';
    renderGiftModal(); $('giftModal').classList.remove('hidden');
  }
  $('btnGift').addEventListener('click', openGiftModal);
  $('btnCancelGift').addEventListener('click', function () { $('giftModal').classList.add('hidden'); });
  $('btnConfirmGift').addEventListener('click', function () {
    var conv = currentConv(); if (!conv) return;
    var item = itemById(state.giftChoice);
    var count = Math.max(1, Math.min(99, parseInt($('giftCount').value, 10) || 1));
    var owned = state.shopBag[item.id] || 0;
    var useBag = Math.min(owned, count);
    var needBuy = count - useBag;
    var cost = needBuy * item.price;
    if (state.wallet.coins < cost) { $('giftHint').textContent = '金币不足，需要 ' + cost + ' 金币，可由管理员后台发放。'; return; }
    if (useBag) {
      state.shopBag[item.id] = owned - useBag;
      if (isCloud) cloudUpsert('shop_bag', { user_id: state.currentUser.id, item_id: item.id, qty: state.shopBag[item.id] }).catch(function () {});
    }
    if (cost) adjustCoins(state.currentUser.id, -cost, '赠送礼物：' + item.name + ' × ' + count);
    appendMessage({ id: uid(), sender: state.currentUser.id, text: '[礼物] ' + item.name, kind: 'gift', time: nowLabel(),
      meta: { gift: { itemId: item.id, count: count, accepted: false, wish: '送给「' + convDisplayName(conv) + '」' } } });
    $('giftModal').classList.add('hidden');  renderShop();
  });

  var rpMode = 'equal';
  function rpInt(value) {
    var s = String(value == null ? '' : value).trim();
    if (!/^[1-9]\d*$/.test(s)) return NaN;
    var n = Number(s);
    return (typeof Number.isSafeInteger === 'function' && !Number.isSafeInteger(n)) ? NaN : n;
  }
  function setRpMode(mode) {
    rpMode = mode === 'lucky' ? 'lucky' : 'equal';
    Array.prototype.forEach.call(document.querySelectorAll('#redPacketModal [data-rpmode]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-rpmode') === rpMode);
    });
    $('rpEqualFields').classList.toggle('hidden', rpMode !== 'equal');
    $('rpLuckyFields').classList.toggle('hidden', rpMode !== 'lucky');
    $('rpModeDesc').textContent = rpMode === 'equal'
      ? '每个红包金额相同：填写红包个数与每个红包金币数，系统自动合计总额。'
      : '金额随机分配：填写红包个数与总金币数，总金币必须大于红包个数，确保每份至少 1 币。';
    syncRpPreview();
  }
  function syncRpPreview() {
    var count = rpInt($('rpCount').value);
    var per = rpMode === 'equal' ? rpInt($('rpPer').value) : NaN;
    var total = rpMode === 'equal'
      ? (isNaN(count) || isNaN(per) ? 0 : count * per)
      : rpInt($('rpAmount').value);
    var label = total > 0 ? (total + ' 币') : '0 币';
    if (rpMode === 'equal' && total > 0) label += '（' + count + ' × ' + per + '）';
    $('rpTotalPreview').querySelector('strong').textContent = label;
    return { count: count, per: per, total: total };
  }
  function renderRpRecords() {
    var list = [];
    state.conversations.forEach(function (c) {
      (state.messages[c.id] || []).forEach(function (m) {
        if (m.kind === 'redpacket' && m.meta && m.meta.packet) list.push({ conv: c, m: m, p: m.meta.packet });
      });
    });
    list.sort(function (a, b) { return String(b.m.createdAt || '').localeCompare(String(a.m.createdAt || '')); });
    $('rpRecordsBox').innerHTML = '<div class="rp-records-title">最近红包</div>' + (list.length
      ? list.slice(0, 8).map(function (x) {
          var got = Object.keys(x.p.claims || {}).length;
          return '<div class="rp-record-line"><span>' + escapeHtml(convDisplayName(x.conv)) + ' · ' + (x.p.mode === 'equal' ? '均分' : '拼手气') + ' ' + x.p.count + ' 份</span><strong>' + x.p.total + ' 币 · ' + got + '/' + x.p.count + '</strong></div>';
        }).join('')
      : '<div class="rp-record-line muted">还没有发过红包</div>');
  }
  function openRedPacketModal() {
    var conv = currentConv(); if (!conv) return;
    $('composerMoreMenu').classList.add('hidden');
    $('rpBalance').textContent = String(state.wallet.coins || 0);
    $('rpCount').value = conv.type === 'group' ? Math.min(100, Math.max(2, conv.memberIds.length)) : 1;
    $('rpPer').value = ''; $('rpAmount').value = '';
    $('rpWish').value = '恭喜发财，大吉大利';
    $('rpRecordsBox').classList.add('hidden');
    $('rpHint').textContent = '金币为 TeamFlow 虚拟金币，不可提现；每人限领一次，自己也可领取。';
    setRpMode('equal');
    $('redPacketModal').classList.remove('hidden');
  }
  Array.prototype.forEach.call(document.querySelectorAll('#redPacketModal [data-rpmode]'), function (b) {
    b.addEventListener('click', function () { setRpMode(b.getAttribute('data-rpmode')); $('rpHint').textContent = '金币为 TeamFlow 虚拟金币，不可提现；每人限领一次，自己也可领取。'; });
  });
  ['rpCount', 'rpPer', 'rpAmount'].forEach(function (id) {
    $(id).addEventListener('input', function () { syncRpPreview(); });
  });
  $('btnRpRecords').addEventListener('click', function () {
    renderRpRecords();
    $('rpRecordsBox').classList.toggle('hidden');
  });
  $('btnRedPacket').addEventListener('click', openRedPacketModal);
  $('btnCancelRedPacket').addEventListener('click', function () { $('redPacketModal').classList.add('hidden'); });
  $('btnConfirmRedPacket').addEventListener('click', function () {
    var conv = currentConv(); if (!conv) return;
    var v = syncRpPreview();
    var wish = $('rpWish').value.trim() || '恭喜发财，大吉大利';
    if (isNaN(v.count) || v.count < 1) { $('rpHint').textContent = '红包个数必须填写正整数。'; return; }
    if (v.count > 100) { $('rpHint').textContent = '单个红包最多 100 份。'; return; }
    if (conv.type === 'group' && v.count > conv.memberIds.length) { $('rpHint').textContent = '份数不能超过当前群成员数（' + conv.memberIds.length + ' 人）。'; return; }
    if (rpMode === 'equal') {
      if (isNaN(v.per) || v.per < 1) { $('rpHint').textContent = '每个红包金币数必须填写正整数（例如 200），不能填小数或 0。'; return; }
    } else {
      if (isNaN(v.total) || v.total < 1) { $('rpHint').textContent = '总金币数必须填写正整数。'; return; }
      if (v.total <= v.count) {
        $('rpHint').textContent = '总金币必须大于红包个数（' + v.count + ' 份至少需要 ' + (v.count + 1) + ' 金币），才能凑齐每份整数金币。';
        return;
      }
    }
    if (state.wallet.coins < v.total) { $('rpHint').textContent = '金币不足，当前余额 ' + state.wallet.coins + '，本红包需要 ' + v.total + '。'; return; }
    var shares = makePacketShares(v.total, v.count, rpMode);
    adjustCoins(state.currentUser.id, -v.total, '发红包：' + wish);
    appendMessage({ id: uid(), sender: state.currentUser.id, text: '[红包] ' + wish, kind: 'redpacket', time: nowLabel(),
      meta: { packet: { total: v.total, count: v.count, mode: rpMode, per: rpMode === 'equal' ? v.per : 0, wish: wish, shares: shares, claims: {}, detailOpen: false } } });
    $('redPacketModal').classList.add('hidden');
    showToast('红包已发出', v.count + ' 份 · 共 ' + v.total + ' 金币，自己也可以领取');
  });

  function renderCelebrateModal() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-cmode]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-cmode') === state.celebrateMode);
    });
    var solo = state.celebrateMode === 'solo';
    $('celebrateTargetRow').classList.toggle('hidden', solo);
    $('celebrateChooseGrid').innerHTML = CELEBRATIONS.map(function (item) {
      var sel = state.celebrateChoice === item.id ? ' selected' : '';
      return '<button type="button" class="celebrate-choice' + sel + '" data-cele="' + escapeHtml(item.id) + '"><span class="shop-art"' + artStyle(item) + '>' + drawShopArt(item, 42) + '</span>' +
        '<span>' + escapeHtml(item.name) + '</span><small>' + (solo ? item.cost + ' 金币' : '推荐 ' + item.target + ' 人合力') + '</small></button>';
    }).join('');
    var chosen = celebrationById(state.celebrateChoice);
    var conv = currentConv();
    var targetVal = parseInt($('celebrateTarget').value, 10) || chosen.target;
    $('celebrateHint').textContent = solo
      ? '单人庆祝：消耗 ' + chosen.cost + ' 金币，立即在群里播放「' + chosen.name + '」特效并留下庆祝消息。当前余额 ' + state.wallet.coins + '。'
      : '多人共同庆祝：免费发起，会在群里发送一条「' + chosen.name + '」庆祝消息；达到 ' + targetVal + ' 人点击参与后，全群自动触发庆祝特效。' +
        (conv ? '（本群当前 ' + conv.memberIds.length + ' 人）' : '');
    $('btnConfirmCelebrate').textContent = solo ? ('消耗 ' + chosen.cost + ' 金币并庆祝') : '发起合力邀请';
    Array.prototype.forEach.call($('celebrateChooseGrid').querySelectorAll('[data-cele]'), function (btn) {
      btn.addEventListener('click', function () {
        state.celebrateChoice = btn.getAttribute('data-cele');
        $('celebrateTarget').value = String(celebrationById(state.celebrateChoice).target);
        renderCelebrateModal();
      });
    });
  }
  function openCelebrateModal() {
    var conv = currentConv(); if (!conv || conv.type !== 'group') return;
    $('composerMoreMenu').classList.add('hidden');
    $('celebrateWish').value = '';
    $('celebrateTarget').value = String(Math.min(celebrationById(state.celebrateChoice).target, Math.max(2, conv.memberIds.length)));
    $('celebrateTarget').max = String(Math.max(2, conv.memberIds.length));
    renderCelebrateModal(); $('celebrateModal').classList.remove('hidden');
  }
  $('celebrateTarget').addEventListener('input', renderCelebrateModal);
  $('btnGroupCelebrate').addEventListener('click', openCelebrateModal);
  $('btnMoreCelebrate').addEventListener('click', function () {
    var conv = currentConv();
    if (!conv || conv.type !== 'group') { $('syncStatus').textContent = '群内庆祝仅在群聊中可用'; return; }
    openCelebrateModal();
  });
  $('btnCancelCelebrate').addEventListener('click', function () { $('celebrateModal').classList.add('hidden'); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-cmode]'), function (btn) {
    btn.addEventListener('click', function () { state.celebrateMode = btn.getAttribute('data-cmode'); renderCelebrateModal(); });
  });
  $('btnConfirmCelebrate').addEventListener('click', function () {
    var conv = currentConv(); if (!conv) return;
    var item = celebrationById(state.celebrateChoice);
    var wish = $('celebrateWish').value.trim();
    var solo = state.celebrateMode === 'solo';
    var target = Math.max(2, Math.min(99, parseInt($('celebrateTarget').value, 10) || item.target));
    if (solo && state.wallet.coins < item.cost) { $('celebrateHint').textContent = '金币不足，需要 ' + item.cost + ' 金币。'; return; }
    if (solo) adjustCoins(state.currentUser.id, -item.cost, '群内庆祝：' + item.name);
    var meta = { celebrate: { type: item.id, mode: solo ? 'solo' : 'group', wish: wish, initiator: state.currentUser.id,
      participants: [state.currentUser.id], target: solo ? 1 : target, status: solo ? 'active' : 'pending' } };
    var msg = { id: uid(), sender: state.currentUser.id, text: (solo ? '[单人庆祝] ' : '[多人共同庆祝] ') + item.name,
      kind: 'celebrate', time: nowLabel(), meta: meta };
    appendMessage(msg);
    if (solo) {
      openCelebrateOverlay(item, item.name + '庆祝', wish || '为群内伙伴点亮这一刻', { msgId: msg.id, once: true, grand: false });
    } else {
      $('syncStatus').textContent = '庆祝消息已发送，等待群友参与';
    }
    $('celebrateModal').classList.add('hidden');
  });

  $('btnComposerMore').addEventListener('click', function (e) {
    e.stopPropagation(); // 防止冒泡到全局关闭菜单监听，导致「更多」面板刚打开就被关掉
    $('emojiPicker').classList.add('hidden'); $('mentionPopover').classList.add('hidden'); $('reactionPicker').classList.add('hidden');
    $('composerMoreMenu').classList.toggle('hidden');
    $('btnComposerMore').classList.toggle('active', !$('composerMoreMenu').classList.contains('hidden'));
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-stab]'), function (btn) {
    btn.addEventListener('click', function () { state.shopTab = btn.getAttribute('data-stab'); renderShop(); });
  });

  /* ---------------- 管理后台 ---------------- */
  var REPORT_RESOLUTIONS = {
    'r-delete': '删除违规消息', 'r-warn': '警告被举报人', 'r-ban': '封禁账号', resolve: '忽略举报'
  };
  function reportContextFor(r) {
    var list = state.messages[r.convId] || [];
    var idx = list.findIndex(function (x) { return x.id === r.msgId; });
    var pack = function (m) {
      var sd = memberById(m.sender);
      return { senderId: m.sender, name: sd.name, time: m.time || '', kind: m.kind || 'text',
        text: String(m.text || (m.meta && (m.meta.fileName || (m.meta.poll && '[投票]'))) || '[消息]') };
    };
    if (idx >= 0) {
      var before = list.slice(Math.max(0, idx - 6), idx).map(pack);
      var after = list.slice(idx + 1, idx + 4).map(pack);
      return { before: before, target: pack(list[idx]), after: after, live: true,
        hiddenBefore: Math.max(0, idx - 6), hiddenAfter: Math.max(0, list.length - idx - 1 - after.length) };
    }
    return { before: readJsonText(r.contextBefore, []),
      target: { senderId: r.targetId, name: r.targetName, time: r.msgTime || '', kind: 'text', text: r.snippet || '[消息]' },
      after: readJsonText(r.contextAfter, []), live: false, hiddenBefore: 0, hiddenAfter: 0 };
  }
  function reportRoleLabel(id) {
    var m = memberById(id);
    if (m.role === 'admin') return '主管理员';
    if (state.subAdminGrants.some(function (g) { return g.user_id === id; })) return '副管理员';
    return m.group && m.group !== '未分组' ? m.group : '一般成员';
  }
  function renderReportMsg(item, isTarget) {
    var m = memberById(item.senderId);
    var body = String(item.text || '').slice(0, 800);
    return '<div class="report-msg' + (isTarget ? ' is-target' : '') + '">' +
      '<div class="report-msg-avatar">' + avatarHtml(m) + '</div>' +
      '<div class="report-msg-body"><div class="report-msg-meta">' +
      '<strong>' + escapeHtml(item.name || m.name) + '</strong>' +
      (m.code ? '<span class="member-code">' + escapeHtml(m.code) + '</span>' : '') +
      '<span class="muted">' + escapeHtml(item.time || '') + '</span>' +
      (isTarget ? '<span class="report-target-tag">被举报消息</span>' : '') + '</div>' +
      '<div class="report-msg-bubble">' + escapeHtml(body) + '</div></div></div>';
  }
  function renderAppealConsole(body) {
    var appeals = state.feedbacks.filter(function (f) { return f.type === 'appeal'; });
    var openCount = appeals.filter(function (f) { return f.status === 'open' || f.status === 'processing'; }).length;
    if (!state.appealId || !appeals.some(function (a) { return a.id === state.appealId; })) {
      state.appealId = appeals.length ? appeals[0].id : '';
    }
    var selected = appeals.find(function (a) { return a.id === state.appealId; }) || null;
    var listHtml = appeals.length ? appeals.map(function (a) {
      var u = memberById(a.userId);
      var active = selected && selected.id === a.id;
      return '<button type="button" class="report-case' + (active ? ' active' : '') + '" data-appeal-sel="' + escapeHtml(a.id) + '">' +
        '<div class="report-case-top"><span class="tag-badge ' + (a.status === 'open' ? 'urgent' : (a.status === 'resolved' ? 'success' : '')) + '">' +
        escapeHtml(FEEDBACK_STATUS[a.status] || '待处理') + '</span><span class="muted">' + escapeHtml(a.time) + '</span></div>' +
        '<div class="report-case-title">' + escapeHtml(u.name) + ' <span class="muted">· ' + escapeHtml(u.code || '—') + '</span></div>' +
        '<div class="report-case-snippet">' + escapeHtml(a.subject) + '</div></button>';
    }).join('') : '<div class="report-case-none">暂无处罚申诉</div>';
    var detailHtml = '';
    var railHtml = '';
    if (selected) {
      var u = memberById(selected.userId);
      var ban = state.bans.find(function (b) { return b.userId === selected.userId; });
      var opts = Object.keys(FEEDBACK_STATUS).map(function (k) {
        return '<option value="' + k + '"' + (selected.status === k ? ' selected' : '') + '>' + FEEDBACK_STATUS[k] + '</option>';
      }).join('');
      detailHtml = '<div class="report-detail-head"><div><div class="report-detail-title">' +
        feedbackStatusBadge(selected.status) + '<strong>处罚申诉 · ' + escapeHtml(u.name) + '</strong></div>' +
        '<p>提交于 ' + escapeHtml(selected.time) + ' · 成员 ' + escapeHtml(u.code || '—') + '</p></div>' +
        '<span class="report-reason-tag large">' + (ban ? '封禁中' : '已受处罚') + '</span></div>' +
        '<div class="report-info-grid"><div class="report-info-cell"><span>申诉人</span><div class="report-person">' +
        avatarHtml(u) + '<div><strong>' + escapeHtml(u.name) + '</strong><small>' + escapeHtml(u.code || '—') +
        (visibleEmail(u) ? ' · ' + escapeHtml(visibleEmail(u)) : '') + '</small></div></div></div>' +
        '<div class="report-info-cell"><span>处罚记录</span><strong>' + (ban ? escapeHtml(ban.reason || '账号封禁') : '历史处罚或限制') + '</strong></div>' +
        '<div class="report-info-cell"><span>提交环境</span><strong>' + escapeHtml(selected.clientInfo || '—') + '</strong></div>' +
        '<div class="report-info-cell"><span>当前状态</span><strong>' + escapeHtml(FEEDBACK_STATUS[selected.status] || '待处理') + '</strong></div></div>' +
        '<div class="report-context-title"><span>申诉主题与说明</span><small>由受处罚成员提交</small></div>' +
        '<div class="report-note-box"><span>' + escapeHtml(selected.subject) + '</span><p>' + escapeHtml(selected.content) + '</p></div>' +
        feedbackImagesHtml(selected.attachments) +
        (selected.reply ? '<div class="result-note">此前回复：' + escapeHtml(selected.reply) + '</div>' : '');
      railHtml = '<div class="report-rail-block"><h5>申诉处理</h5>' +
        '<p class="report-rail-lead">核实处罚依据后选择处理状态并回复，状态与结果会同步给申诉人。</p>' +
        '<label class="field-label" style="margin-top:10px">处理状态</label>' +
        '<select class="text-input" data-fb-status="' + escapeHtml(selected.id) + '">' + opts + '</select>' +
        '<button type="button" class="hm-mini-btn" style="margin-top:8px" data-adm="appeal-status" data-id="' + escapeHtml(selected.id) + '">保存状态</button>' +
        '<label class="field-label" style="margin-top:12px">受理回复</label>' +
        '<textarea class="text-input report-note-input" data-fb-reply="' + escapeHtml(selected.id) + '" rows="3" placeholder="说明核实结果与后续处理…">' + escapeHtml(selected.reply || '') + '</textarea>' +
        '<div class="report-action-list"><button type="button" class="report-action-btn ghost" data-adm="appeal-reply" data-id="' + escapeHtml(selected.id) + '">发送回复</button></div></div>';
    } else {
      detailHtml = '<div class="report-detail-empty"><div class="report-empty-art">✓</div><strong>暂无处罚申诉</strong><p>受处罚成员通过「进行申诉」提交的内容会出现在这里，与意见反馈分开受理。</p></div>';
      railHtml = '<div class="report-rail-block"><h5>申诉处理</h5><p class="report-rail-lead">选择左侧申诉案件查看详细说明与处罚记录。</p></div>';
    }
    body.innerHTML = '<div class="report-console"><div class="report-console-head"><div><h4>举报申诉</h4>' +
      '<p>专门受理已被处罚成员的申诉；与意见反馈分开，附处罚记录与提交环境便于复核。</p></div>' +
      '<div class="report-filter-tabs">' +
      '<button type="button" class="report-filter-tab" data-rsection="reports">举报审批</button>' +
      '<button type="button" class="report-filter-tab active" data-rsection="appeals">举报申诉 <span>' + openCount + '</span></button>' +
      '</div></div><div class="report-workspace">' +
      '<aside class="report-case-list"><div class="report-list-head">申诉列表 · ' + appeals.length + '</div>' + listHtml + '</aside>' +
      '<section class="report-case-detail">' + detailHtml + '</section>' +
      '<aside class="report-action-rail">' + railHtml + '</aside></div></div>';
    Array.prototype.forEach.call(body.querySelectorAll('[data-rsection]'), function (btn) {
      btn.addEventListener('click', function () { state.reportSection = btn.getAttribute('data-rsection'); renderAdmin(); });
    });
    Array.prototype.forEach.call(body.querySelectorAll('[data-appeal-sel]'), function (btn) {
      btn.addEventListener('click', function () { state.appealId = btn.getAttribute('data-appeal-sel'); renderAdmin(); });
    });
    bindAdminTable(body);
  }
  function renderReportConsole(body) {
    if (!can('report.handle') && !isAdmin()) { body.innerHTML = '<div class="admin-empty">没有举报受理权限</div>'; return; }
    if (state.reportSection === 'appeals') { renderAppealConsole(body); return; }
    var pending = state.reports.filter(function (r) { return r.status !== 'resolved'; });
    var handled = state.reports.filter(function (r) { return r.status === 'resolved'; });
    var list = state.adminReportFilter === 'resolved' ? handled : pending;
    if (list.length && !list.some(function (r) { return r.id === state.adminReportId; })) {
      state.adminReportId = list[0].id;
    }
    if (!list.length) state.adminReportId = null;
    var selected = list.find(function (r) { return r.id === state.adminReportId; }) || null;

    var caseListHtml = list.length ? list.map(function (r) {
      var target = memberById(r.targetId);
      var active = selected && selected.id === r.id;
      return '<button type="button" class="report-case' + (active ? ' active' : '') + '" data-rsel="' + escapeHtml(r.id) + '">' +
        '<div class="report-case-top"><span class="report-reason-tag">' + escapeHtml(r.reason || '其他') + '</span>' +
        '<span class="muted">' + escapeHtml(r.time || '') + '</span></div>' +
        '<div class="report-case-title">' + escapeHtml(r.targetName || target.name) + ' <span class="muted">· ' + escapeHtml(r.convName || '会话') + '</span></div>' +
        '<div class="report-case-snippet">' + escapeHtml((r.snippet || '').slice(0, 60)) + '</div>' +
        '</button>';
    }).join('') : '<div class="report-case-none">' + (state.adminReportFilter === 'resolved' ? '暂无已处理举报' : '当前没有待受理举报') + '</div>';

    var detailHtml = '';
    if (selected) {
      var ctx = reportContextFor(selected);
      var reporter = memberById(selected.reporterId);
      var target = memberById(selected.targetId);
      var threadHtml = ctx.before.map(function (x) { return renderReportMsg(x, false); }).join('') +
        renderReportMsg(ctx.target, true) +
        ctx.after.map(function (x) { return renderReportMsg(x, false); }).join('');
      var ellipsisBefore = ctx.hiddenBefore > 0
        ? '<div class="report-thread-more">此前还有 ' + ctx.hiddenBefore + ' 条消息未展示</div>' : '';
      var ellipsisAfter = ctx.hiddenAfter > 0
        ? '<div class="report-thread-more">此后还有 ' + ctx.hiddenAfter + ' 条消息未展示</div>' : '';
      var shortId = String(selected.id || '').slice(0, 8).toUpperCase();
      var closed = selected.status === 'resolved';
      detailHtml = '<div class="report-detail-head">' +
        '<div><div class="report-detail-title"><span class="tag-badge' + (closed ? '' : ' urgent') + '">' + (closed ? '已处理' : '待受理') + '</span>' +
        '<strong>举报单 #' + escapeHtml(shortId) + '</strong></div>' +
        '<p>提交于 ' + escapeHtml(selected.time || '—') + ' · 所在会话「' + escapeHtml(selected.convName || '未知会话') + '」</p></div>' +
        '<span class="report-reason-tag large">' + escapeHtml(selected.reason || '其他') + '</span></div>' +
        '<div class="report-info-grid">' +
        '<div class="report-info-cell"><span>举报人</span><div class="report-person">' + avatarHtml(reporter) +
        '<div><strong>' + escapeHtml(selected.reporterName || reporter.name) + '</strong>' +
        '<small>' + (reporter.code ? escapeHtml(reporter.code) + ' · ' : '') + escapeHtml(reportRoleLabel(selected.reporterId)) + '</small></div></div></div>' +
        '<div class="report-info-cell"><span>被举报人</span><div class="report-person">' + avatarHtml(target) +
        '<div><strong>' + escapeHtml(selected.targetName || target.name) + '</strong>' +
        '<small>' + (target.code ? escapeHtml(target.code) + ' · ' : '') + escapeHtml(reportRoleLabel(selected.targetId)) + '</small></div></div></div>' +
        '<div class="report-info-cell"><span>消息时间</span><strong>' + escapeHtml(selected.msgTime || ctx.target.time || '—') + '</strong></div>' +
        '<div class="report-info-cell"><span>举报理由</span><strong>' + escapeHtml(selected.reason || '其他') + '</strong></div>' +
        '</div>' +
        '<div class="report-context-title"><span>消息上下文</span><small>' +
        (ctx.live ? '按会话原始顺序展示 · 蓝色高亮为被举报消息' : '按举报提交时保存的上下文展示 · 蓝色高亮为被举报消息') + '</small></div>' +
        '<div class="report-thread">' + ellipsisBefore + threadHtml + ellipsisAfter + '</div>' +
        (selected.detail ? '<div class="report-note-box"><span>举报补充说明</span><p>' + escapeHtml(selected.detail) + '</p></div>' : '') +
        (closed ? '<div class="report-result-box"><span>处置结果：' + escapeHtml(selected.resolution || '已处理') + '</span>' +
          (selected.reviewNote ? '<p>' + escapeHtml(selected.reviewNote) + '</p>' : '') +
          '<small>' + escapeHtml(selected.reviewedAt || '') + '</small></div>' : '');
    } else {
      detailHtml = '<div class="report-detail-empty"><div class="report-empty-art">✓</div>' +
        '<strong>' + (state.adminReportFilter === 'resolved' ? '暂无已处理案件' : '待受理举报已清零') + '</strong>' +
        '<p>' + (state.adminReportFilter === 'resolved' ? '处理过的举报会连同处置结果与说明留存在这里。' : '成员提交的举报会附带消息上下文出现在此处，便于核对后处置。') + '</p></div>';
    }

    var railHtml = selected && selected.status !== 'resolved'
      ? '<div class="report-rail-block"><h5>处置决定</h5>' +
        '<p class="report-rail-lead">依据消息本身与上下文判断，所有处置都会写入审计日志，并将结果通知举报人。</p>' +
        '<label class="field-label" style="margin-top:10px">处理说明（选填）</label>' +
        '<textarea class="text-input report-note-input" id="reportReviewNote" rows="3" placeholder="例如：核实为重复广告，已删除消息并警告"></textarea>' +
        '<div class="report-action-list">' +
        '<button type="button" class="report-action-btn danger" data-adm="r-delete" data-id="' + escapeHtml(selected.id) + '">删除违规消息</button>' +
        '<button type="button" class="report-action-btn warn" data-adm="r-warn" data-id="' + escapeHtml(selected.id) + '">警告被举报人</button>' +
        '<button type="button" class="report-action-btn danger-outline" data-adm="r-ban" data-id="' + escapeHtml(selected.id) + '">封禁被举报账号</button>' +
        '<button type="button" class="report-action-btn ghost" data-adm="resolve" data-id="' + escapeHtml(selected.id) + '">忽略举报（不成立）</button>' +
        '</div></div>' +
        '<div class="report-rail-block report-guide"><h5>判定参考</h5><ul>' +
        '<li>仅以被举报消息及其前后对话为依据，不推测对话之外的内容。</li>' +
        '<li>广告刷屏、辱骂骚扰、人身攻击等可按程度选择删除、警告或封禁。</li>' +
        '<li>误报或无法认定违规时选择「忽略举报」，并写明理由便于复查。</li>' +
        '</ul></div>'
      : '<div class="report-rail-block"><h5>处置记录</h5>' +
        (selected ? '<p class="report-rail-lead">本案已完结，结果已写入审计日志并通知举报人。</p>' +
          '<div class="report-rail-result"><span class="tag-badge">已完结</span><strong>' + escapeHtml(selected.resolution || '已处理') + '</strong>' +
          (selected.reviewNote ? '<p>' + escapeHtml(selected.reviewNote) + '</p>' : '') +
          '<small class="muted">' + escapeHtml(selected.reviewedAt || '') + '</small></div>'
          : '<p class="report-rail-lead">选择一个案件查看完整上下文与处置操作。</p>') + '</div>';

    var appealsOpen = state.feedbacks.filter(function (f) { return f.type === 'appeal' && (f.status === 'open' || f.status === 'processing'); }).length;
    body.innerHTML = '<div class="report-console">' +
      '<div class="report-console-head"><div><h4>举报审批</h4>' +
      '<p>核对被举报消息与前后对话后再处置；举报人身份对被举报人不可见。</p></div>' +
      '<div class="report-filter-tabs">' +
      '<button type="button" class="report-filter-tab active" data-rsection="reports">举报审批 <span>' + pending.length + '</span></button>' +
      '<button type="button" class="report-filter-tab" data-rsection="appeals">举报申诉 <span>' + appealsOpen + '</span></button>' +
      '</div></div>' +
      '<div class="report-filter-tabs" style="margin-bottom:10px">' +
      '<button type="button" class="report-filter-tab' + (state.adminReportFilter !== 'resolved' ? ' active' : '') + '" data-rfilter="open">待受理 <span>' + pending.length + '</span></button>' +
      '<button type="button" class="report-filter-tab' + (state.adminReportFilter === 'resolved' ? ' active' : '') + '" data-rfilter="resolved">已处理 <span>' + handled.length + '</span></button>' +
      '</div>' +
      '<div class="report-workspace">' +
      '<aside class="report-case-list"><div class="report-list-head">案件列表 · ' + list.length + '</div>' + caseListHtml + '</aside>' +
      '<section class="report-case-detail">' + detailHtml + '</section>' +
      '<aside class="report-action-rail">' + railHtml + '</aside>' +
      '</div></div>';

    Array.prototype.forEach.call(body.querySelectorAll('[data-rsection]'), function (btn) {
      btn.addEventListener('click', function () { state.reportSection = btn.getAttribute('data-rsection'); renderAdmin(); });
    });
    Array.prototype.forEach.call(body.querySelectorAll('[data-rfilter]'), function (btn) {
      btn.addEventListener('click', function () {
        state.adminReportFilter = btn.getAttribute('data-rfilter');
        state.adminReportId = null;
        renderAdmin();
      });
    });
    Array.prototype.forEach.call(body.querySelectorAll('[data-rsel]'), function (btn) {
      btn.addEventListener('click', function () {
        state.adminReportId = btn.getAttribute('data-rsel');
        renderAdmin();
      });
    });
    bindAdminTable(body);
  }
  // 兼容历史举报：target_id 存消息 ID 时按 target_user_id 或昵称兜底定位被举报成员
  function resolveReportTargetId(rep) {
    if (!rep) return '';
    if (rep.targetId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rep.targetId) && memberById(rep.targetId)) return rep.targetId;
    if (rep.targetName) {
      var m = state.members.find(function (x) { return x.name === rep.targetName; });
      if (m) return m.id;
    }
    return '';
  }
  function finishReportCase(rep, act, note) {
    rep.status = 'resolved';
    rep.resolution = REPORT_RESOLUTIONS[act] || '已处理';
    rep.reviewNote = note || '';
    rep.reviewedAt = nowLabel();
    if (isCloud) cloudUpsert('reports', {
      id: rep.id, status: 'resolved', resolution: rep.resolution, review_note: rep.reviewNote,
      reviewed_by: state.currentUser && state.currentUser.id, reviewed_at: new Date().toISOString()
    }).catch(function () {});
    pushNotice({ type: 'report', title: '举报处理结果',
      body: '你提交的「' + (rep.reason || '消息') + '」举报已处理：' + rep.resolution + (rep.reviewNote ? '（' + rep.reviewNote + '）' : '') },
      rep.reporterId);
    state.adminReportId = null;
  }
  function termSelectHtml(id, selected) {
    var opts = [[0, '长期有效'], [30, '30 天'], [90, '90 天'], [180, '180 天'], [365, '365 天（推荐）'], [730, '730 天']];
    var isPreset = opts.some(function (o) { return o[0] === selected; });
    return '<select id="' + id + '" class="text-input">' + opts.map(function (o) {
      return '<option value="' + o[0] + '"' + (selected === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('') + '<option value="custom"' + (isPreset ? '' : ' selected') + '>自定义天数</option></select>';
  }
  function readTermDays(selectId, customId) {
    var v = $(selectId).value;
    if (v !== 'custom') return Number(v) || 0;
    var d = parseInt($(customId).value, 10);
    if (!d || d < 1 || d > 3650) return -1;
    return d;
  }
  function toggleTermCustom(selectEl, customEl) {
    if (selectEl && customEl) customEl.classList.toggle('hidden', selectEl.value !== 'custom');
  }
  function termBadgeHtml(endIso, termDays) {
    if (!endIso) return '<span class="tag-badge admin">长期有效</span>';
    var left = daysLeft(endIso);
    if (left == null) return '<span class="tag-badge">至 ' + formatDateShort(endIso) + '</span>';
    if (left <= 0) return '<span class="tag-badge banned">已到期</span>';
    return '<span class="tag-badge' + (left <= 30 ? ' urgent' : ' admin') + '">至 ' + formatDateShort(endIso) + ' · 剩 ' + left + ' 天</span>';
  }
  function msgAttachmentsHtml(meta) {
    var list = meta && meta.attachments;
    if (!Array.isArray(list) || !list.length) return '';
    return '<div class="fb-images chat-images">' + list.map(function (a) {
      var url = cloudImageUrl(typeof a === 'string' ? a : (a.url || ''));
      if (!url) return '';
      return '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener" title="' + escapeHtml(a.name || '图片') + '"><img src="' + escapeHtml(url) + '" alt="图片" loading="lazy" onerror="this.parentNode.remove()" /></a>';
    }).join('') + '</div>';
  }
  function messageHasImages(m) {
    return !!(m && m.meta && Array.isArray(m.meta.attachments) && m.meta.attachments.length);
  }
  function messageDisplayText(m) {
    return (m && m.text) || (messageHasImages(m) ? '[图片]' : '');
  }
  function chatImageExt(file) {
    var map = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'image/bmp': 'bmp', 'image/svg+xml': 'svg', 'image/avif': 'avif' };
    if (file && map[file.type]) return map[file.type];
    var m = file && (file.name || '').match(/\.([a-zA-Z0-9]{1,6})$/);
    return (m && m[1].toLowerCase()) || 'png';
  }
  function uploadChatImage(file) {
    if (!isCloud || !session || !state.currentUser || !file) return Promise.resolve('');
    var ext = chatImageExt(file);
    var path = state.currentUser.id + '/chat/' + uid() + '.' + ext;
    return api('/storage/v1/object/chat/' + path, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': file.type || 'image/png', 'x-upsert': 'false' }, cloudHeaders()),
      body: file
    }).then(function () { return 'storage:' + path; });
  }
  function sendChatImages(files) {
    var list = Array.prototype.slice.call(files || []).filter(function (f) { return /^image\//.test(f.type || ''); });
    if (!list.length) return;
    if (!state.currentUser || !state.activeConv) { showAlert('提示', '请先进入一个会话再发送图片', { tone: 'warn' }); return; }
    if (!isCloud) { showAlert('提示', '图片发送需要登录云端后使用', { tone: 'warn' }); return; }
    list = list.slice(0, 6);
    var bad = list.find(function (f) { return f.size > 10 * 1024 * 1024; });
    if (bad) { showAlert('图片过大', '单张图片不能超过 10 MB：' + (bad.name || '剪贴板图片'), { tone: 'warn' }); return; }
    $('syncStatus').textContent = '图片上传中…（' + list.length + ' 张）';
    var chain = Promise.resolve();
    list.forEach(function (file) {
      chain = chain.then(function () {
        return uploadChatImage(file).then(function (url) {
          if (!url) throw new Error('未返回图片地址');
          var name = file.name || ('粘贴图片.' + chatImageExt(file));
          appendMessage({
            id: uid(), sender: state.currentUser.id, text: '', kind: 'text',
            meta: { attachments: [{ url: url, name: name }] },
            time: nowLabel()
          });
          $('syncStatus').textContent = '';
        });
      });
    });
    chain.catch(function (err) {
      $('syncStatus').textContent = '';
      showAlert('图片发送失败', String(err && err.message || err), { tone: 'danger' });
    });
  }
  function sendAssistantDeskMessage(cid, text, attachments) {
    if (!isCloud || !state.currentUser || !cid) return;
    var atts = (attachments || []).filter(function (a) { return a.url; }).map(function (a) {
      return { url: a.url, name: a.name || '图片' };
    });
    var content = text || (atts.length ? '[图片] ' + atts.map(function (a) { return a.name; }).join('、') : '');
    if (!content) return;
    var meta = { assistant: true, desk: true };
    if (atts.length) meta.attachments = atts;
    var msg = { id: uid(), sender: state.currentUser.id, text: content, kind: 'text',
      meta: meta, time: nowLabel(), createdAt: new Date().toISOString() };
    api('/rest/v1/messages', {
      method: 'POST', headers: Object.assign({ Prefer: 'return=representation' }, cloudHeaders()),
      body: JSON.stringify({ conversation_id: cid, sender_id: state.currentUser.id, content: content, kind: 'text', meta: meta })
    }).then(function (rows) {
      var r = rows && rows[0];
      if (r) { msg.id = r.id; msg.createdAt = r.created_at; msg.time = formatCloudTime(r.created_at); }
      if (!state.assistantMessages[cid]) state.assistantMessages[cid] = [];
      state.assistantMessages[cid].push(msg);
      markConvRead(cid, msg.createdAt || new Date().toISOString());
      adminLog('小助手客服回复', content.slice(0, 60));
      renderAdmin(); updateBadges();
      showToast('已以「' + ASSISTANT_NAME + '」身份发送', '仅对方可见，不进入你的个人聊天');
    }).catch(function (err) { showAlert('发送失败', err.message, { tone: 'danger' }); });
  }
  function uploadAssistantAttachment(file) {
    if (!isCloud || !session || !state.currentUser || !file) return Promise.resolve(null);
    var ext = (file.name.split('.').pop() || 'png').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6) || 'png';
    var path = state.currentUser.id + '/assistant/' + uid() + '.' + ext;
    return api('/storage/v1/object/chat/' + path, {
      method: 'POST', headers: Object.assign({ 'Content-Type': file.type || 'image/png', 'x-upsert': 'false' }, cloudHeaders()), body: file
    }).then(function () {
      return { url: 'storage:' + path, name: file.name, preview: URL.createObjectURL(file) };
    });
  }
  function bindDeskResizer() {
    var shell = document.querySelector('.desk-shell'), handle = $('deskResizerY');
    if (!shell || !handle) return;
    var KEY = 'tf_desk_height_v44', MIN = 420, DEFAULT = 640;
    var saved = Number(readJson(KEY, DEFAULT));
    function maxH() { return Math.max(MIN, window.innerHeight - 180); }
    function apply(h, save) {
      var cur = Math.min(maxH(), Math.max(MIN, isFinite(h) && h > 0 ? h : DEFAULT));
      shell.style.setProperty('--desk-height', Math.round(cur) + 'px');
      if (save) writeJson(KEY, Math.round(cur));
    }
    apply(saved, false);
    var dragging = false, startY = 0, startH = 0;
    handle.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; startY = e.clientY; startH = shell.getBoundingClientRect().height;
      handle.classList.add('dragging');
      try { handle.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    handle.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      apply(startH + (e.clientY - startY), false);
    });
    function endDrag(e) {
      if (!dragging) return;
      dragging = false; handle.classList.remove('dragging');
      try { handle.releasePointerCapture(e.pointerId); } catch (err) {}
      writeJson(KEY, Math.round(shell.getBoundingClientRect().height));
    }
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
    handle.addEventListener('dblclick', function () { apply(DEFAULT, true); });
  }
  function captureDeskDraft() {
    var inp = $('deskReplyInput');
    if (inp) {
      if (state.deskConvId) state.deskDrafts[state.deskConvId] = inp.value;
      state.deskInputFocused = document.activeElement === inp;
      state.deskInputSelStart = inp.selectionStart;
      state.deskInputSelEnd = inp.selectionEnd;
    } else state.deskInputFocused = false;
    var key = $('assistantSearchKey');
    if (key) state.deskSearchDraft = key.value;
    var ml = document.querySelector('#adminBody .desk-messages');
    if (ml) {
      state.deskScrollTop = ml.scrollTop;
      state.deskScrollAtBottom = (ml.scrollHeight - ml.scrollTop - ml.clientHeight) < 60;
    }
  }
  function renderAssistantDesk(body) {
    captureDeskDraft();
    var deskConvs = state.assistantConvs.slice().sort(function (a, b) {
      var la = (state.assistantMessages[a.id] || []).slice(-1)[0];
      var lb = (state.assistantMessages[b.id] || []).slice(-1)[0];
      return String(lb && lb.createdAt || '').localeCompare(String(la && la.createdAt || ''));
    });
    if (!deskConvs.some(function (c) { return c.id === state.deskConvId; })) {
      state.deskConvId = deskConvs.length ? deskConvs[0].id : '';
    }
    var memberOfDeskConv = function (c) {
      var uid0 = c.memberIds.find(function (x) { return !isAssistantIdentityMember(c, { id: x }); }) || c.memberIds[0];
      return state.members.find(function (x) { return x.id === uid0; }) || { id: uid0 || '', name: '成员', email: '', code: '' };
    };
    var activeDesk = deskConvs.find(function (c) { return c.id === state.deskConvId; });
    if (activeDesk) markConvRead(activeDesk.id);
    var convRowsHtml = deskConvs.map(function (c) {
      var m = memberOfDeskConv(c);
      var msgs = state.assistantMessages[c.id] || [];
      var last = msgs.slice(-1)[0];
      var unread = unreadMessagesInConv(c, msgs, state.convReadAt[c.id]);
      return '<button type="button" class="desk-conv-item' + (c.id === state.deskConvId ? ' active' : '') + '" data-desk="' + escapeHtml(c.id) + '">' +
        '<span class="desk-conv-name">' + avatarHtml(m, true) + '<span class="desk-conv-text"><strong>' + escapeHtml(m.name) + '</strong>' +
        (m.code ? '<small>' + escapeHtml(m.code) + '</small>' : '') + '</span>' +
        (unread ? '<em class="unread-dot">' + unread + '</em>' : '') + '</span>' +
        '<span class="desk-conv-preview">' + escapeHtml(last
          ? (last.kind === 'card' || (last.meta && last.meta.card)
            ? '[卡片] ' + ((last.meta && last.meta.card && last.meta.card.title) || last.text || '')
            : (last.text || '[' + last.kind + ']')).slice(0, 42)
          : '暂无消息') + '</span></button>';
    }).join('');
    var deskMsgs = activeDesk ? (state.assistantMessages[activeDesk.id] || []) : [];
    var activeMember = activeDesk ? memberOfDeskConv(activeDesk) : null;
    var deskGroupFlags = chatGroupFlags(deskMsgs);
    var deskMsgHtml = deskMsgs.map(function (m, idx) {
      var fromBot = isAssistantMessageFromBot(activeDesk, m);
      var who = fromBot ? ASSISTANT_NAME : (memberById(m.sender) || { name: '成员' }).name;
      var badge = (fromBot && state.assistantOfficial) ? '<span class="medal-badge official">官方</span>' : '';
      var dg = deskGroupFlags[idx] || {};
      var showMeta = !(dg.grouped && !dg.start);
      var av = !showMeta ? '<span class="desk-avatar-spacer" aria-hidden="true"></span>'
        : (fromBot ? assistantAvatar(false) : avatarWithStatus(displayMemberForConv(activeDesk, memberById(m.sender) || { id: m.sender, name: '成员' }), false));
      var grpCls = dg.grouped ? ' is-grouped' + (dg.start ? ' group-start' : '') + (dg.mid ? ' group-mid' : '') + (dg.end ? ' group-end' : '') : '';
      return '<div class="desk-msg-row' + (fromBot ? ' bot' : '') + grpCls + '">' + av +
        '<div class="desk-msg">' + (showMeta ? '<div class="desk-msg-meta">' + badge +
          '<strong>' + escapeHtml(who) + '</strong><span>' + escapeHtml(m.time || '') + '</span></div>'
          : '<div class="desk-msg-meta placeholder" aria-hidden="true">&nbsp;</div>') +
        renderMessageBody(m, activeDesk, false, '') + '</div></div>';
    }).join('');
    var quickHtml = deskQuickBarHtml();
    var attachPreview = state.deskAttachments.map(function (a, i) {
      return '<div class="fb-attach-thumb"><img src="' + escapeHtml(a.preview || cloudImageUrl(a.url)) + '" alt="附件" /><button type="button" data-desk-rm="' + i + '">×</button></div>';
    }).join('');
    var deskDraft = state.deskDrafts[state.deskConvId] || '';
    var sub = state.deskSubTab || 'convs';
    var convShell = '<div class="desk-shell"><div class="desk-list"><div class="settings-block-head"><span>客服会话（' + deskConvs.length + '）</span></div>' +
      '<div class="inline-input"><input type="text" id="assistantSearchKey" class="text-input" maxlength="80" value="' + escapeHtml(state.deskSearchDraft) + '" placeholder="输入成员 ID 或邮箱" />' +
      '<button type="button" class="primary-btn" id="btnAssistantFind">建立会话</button></div>' +
      '<p class="hint" id="assistantSearchHint">不添加好友、不建立私信关系。</p>' +
      '<div class="desk-conv-list">' + (convRowsHtml || '<p class="hint">暂无客服会话，可输入成员 ID 建立</p>') + '</div></div>' +
      '<div class="desk-pane">' + (activeMember
        ? '<div class="desk-pane-head">' + avatarHtml(activeMember, true) +
          '<div><strong>' + escapeHtml(activeMember.name) + '</strong><small>' + escapeHtml((activeMember.code || '') + (visibleEmail(activeMember, 'assistant') ? ' · ' + visibleEmail(activeMember, 'assistant') : '')) + '</small></div>' +
          '<span class="tag-badge admin">以 ' + escapeHtml(ASSISTANT_NAME) + ' 身份回复</span></div>' +
          '<div class="desk-messages">' + (deskMsgHtml || '<p class="hint">还没有消息，发送第一条客服消息或使用快捷回复</p>') + '</div>' +
          '<div class="quick-reply-bar"><span class="quick-reply-label">客服快捷回复</span>' + quickHtml + '</div>' +
          '<div class="desk-composer"><div class="desk-composer-tool">' +
          '<button type="button" class="tool-btn" id="btnDeskEmoji" title="表情"><svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="10" cy="10" r="7.2"/><path d="M7.2 8.4h.1M12.7 8.4h.1M7 12a3.6 3.6 0 0 0 6 0"/></svg></button>' +
          '<button type="button" class="tool-btn" id="btnDeskAttach" title="发送图片附件"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.2 11.8 12.6 7.4a1.8 1.8 0 0 0-2.5-2.5L5.7 9.3a3.6 3.6 0 0 0 5.1 5.1l5.2-5.2a5.4 5.4 0 0 0-7.6-7.6L4.5 8.5"/></svg></button>' +
          '<input type="file" id="deskFileInput" accept="image/*" class="hidden" />' +
          '<span class="hint">表情与图片附件由客服发送，对方可在助手会话中查看</span></div>' +
          '<div class="emoji-picker hidden" id="deskEmojiPicker"></div>' +
          (attachPreview ? '<div class="fb-attach-preview" style="margin:0 12px 8px">' + attachPreview + '</div>' : '') +
          '<textarea id="deskReplyInput" class="text-input desk-reply-input" rows="3" maxlength="2000" placeholder="以 ' + escapeHtml(ASSISTANT_NAME) + ' 身份输入回复…">' + escapeHtml(deskDraft) + '</textarea>' +
          '<div class="desk-composer-foot"><span class="hint">Enter 发送 · Shift + Enter 换行</span>' +
          '<button type="button" class="primary-btn" id="btnDeskSend">发送</button></div></div>'
        : '<div class="admin-empty">选择左侧会话，或按成员 ID 建立客服会话</div>') + '</div>' +
      '<div class="desk-resizer-y" id="deskResizerY" title="上下拖动调整客服消息区高度，双击恢复默认"></div></div>';
    body.innerHTML = '<p class="settings-lead">' + escapeHtml(ASSISTANT_NAME) + ' 是独立客服身份，≠ 你的个人账号。' +
      '此处发送的消息仅出现在对方的「' + escapeHtml(ASSISTANT_NAME) + '」会话中，不会进入你的个人聊天列表，也不会给你自己发通知。</p>' +
      renderDeskSubTabs(sub) + (sub === 'convs' ? convShell : renderDeskSubPage(sub));
    bindAdminTable(body);
    bindDeskResizer();
    var deskMl = body.querySelector('.desk-messages');
    if (deskMl) {
      deskMl.scrollTop = state.deskScrollAtBottom === false ? (state.deskScrollTop || 0) : deskMl.scrollHeight;
      deskMl.addEventListener('click', function (e) {
        var cardBtn = e.target.closest('[data-card-url]');
        if (cardBtn) handleCardAction(cardBtn.getAttribute('data-card-url'));
      });
    }
    var searchInp = $('assistantSearchKey');
    if (searchInp) searchInp.addEventListener('input', function () { state.deskSearchDraft = searchInp.value; });
    var findBtn = $('btnAssistantFind');
    if (findBtn) findBtn.addEventListener('click', function () {
      var key = ($('assistantSearchKey').value || '').trim();
      if (!key) { $('assistantSearchHint').textContent = '请输入对方成员 ID 或注册邮箱。'; return; }
      if (!can('assistant.reply')) { showAlert('提示', '你的副管理员权限中未包含「小助手代发」', { tone: 'warn' }); return; }
      callRpc('assistant_open_for_code', { p_code: key }, '', '', function (cid) {
        if (!cid) return;
        state.deskConvId = cid;
        refreshCloudData();
        showToast('已打开客服会话', '仅对方可见，不会出现在你的个人聊天列表');
      });
    });
    Array.prototype.forEach.call(body.querySelectorAll('[data-desk]'), function (b) {
      b.addEventListener('click', function () {
        captureDeskDraft();
        state.deskConvId = b.getAttribute('data-desk');
        state.deskScrollTop = null; state.deskScrollAtBottom = null;
        markConvRead(state.deskConvId);
        renderAdmin(); updateBadges();
      });
    });
    bindDeskQuickBar(body);
    var emojiBtn = $('btnDeskEmoji'), emojiBox = $('deskEmojiPicker');
    if (emojiBtn && emojiBox) {
      emojiBox.innerHTML = emojis.map(function (e) { return '<button type="button">' + e + '</button>'; }).join('');
      Array.prototype.forEach.call(emojiBox.children, function (btn) {
        btn.addEventListener('click', function () {
          var inp = $('deskReplyInput');
          if (inp) { inp.value += btn.textContent; if (state.deskConvId) state.deskDrafts[state.deskConvId] = inp.value; inp.focus(); }
        });
      });
      emojiBtn.addEventListener('click', function () { emojiBox.classList.toggle('hidden'); });
    }
    var attachBtn = $('btnDeskAttach'), fileInput = $('deskFileInput');
    if (attachBtn && fileInput) {
      attachBtn.addEventListener('click', function () { fileInput.click(); });
      fileInput.addEventListener('change', function () {
        var files = Array.prototype.slice.call(this.files || []);
        this.value = '';
        if (!files.length) return;
        var remain = Math.max(0, 4 - state.deskAttachments.length);
        files.slice(0, remain).forEach(function (f) {
          if (!/^image\//.test(f.type || '')) return;
          if (f.size > 5 * 1024 * 1024) { showToast('图片不能超过 5 MB', '', { tone: 'warn' }); return; }
          uploadAssistantAttachment(f).then(function (a) { if (a) { state.deskAttachments.push(a); renderAdmin(); } });
        });
      });
    }
    Array.prototype.forEach.call(body.querySelectorAll('[data-desk-rm]'), function (b) {
      b.addEventListener('click', function () { state.deskAttachments.splice(Number(b.getAttribute('data-desk-rm')), 1); renderAdmin(); });
    });
    var sendBtn = $('btnDeskSend');
    if (sendBtn) sendBtn.addEventListener('click', function () {
      var inp = $('deskReplyInput');
      var text = inp ? inp.value.trim() : '';
      if ((!text && !state.deskAttachments.length) || !state.deskConvId) return;
      var atts = state.deskAttachments.slice();
      state.deskAttachments = [];
      delete state.deskDrafts[state.deskConvId];
      if (inp) inp.value = '';
      sendAssistantDeskMessage(state.deskConvId, text, atts);
    });
    var deskInput = $('deskReplyInput');
    if (deskInput) {
      if (state.deskInputFocused && !$('pageAdmin').classList.contains('hidden')) {
        deskInput.focus();
        try { deskInput.setSelectionRange(state.deskInputSelStart, state.deskInputSelEnd); } catch (err) {}
      }
      state.deskInputFocused = false;
      deskInput.addEventListener('input', function () {
        if (state.deskConvId) state.deskDrafts[state.deskConvId] = deskInput.value;
      });
      deskInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); var sb = $('btnDeskSend'); if (sb) sb.click(); }
      });
    }
    bindDeskSubPage(body);
  }
  var DESK_SUBTABS = [
    { id: 'convs', label: '客服会话', desc: '以官方身份逐条回复成员留言' },
    { id: 'adminQuick', label: '客服回复词', desc: '管理员点击后填入客服输入框的快捷回复' },
    { id: 'userQuick', label: '用户提示提问词', desc: '成员在小助手会话中看到的快捷提问与常见问题' },
    { id: 'autoReply', label: '关键词自动回复', desc: '成员留言命中关键词时，由小助手自动回复' },
    { id: 'cards', label: '卡片消息', desc: '配置并发送带操作按钮的官方卡片（金币通知 / 账号提示等）' }
  ];
  function renderDeskSubTabs(active) {
    return '<div class="desk-subtabs">' + DESK_SUBTABS.map(function (t) {
      return '<button type="button" class="desk-subtab' + (t.id === active ? ' active' : '') + '" data-desk-sub="' + t.id + '">' +
        escapeHtml(t.label) + '</button>';
    }).join('') + '</div>';
  }
  function cfgToggleSwitch(table, id, enabled) {
    return '<label class="cfg-switch-wrap" title="' + (enabled ? '点击停用该条配置' : '点击启用该条配置') + '">' +
      '<input type="checkbox" class="cfg-switch" data-cfg-table="' + escapeHtml(table) + '"' +
      ' data-cfg-id="' + escapeHtml(id) + '"' + (enabled ? ' checked' : '') + ' />' +
      '<span class="cfg-switch-text">' + (enabled ? '启用' : '停用') + '</span></label>';
  }
  function toggleDeskConfig(table, id, enabled, checkbox) {
    if (!isCloud || !state.currentUser) {
      checkbox.checked = !enabled;
      showAlert('切换失败', '需要登录云端后才能修改启用状态', { tone: 'danger' });
      return;
    }
    api('/rest/v1/' + encodeURIComponent(table) + '?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH', headers: cloudHeaders(),
      body: JSON.stringify({ enabled: enabled })
    }).then(function () {
      var list = table === 'assistant_quick_replies' ? state.quickReplies : state.autoReplies;
      var row = list.find(function (x) { return x.id === id; });
      if (row) row.enabled = enabled;
      var item = checkbox.closest('.desk-cfg-item');
      if (item) item.classList.toggle('is-disabled', !enabled);
      var txt = checkbox.parentNode.querySelector('.cfg-switch-text');
      if (txt) txt.textContent = enabled ? '启用' : '停用';
      checkbox.title = enabled ? '点击停用该条配置' : '点击启用该条配置';
      var head = document.querySelector('.desk-subpage .desk-cfg-list-wrap .settings-block-head span');
      if (head && state.deskSubTab !== 'cards') {
        var rows = table === 'assistant_quick_replies'
          ? state.quickReplies.filter(function (r) { return (r.scope || 'admin') === (state.deskSubTab === 'userQuick' ? 'user' : 'admin'); })
          : state.autoReplies;
        var on = rows.filter(function (r) { return r.enabled !== false; }).length;
        head.textContent = '已配置（' + rows.length + '）· 已启用（' + on + '）';
      }
      renderQuickReplies(currentConv());
      refreshDeskQuickBar();
      showToast(enabled ? '已启用' : '已停用', (table === 'assistant_quick_replies' ? '快捷词' : '关键词自动回复') + (enabled ? '已生效' : '已暂停，配置仍保留'));
    }).catch(function (err) {
      checkbox.checked = !enabled;
      showAlert('切换失败', (err && err.message) || '写入云端失败', { tone: 'danger' });
    });
  }
  function currentDeskAdminQuick() {
    var configured = state.quickReplies.filter(function (r) { return r.scope === 'admin'; });
    if (!configured.length) return ASSISTANT_ADMIN_QUICK.map(function (x) { return { id: '', label: x.label, text: x.text }; });
    return configured.filter(function (r) { return r.enabled !== false; });
  }
  function deskQuickBarHtml() {
    var items = currentDeskAdminQuick();
    if (!items.length) return '<span class="hint">已停用全部客服回复词</span>';
    return items.map(function (it, i) {
      return '<button type="button" class="quick-reply-chip" data-desk-qi="' + i + '" title="点击填入输入框，可修改后发送">' + escapeHtml(it.label) + '</button>';
    }).join('');
  }
  function bindDeskQuickBar(root) {
    var items = currentDeskAdminQuick();
    Array.prototype.forEach.call(root.querySelectorAll('[data-desk-qi]'), function (b) {
      b.addEventListener('click', function () {
        var it = items[Number(b.getAttribute('data-desk-qi'))];
        var inp = $('deskReplyInput');
        if (it && inp) { inp.value = it.text; if (state.deskConvId) state.deskDrafts[state.deskConvId] = it.text; inp.focus(); }
      });
    });
  }
  function refreshDeskQuickBar() {
    var bar = document.querySelector('#pageAdmin .quick-reply-bar');
    if (!bar) return;
    bar.innerHTML = '<span class="quick-reply-label">客服快捷回复</span>' + deskQuickBarHtml();
    bindDeskQuickBar(bar);
  }
  function renderDeskSubPage(sub) {
    var meta = DESK_SUBTABS.find(function (t) { return t.id === sub; }) || DESK_SUBTABS[0];
    var headHelp = sub === 'cards' ? ' <button type="button" class="help-dot-btn" id="btnCardHelp" title="如何创建卡片消息？点击查看帮助" aria-label="卡片配置帮助">?</button>' : '';
    var head = '<div class="desk-subpage-head"><h4>' + escapeHtml(meta.label) + headHelp + '</h4><p>' + escapeHtml(meta.desc) + '</p></div>';
    var bodyHtml = '';
    if (sub === 'adminQuick' || sub === 'userQuick') {
      var scope = sub === 'adminQuick' ? 'admin' : 'user';
      var rows = state.quickReplies.filter(function (r) { return (r.scope || 'admin') === scope; });
      var enabledCount = rows.filter(function (r) { return r.enabled !== false; }).length;
      bodyHtml = '<div class="desk-cfg-grid"><div class="desk-cfg-list-wrap"><div class="settings-block-head"><span>已配置（' + rows.length + '）· 已启用（' + enabledCount + '）</span></div>' +
        '<div class="desk-cfg-list">' + (rows.length ? rows.map(function (r) {
          return '<div class="desk-cfg-item' + (r.enabled === false ? ' is-disabled' : '') + '"><div class="desk-cfg-main"><strong>' + escapeHtml(r.label) + '</strong>' +
            '<p>' + escapeHtml(r.text) + '</p></div><div class="desk-cfg-ops">' +
            cfgToggleSwitch('assistant_quick_replies', r.id, r.enabled !== false) +
            '<button type="button" class="hm-mini-btn" data-desk-edit-quick="' + escapeHtml(r.id) + '">编辑</button>' +
            '<button type="button" class="hm-mini-btn danger" data-desk-del-quick="' + escapeHtml(r.id) + '">删除</button></div></div>';
        }).join('') : '<p class="hint">暂无配置，可在右侧新增。</p>') + '</div></div>' +
        '<div class="desk-cfg-form-wrap"><div class="settings-block-head"><span>' + (state.deskEditQuickId ? '编辑' : '新增') + (scope === 'admin' ? '客服回复词' : '用户提示提问词') + '</span></div>' +
        '<div class="desk-cfg-form"><label class="field-label">显示标题</label>' +
        '<input type="text" id="deskQuickLabel" class="text-input" maxlength="30" placeholder="' + (scope === 'admin' ? '如：版本反馈指引' : '如：金币怎么获得？') + '" />' +
        '<label class="field-label">点击后填入 / 发送的内容</label>' +
        '<textarea id="deskQuickText" class="text-input" rows="4" maxlength="600" placeholder="' +
        (scope === 'admin' ? '点击该快捷词时填入客服输入框的内容…' : '成员点击该提问词后自动发送的内容…') + '"></textarea>' +
        '<button type="button" class="primary-btn" id="btnDeskSaveQuick">' + (state.deskEditQuickId ? '保存修改' : '添加') + '</button>' +
        (state.deskEditQuickId ? '<button type="button" class="ghost-btn" id="btnDeskCancelQuickEdit">取消编辑</button>' : '') +
        '</div></div></div>';
    } else if (sub === 'autoReply') {
      var autoEnabledCount = state.autoReplies.filter(function (r) { return r.enabled !== false; }).length;
      bodyHtml = '<div class="desk-cfg-grid"><div class="desk-cfg-list-wrap"><div class="settings-block-head"><span>已配置（' + state.autoReplies.length + '）· 已启用（' + autoEnabledCount + '）</span></div>' +
        '<div class="desk-cfg-list">' + (state.autoReplies.length ? state.autoReplies.map(function (r) {
          return '<div class="desk-cfg-item' + (r.enabled === false ? ' is-disabled' : '') + '"><div class="desk-cfg-main"><div class="desk-cfg-kw"><span class="tag-badge admin">' + escapeHtml(r.keyword) + '</span></div><p>' + escapeHtml(r.reply) + '</p></div>' +
            '<div class="desk-cfg-ops">' + cfgToggleSwitch('assistant_auto_replies', r.id, r.enabled !== false) +
            '<button type="button" class="hm-mini-btn" data-desk-edit-auto="' + escapeHtml(r.id) + '">编辑</button>' +
            '<button type="button" class="hm-mini-btn danger" data-desk-del-auto="' + escapeHtml(r.id) + '">删除</button></div></div>';
        }).join('') : '<p class="hint">暂无关键词自动回复。</p>') + '</div></div>' +
        '<div class="desk-cfg-form-wrap"><div class="settings-block-head"><span>' + (state.deskEditAutoId ? '编辑' : '新增') + '关键词规则</span></div>' +
        '<div class="desk-cfg-form"><label class="field-label">触发关键词</label>' +
        '<input type="text" id="deskAutoKeyword" class="text-input" maxlength="30" placeholder="如：反馈、金币、申诉" />' +
        '<label class="field-label">自动回复内容</label>' +
        '<textarea id="deskAutoReply" class="text-input" rows="4" maxlength="600" placeholder="成员留言命中关键词后，小助手自动发送的内容…"></textarea>' +
        '<button type="button" class="primary-btn" id="btnDeskSaveAuto">' + (state.deskEditAutoId ? '保存修改' : '添加规则') + '</button>' +
        (state.deskEditAutoId ? '<button type="button" class="ghost-btn" id="btnDeskCancelAutoEdit">取消编辑</button>' : '') +
        '</div></div></div>';
    } else if (sub === 'cards') {
      var typeNames = { notice: '官方通知', coins: '金币发放', warning: '账号提醒', showcase: '作品卡片' };
      bodyHtml = '<div class="desk-cfg-grid"><div class="desk-cfg-list-wrap"><div class="settings-block-head"><span>卡片模板（' + state.cardTemplates.length + '）</span></div>' +
        '<div class="desk-cfg-list">' + (state.cardTemplates.length ? state.cardTemplates.map(function (t) {
          return '<div class="desk-cfg-item"><div class="desk-cfg-main"><div class="desk-cfg-kw"><span class="tag-badge admin">' +
            escapeHtml(typeNames[t.cardType] || '官方通知') + '</span><strong>' + escapeHtml(t.name) + '</strong>' +
            (t.enabled ? '' : '<span class="tag-badge">已停用</span>') + '</div>' +
            '<p><strong>' + escapeHtml(t.title) + '</strong> · ' + escapeHtml(t.body.slice(0, 100)) + '</p>' +
            (t.actionLabel ? '<small>按钮：' + escapeHtml(t.actionLabel) + ' → ' + escapeHtml(t.actionUrl) + '</small>' : '') +
            '</div><div class="desk-cfg-ops"><button type="button" class="hm-mini-btn" data-card-send="' + escapeHtml(t.id) + '">发送</button>' +
            '<button type="button" class="hm-mini-btn" data-card-edit="' + escapeHtml(t.id) + '">编辑</button>' +
            '<button type="button" class="hm-mini-btn danger" data-card-del="' + escapeHtml(t.id) + '">删除</button></div></div>';
        }).join('') : '<p class="hint">暂无卡片模板。</p>') + '</div></div>' +
        '<div class="desk-cfg-form-wrap"><div class="settings-block-head"><span>' + (state.deskEditCardId ? '编辑卡片模板' : '新建卡片模板') + '</span></div>' +
        '<div class="desk-cfg-form"><label class="field-label">模板名称（后台识别用）</label>' +
        '<input type="text" id="cardName" class="text-input" maxlength="60" placeholder="如：金币发放通知" />' +
        '<div class="desk-cfg-row"><div><label class="field-label">卡片类型</label><select id="cardType" class="text-input">' +
        '<option value="notice">官方通知</option><option value="coins">金币发放</option><option value="warning">账号提醒</option><option value="showcase">作品卡片</option></select></div>' +
        '<div><label class="field-label">强调色</label><select id="cardAccent" class="text-input">' +
        '<option value="blue">科技蓝</option><option value="amber">暖金</option><option value="red">提醒红</option><option value="green">成功绿</option></select></div></div>' +
        '<label class="field-label">卡片标题（支持 {{coins}}、{{name}} 变量）<button type="button" class="help-dot-btn inline" data-card-help="vars" title="变量怎么用？">?</button></label>' +
        '<input type="text" id="cardTitle" class="text-input" maxlength="120" placeholder="恭喜你收获官方发放的 {{coins}} 个金币" />' +
        '<label class="field-label">卡片正文</label>' +
        '<textarea id="cardBody" class="text-input" rows="3" maxlength="1000" placeholder="补充说明…"></textarea>' +
        '<div class="desk-cfg-row"><div><label class="field-label">按钮文案（可留空）</label><input type="text" id="cardActionLabel" class="text-input" maxlength="40" placeholder="查看我的金币" /></div>' +
        '<div><label class="field-label">按钮跳转（nav: / conv: / https://）<button type="button" class="help-dot-btn inline" data-card-help="link" title="按钮能跳到哪里？">?</button></label><input type="text" id="cardActionUrl" class="text-input" maxlength="600" placeholder="nav:settings#password" /></div></div>' +
        '<label class="setting-row"><span><strong>启用该模板</strong></span><input type="checkbox" id="cardEnabled" checked /></label>' +
        '<button type="button" class="primary-btn" id="btnDeskSaveCard">' + (state.deskEditCardId ? '保存修改' : '添加模板') + '</button>' +
        (state.deskEditCardId ? '<button type="button" class="ghost-btn" id="btnDeskCancelCardEdit">取消编辑</button>' : '') +
        '</div></div></div>' +
        '<div class="desk-cfg-send"><div class="settings-block-head"><span>快速发送卡片到成员的小助手会话</span></div>' +
        '<div class="inline-input"><select id="cardSendUser" class="text-input">' +
        state.members.map(function (m) { return '<option value="' + escapeHtml(m.id) + '">' + escapeHtml((m.code ? m.code + ' · ' : '') + m.name) + '</option>'; }).join('') +
        '</select><input type="text" id="cardSendCoins" class="text-input" style="width:110px" placeholder="金币数（可选）" />' +
        '<button type="button" class="primary-btn" id="btnDeskSendCardNow">发送所选模板</button></div>' +
        '<p class="hint">先点击上方某个模板的「发送」，再选择成员与金币数确认发送；变量 {{coins}} 会自动替换为金币数。</p></div>';
    }
    return '<div class="desk-subpage">' + head + bodyHtml + '</div>';
  }
  var CARD_PRESETS = [
    { name: '金币发放通知', cardType: 'coins', accent: 'amber',
      title: '恭喜你收获官方发放的 {{coins}} 个金币',
      body: '金币已由管理员核准入账，可在个人资料中查看余额与流水。',
      actionLabel: '查看我的金币', actionUrl: 'nav:settings' },
    { name: '账号安全提醒', cardType: 'warning', accent: 'red',
      title: '账号安全提醒：建议尽快更新登录密码',
      body: '{{name}}，为保障账号安全，请前往「设置 → 账号与安全」修改密码，并核对注册邮箱。',
      actionLabel: '前往修改密码', actionUrl: 'nav:settings#password' },
    { name: '新版本公告提醒', cardType: 'notice', accent: 'blue',
      title: 'TeamFlow 新版本已上线',
      body: '点击查看最新公告与功能说明，有想法也欢迎在「版本反馈」里告诉我们。',
      actionLabel: '查看公告', actionUrl: 'nav:announcements' },
    { name: '共创作品推荐', cardType: 'showcase', accent: 'green',
      title: '发现一个值得试玩的共创作品',
      body: '前往共创广场看看大家推荐的编程作品，每天还可以为喜欢的作品投出 1 个 Star。',
      actionLabel: '打开共创广场', actionUrl: 'nav:showcase' }
  ];
  function renderCardHelpPresets() {
    var root = $('cardHelpPresets'); if (!root) return;
    root.innerHTML = CARD_PRESETS.map(function (p, i) {
      return '<button type="button" class="card-help-preset" data-card-preset="' + i + '">' +
        '<strong>' + escapeHtml(p.name) + '</strong><small>' + escapeHtml(p.actionLabel) + ' → ' + escapeHtml(p.actionUrl) + '</small></button>';
    }).join('');
    Array.prototype.forEach.call(root.querySelectorAll('[data-card-preset]'), function (b) {
      b.addEventListener('click', function () { applyCardPreset(Number(b.getAttribute('data-card-preset'))); });
    });
  }
  function openCardHelpModal(section) {
    renderCardHelpPresets();
    $('cardHelpModal').classList.remove('hidden');
    var body = $('cardHelpBody');
    if (section && body) {
      var el = $('cardHelp-' + section);
      if (el) body.scrollTop = Math.max(0, el.offsetTop - body.offsetTop - 8);
    } else if (body) body.scrollTop = 0;
  }
  function applyCardPreset(idx) {
    var p = CARD_PRESETS[idx]; if (!p) return;
    state.deskEditCardId = '';
    $('cardHelpModal').classList.add('hidden');
    renderAdmin();
    if ($('cardName')) {
      $('cardName').value = p.name;
      $('cardType').value = p.cardType;
      $('cardAccent').value = p.accent;
      $('cardTitle').value = p.title;
      $('cardBody').value = p.body;
      $('cardActionLabel').value = p.actionLabel;
      $('cardActionUrl').value = p.actionUrl;
      $('cardEnabled').checked = true;
      $('cardName').focus();
      var form = $('cardName').closest('.desk-cfg-form-wrap');
      if (form) form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    showToast('已套用示例', '「' + p.name + '」已填入表单，可修改后点「添加模板」');
  }
  function bindDeskSubPage(body) {
    Array.prototype.forEach.call(body.querySelectorAll('[data-desk-sub]'), function (b) {
      b.addEventListener('click', function () {
        state.deskSubTab = b.getAttribute('data-desk-sub');
        state.deskEditQuickId = ''; state.deskEditAutoId = ''; state.deskEditCardId = '';
        renderAdmin();
      });
    });
    Array.prototype.forEach.call(body.querySelectorAll('[data-cfg-table]'), function (cb) {
      cb.addEventListener('change', function () {
        toggleDeskConfig(cb.getAttribute('data-cfg-table'), cb.getAttribute('data-cfg-id'), cb.checked, cb);
      });
    });
    var sub = state.deskSubTab;
    if (sub === 'adminQuick' || sub === 'userQuick') {
      var scope = sub === 'adminQuick' ? 'admin' : 'user';
      var saveQuick = $('btnDeskSaveQuick');
      if (saveQuick) saveQuick.addEventListener('click', function () {
        var label = ($('deskQuickLabel').value || '').trim();
        var text = ($('deskQuickText').value || '').trim();
        if (!label || !text) { showAlert('提示', '请填写标题与内容', { tone: 'warn' }); return; }
        var editingQuick = state.deskEditQuickId
          ? state.quickReplies.find(function (x) { return x.id === state.deskEditQuickId; }) : null;
        var row = { scope: scope, label: label, text: text, sort_order: state.quickReplies.length + 1,
          enabled: editingQuick ? editingQuick.enabled !== false : true };
        if (state.deskEditQuickId) row.id = state.deskEditQuickId;
        cloudUpsert('assistant_quick_replies', row).then(function () {
          state.deskEditQuickId = '';
          if ($('deskQuickLabel')) $('deskQuickLabel').value = '';
          if ($('deskQuickText')) $('deskQuickText').value = '';
          showToast('已保存', (scope === 'admin' ? '客服回复词' : '用户提示提问词') + '已更新');
          refreshCloudData();
        }).catch(function (err) { showAlert('保存失败', err.message, { tone: 'danger' }); });
      });
      var cancelQ = $('btnDeskCancelQuickEdit');
      if (cancelQ) cancelQ.addEventListener('click', function () { state.deskEditQuickId = ''; renderAdmin(); });
      Array.prototype.forEach.call(body.querySelectorAll('[data-desk-edit-quick]'), function (b) {
        b.addEventListener('click', function () {
          var r = state.quickReplies.find(function (x) { return x.id === b.getAttribute('data-desk-edit-quick'); });
          if (!r || !$('deskQuickLabel')) return;
          state.deskEditQuickId = r.id; renderAdmin();
        });
      });
      Array.prototype.forEach.call(body.querySelectorAll('[data-desk-del-quick]'), function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-desk-del-quick');
          askConfirm('删除配置', '确定删除这条快捷词？', { tone: 'danger' }).then(function (ok) {
            if (!ok || !isCloud) return;
            api('/rest/v1/assistant_quick_replies?id=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: cloudHeaders() })
              .then(function () { showToast('已删除'); refreshCloudData(); });
          });
        });
      });
    } else if (sub === 'autoReply') {
      var saveAuto = $('btnDeskSaveAuto');
      if (saveAuto) saveAuto.addEventListener('click', function () {
        var keyword = ($('deskAutoKeyword').value || '').trim();
        var reply = ($('deskAutoReply').value || '').trim();
        if (!keyword || !reply) { showAlert('提示', '请填写关键词与自动回复内容', { tone: 'warn' }); return; }
        var editingAuto = state.deskEditAutoId
          ? state.autoReplies.find(function (x) { return x.id === state.deskEditAutoId; }) : null;
        var row = { keyword: keyword, reply: reply, sort_order: state.autoReplies.length + 1,
          enabled: editingAuto ? editingAuto.enabled !== false : true };
        if (state.deskEditAutoId) row.id = state.deskEditAutoId;
        cloudUpsert('assistant_auto_replies', row).then(function () {
          state.deskEditAutoId = '';
          if ($('deskAutoKeyword')) $('deskAutoKeyword').value = '';
          if ($('deskAutoReply')) $('deskAutoReply').value = '';
          showToast('已保存', '关键词自动回复已生效');
          refreshCloudData();
        }).catch(function (err) { showAlert('保存失败', err.message, { tone: 'danger' }); });
      });
      var cancelA = $('btnDeskCancelAutoEdit');
      if (cancelA) cancelA.addEventListener('click', function () { state.deskEditAutoId = ''; renderAdmin(); });
      Array.prototype.forEach.call(body.querySelectorAll('[data-desk-edit-auto]'), function (b) {
        b.addEventListener('click', function () {
          var r = state.autoReplies.find(function (x) { return x.id === b.getAttribute('data-desk-edit-auto'); });
          if (!r) return;
          state.deskEditAutoId = r.id; renderAdmin();
        });
      });
      Array.prototype.forEach.call(body.querySelectorAll('[data-desk-del-auto]'), function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-desk-del-auto');
          askConfirm('删除规则', '确定删除这条关键词自动回复？', { tone: 'danger' }).then(function (ok) {
            if (!ok || !isCloud) return;
            api('/rest/v1/assistant_auto_replies?id=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: cloudHeaders() })
              .then(function () { showToast('已删除'); refreshCloudData(); });
          });
        });
      });
    } else if (sub === 'cards') {
      var helpBtn = $('btnCardHelp');
      if (helpBtn) helpBtn.addEventListener('click', function () { openCardHelpModal(); });
      Array.prototype.forEach.call(body.querySelectorAll('[data-card-help]'), function (b) {
        b.addEventListener('click', function () { openCardHelpModal(b.getAttribute('data-card-help')); });
      });
      var saveCard = $('btnDeskSaveCard');
      if (saveCard) saveCard.addEventListener('click', function () {
        var name = ($('cardName').value || '').trim();
        var title = ($('cardTitle').value || '').trim();
        var row = {
          name: name, card_type: $('cardType').value, title: title, body: ($('cardBody').value || '').trim(),
          accent: $('cardAccent').value, action_label: ($('cardActionLabel').value || '').trim(),
          action_url: ($('cardActionUrl').value || '').trim(), enabled: $('cardEnabled').checked,
          sort_order: state.cardTemplates.length + 1, created_by: state.currentUser.id
        };
        if (!name || !title) { showAlert('提示', '请填写模板名称与卡片标题', { tone: 'warn' }); return; }
        if (state.deskEditCardId) row.id = state.deskEditCardId;
        cloudUpsert('card_templates', row).then(function () {
          state.deskEditCardId = '';
          ['cardName', 'cardTitle', 'cardBody', 'cardActionLabel', 'cardActionUrl'].forEach(function (k) { if ($(k)) $(k).value = ''; });
          showToast('已保存', '卡片模板已更新'); refreshCloudData();
        }).catch(function (err) { showAlert('保存失败', err.message, { tone: 'danger' }); });
      });
      var cancelC = $('btnDeskCancelCardEdit');
      if (cancelC) cancelC.addEventListener('click', function () { state.deskEditCardId = ''; renderAdmin(); });
      Array.prototype.forEach.call(body.querySelectorAll('[data-card-edit]'), function (b) {
        b.addEventListener('click', function () {
          var t = state.cardTemplates.find(function (x) { return x.id === b.getAttribute('data-card-edit'); });
          if (!t) return;
          state.deskEditCardId = t.id; renderAdmin();
          if ($('cardName')) {
            $('cardName').value = t.name; $('cardType').value = t.cardType; $('cardTitle').value = t.title;
            $('cardBody').value = t.body; $('cardAccent').value = t.accent;
            $('cardActionLabel').value = t.actionLabel; $('cardActionUrl').value = t.actionUrl;
            $('cardEnabled').checked = t.enabled !== false;
          }
        });
      });
      Array.prototype.forEach.call(body.querySelectorAll('[data-card-del]'), function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-card-del');
          askConfirm('删除模板', '确定删除这张卡片模板？已发送的消息不受影响。', { tone: 'danger' }).then(function (ok) {
            if (!ok || !isCloud) return;
            api('/rest/v1/card_templates?id=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: cloudHeaders() })
              .then(function () { showToast('已删除'); refreshCloudData(); });
          });
        });
      });
      Array.prototype.forEach.call(body.querySelectorAll('[data-card-send]'), function (b) {
        b.addEventListener('click', function () {
          state.cardSendTemplateId = b.getAttribute('data-card-send');
          showToast('已选中模板', '在下方选择成员后点击「发送所选模板」');
          var sel = $('cardSendUser'); if (sel) sel.focus();
        });
      });
      var sendNow = $('btnDeskSendCardNow');
      if (sendNow) sendNow.addEventListener('click', function () {
        var tplId = state.cardSendTemplateId || (state.cardTemplates[0] && state.cardTemplates[0].id);
        var userId = $('cardSendUser') && $('cardSendUser').value;
        var coins = ($('cardSendCoins') && $('cardSendCoins').value.trim()) || '';
        if (!tplId || !userId) { showToast('无法发送', '请先选择模板与成员'); return; }
        if (!isCloud) return;
        callRpc('send_card_to_user', { p_user_id: userId, p_template_id: tplId,
          p_vars: { coins: coins, name: (memberById(userId) || {}).name || '' } },
          '卡片已发送', '已投递到对方的小助手会话', function () {
            if ($('cardSendCoins')) $('cardSendCoins').value = '';
            adminLog('发送卡片消息', (state.cardTemplates.find(function (x) { return x.id === tplId; }) || {}).name || '卡片');
          });
      });
    }
  }
  function markFeedbackSeen(ids) {
    if (!isCloud || !can('report.handle')) return;
    var nowIso = new Date().toISOString();
    var targets = state.feedbacks.filter(function (f) {
      return f.type !== 'appeal' && !f.seenAt && (!ids || ids.indexOf(f.id) >= 0) && (ids || f.status === 'open');
    });
    if (!targets.length) return;
    targets.forEach(function (f) { f.seenAt = nowIso; });
    updateBadges();
    targets.forEach(function (f) {
      api('/rest/v1/feedbacks?id=eq.' + encodeURIComponent(f.id), {
        method: 'PATCH', headers: cloudHeaders(), body: JSON.stringify({ seen_at: nowIso })
      }).catch(function () { showToast('同步失败', '已读标记未能保存到云端', { tone: 'warn' }); });
    });
    if ($('adminBody') && !$('pageAdmin').classList.contains('hidden') && state.adminTab === 'feedbacks') renderAdmin();
  }
  var FEEDBACK_QUICK_PHRASES = [
    { label: '已收到，核实中', text: '已收到你的反馈，我们正在核实，请耐心等待。' },
    { label: '确认问题，将修复', text: '问题已确认，我们会在后续版本中修复，感谢反馈。' },
    { label: '建议已记录', text: '感谢建议，已记录并纳入版本规划。' },
    { label: '暂不处理', text: '经评估暂不采纳 / 暂不处理，感谢你的理解与支持。' },
    { label: '已处理完成', text: '已处理完成，如仍有疑问可在「版本反馈」中继续留言。' }
  ];
  function applyFeedbackUpdate(fb, status, reply) {
    var statusChanged = fb.status !== status;
    fb.status = status; fb.reply = reply; fb.reviewedAt = nowLabel();
    if (!fb.seenAt) fb.seenAt = new Date().toISOString();
    cloudUpsert('feedbacks', { id: fb.id, status: status, reply: reply, seen_at: fb.seenAt, reviewed_by: state.currentUser.id, reviewed_at: new Date().toISOString() })
      .catch(function () { showAlert('操作失败', '状态同步失败，请稍后重试', { tone: 'danger' }); });
    if (statusChanged || reply) pushNotice({ type: 'feedback', title: fb.type === 'appeal' ? '申诉受理结果' : '反馈受理结果',
      body: '「' + fb.subject + '」当前状态：' + FEEDBACK_STATUS[status] + (reply ? ' · ' + reply : '') }, fb.userId);
    adminLog(fb.type === 'appeal' ? '受理举报申诉' : '更新反馈状态', fb.subject + ' · ' + FEEDBACK_STATUS[status] + (reply ? ' · ' + reply : ''));
    showToast('已同步', '状态「' + FEEDBACK_STATUS[status] + '」' + ((statusChanged || reply) ? '与回复已同步给提交者' : '已保存'));
    updateBadges();
    renderAdmin();
    if (!$('pageFeedback').classList.contains('hidden')) renderFeedbackPage();
  }
  function renderFeedbackConsole(body) {
    if (!can('report.handle') && !isAdmin()) { body.innerHTML = '<div class="admin-empty">没有反馈受理权限</div>'; return; }
    var list = state.feedbacks.filter(function (f) {
      if (f.type === 'appeal') return false; // 申诉独立归入「举报审批 → 举报申诉」
      return state.adminFeedbackFilter === 'all' || f.status === state.adminFeedbackFilter;
    });
    var statusCounts = {
      all: state.feedbacks.filter(function (f) { return f.type !== 'appeal'; }).length,
      open: 0, processing: 0, resolved: 0, ignored: 0
    };
    state.feedbacks.forEach(function (f) { if (f.type !== 'appeal' && statusCounts[f.status] !== undefined) statusCounts[f.status]++; });
    var cards = list.length ? list.map(function (f) {
      var u = memberById(f.userId);
      var bugTag = f.bugLevel ? '<span class="tag-badge ' + escapeHtml(f.bugLevel) + '">' + escapeHtml(BUG_LEVEL_LABELS[f.bugLevel] || '') + '</span>' : '';
      var opts = Object.keys(FEEDBACK_STATUS).map(function (k) {
        return '<option value="' + k + '"' + (f.status === k ? ' selected' : '') + '>' + FEEDBACK_STATUS[k] + '</option>';
      }).join('');
      var seenTag = f.seenAt
        ? '<button type="button" class="fb-seen-pill is-done" data-adm="fb-seen" data-id="' + escapeHtml(f.id) + '" title="已标记已读">✓ 已读</button>'
        : '<button type="button" class="fb-seen-pill" data-adm="fb-seen" data-id="' + escapeHtml(f.id) + '" title="点击标为已读（仅消左侧红点）">标为已读</button>';
      var phrases = FEEDBACK_QUICK_PHRASES.map(function (ph, pi) {
        return '<button type="button" class="fb-phrase-chip" data-fb-phrase="' + pi + '" data-fb-id="' + escapeHtml(f.id) + '" title="' + escapeHtml(ph.text) + '">' + escapeHtml(ph.label) + '</button>';
      }).join('');
      return '<div class="fb-admin-card">' +
        '<div class="fb-admin-head"><div class="fb-admin-tags">' +
        feedbackStatusBadge(f.status) + seenTag +
        '<span class="tag-badge">' + escapeHtml(f.feedbackType || '版本建议') + '</span>' + bugTag +
        '<strong>' + escapeHtml(f.subject) + '</strong></div>' +
        '<span class="muted">' + escapeHtml(f.time) + '</span></div>' +
        '<div class="fb-admin-person">' + avatarHtml(u, true) +
        '<div><strong>' + escapeHtml(u.name) + '</strong><small>' +
        (u.code ? escapeHtml(u.code) + ' · ' : '') + escapeHtml(emailText(u, 'feedback', '邮箱已隐藏')) + '</small></div></div>' +
        '<div class="fb-admin-body">' + escapeHtml(f.content) + '</div>' +
        (f.clientInfo ? '<div class="fb-env-box"><span>电脑版本信息</span><strong>' + escapeHtml(f.clientInfo) + '</strong></div>' : '') +
        feedbackImagesHtml(f.attachments) +
        (f.reply ? '<div class="result-note">此前回复：' + escapeHtml(f.reply) + '</div>' : '') +
        '<div class="fb-admin-actions"><label class="field-label" style="margin:0">处理状态</label>' +
        '<select class="text-input fb-status-select" data-fb-status="' + escapeHtml(f.id) + '">' + opts + '</select>' +
        '<button type="button" class="fb-save-btn" data-adm="fb-status" data-id="' + escapeHtml(f.id) + '">保存状态</button>' +
        '<button type="button" class="fb-seen-btn' + (f.seenAt ? ' is-done' : '') + '" data-adm="fb-seen" data-id="' + escapeHtml(f.id) + '">' + (f.seenAt ? '✓ 已读' : '标为已读') + '</button></div>' +
        '<div class="fb-receipt-block"><label class="field-label" style="margin:0">受理回执（填写后同步给提交者）</label>' +
        '<div class="inline-input" style="margin-top:6px"><input type="text" class="text-input" data-fb-reply="' + escapeHtml(f.id) + '" placeholder="填写受理回复（同步给反馈者）…" />' +
        '<button type="button" class="primary-btn" data-adm="fb-reply" data-id="' + escapeHtml(f.id) + '">回复</button>' +
        '<button type="button" class="ghost-btn" data-adm="fb-reply-done" data-id="' + escapeHtml(f.id) + '">回复并标为已处理</button></div>' +
        '<div class="fb-phrase-row"><span class="hint">常用话术</span>' + phrases + '</div>' +
        '<button type="button" class="ghost-btn fb-seen-foot" data-adm="fb-seen" data-id="' + escapeHtml(f.id) + '">' +
        (f.seenAt ? '✓ 已标记已读' : '标为已读（仅消除左侧红点，不通知提交者）') + '</button></div></div>';
    }).join('') : '<div class="admin-empty">当前筛选下暂无反馈</div>';
    var unseenOpen = state.feedbacks.filter(function (f) { return f.type !== 'appeal' && f.status === 'open' && !f.seenAt; }).length;
    body.innerHTML = '<p class="settings-lead">集中受理成员在「版本反馈」中提交的建议、想法与 Bug 分级报告；处理状态与管理员回复会实时同步给反馈者。处罚申诉请前往「举报审批 → 举报申诉」。<br>' +
      '<strong>「已读」只消除左侧栏红点，不会通知提交者，也不改变处理状态；「全部」仅在有未读反馈时显示红点，「待处理」的红点代表仍有未处理反馈。</strong></p>' +
      '<div class="notices-filters admin-fb-filters">' +
      [['all', '全部'], ['open', '待处理'], ['processing', '处理中'], ['resolved', '已处理'], ['ignored', '不作处理']].map(function (p) {
        var pendingDot = (p[0] === 'all' && unseenOpen > 0)
          ? '<em class="fb-pending-dot" title="仍有未读反馈"></em>'
          : ((p[0] === 'open' && statusCounts.open > 0) ? '<em class="fb-pending-dot" title="仍有未处理反馈"></em>' : '');
        return '<button type="button" class="filter-chip' + (state.adminFeedbackFilter === p[0] ? ' active' : '') + '" data-fbfilter="' + p[0] + '">' + p[1] + ' <span class="muted">' + statusCounts[p[0]] + '</span>' + pendingDot + '</button>';
      }).join('') +
      '<button type="button" class="ghost-btn fb-mark-all" data-adm="fb-seen-all"' + (unseenOpen ? '' : ' disabled') + '>全部标为已读' + (unseenOpen ? '（' + unseenOpen + '）' : '') + '</button></div>' + cards;
    Array.prototype.forEach.call(body.querySelectorAll('[data-fbfilter]'), function (b) {
      b.addEventListener('click', function () { state.adminFeedbackFilter = b.getAttribute('data-fbfilter'); renderAdmin(); });
    });
    Array.prototype.forEach.call(body.querySelectorAll('[data-fb-phrase]'), function (b) {
      b.addEventListener('click', function () {
        var ph = FEEDBACK_QUICK_PHRASES[Number(b.getAttribute('data-fb-phrase'))];
        var inp = body.querySelector('[data-fb-reply="' + b.getAttribute('data-fb-id') + '"]');
        if (ph && inp) { inp.value = ph.text; inp.focus(); }
      });
    });
    bindAdminTable(body);
  }
  function renderAdmin() {
    if (!isManager()) return;
    var snap = captureUiDraftSnapshot();
    renderAdminInner();
    restoreUiDraftSnapshot(snap);
  }
  function renderAdminInner() {
    if (!isManager()) return;
    var tab = state.adminTab;
    var tabPerm = {
      subadmins: null, users: 'user.coins', groups: 'group.manage', prices: 'shop.price',
      assistant: 'assistant.reply', ccw: 'ccw.approve', teams: 'team.approve',
      reports: 'report.handle', bans: 'user.ban', feedbacks: 'report.handle', logs: 'audit.view',
      official: 'official.title'
    };
    var adminTabIcons = {
      overview: 'poll', subadmins: 'shield', users: 'users', groups: 'message',
      prices: 'gift', official: 'shield', assistant: 'celebrate', ccw: 'coin', teams: 'shield',
      reports: 'report', bans: 'ban', feedbacks: 'message', logs: 'file'
    };
    Array.prototype.forEach.call(document.querySelectorAll('[data-atab]'), function (b) {
      var t = b.getAttribute('data-atab');
      if (!b.querySelector('.admin-tab-ico') && adminTabIcons[t]) {
        var icoWrap = document.createElement('span');
        icoWrap.className = 'admin-tab-ico';
        icoWrap.innerHTML = ico(adminTabIcons[t]);
        b.insertBefore(icoWrap, b.firstChild);
      }
      var allowed = isAdmin() || (t === 'logs' && isManager()) || (t === 'overview' && isManager()) ||
        (!tabPerm[t] && false) || (tabPerm[t] && can(tabPerm[t]));
      b.classList.toggle('hidden', !allowed);
      b.classList.toggle('active', allowed && t === tab);
    });
    if (isAdmin() || (tab !== 'subadmins' && (tab === 'overview' || tab === 'logs' ||
      (tabPerm[tab] && can(tabPerm[tab]))))) { /* 当前页有权限 */ } else { tab = state.adminTab = 'overview'; }
    var pill = $('adminRolePill');
    if (pill) pill.textContent = isAdmin() ? '主管理员' : '副管理员 · ' + (state.myPermissions.length + ' 项权限');
    var body = $('adminBody');
    if (tab === 'official') {
      if (!isAdmin() && !can('official.title')) { body.innerHTML = '<div class="admin-empty">没有官方头衔权限</div>'; return; }
      var asstOn = !!state.assistantOfficial;
      body.innerHTML = '<div class="settings-block"><div class="settings-block-head"><span>官方头衔</span></div>' +
        '<div class="ledger-row"><span><strong>TeamFlow 小助手</strong></span>' +
        (isAdmin() ? '<button type="button" class="hm-mini-btn" data-adm="' + (asstOn ? 'revoke-assistant-official' : 'grant-assistant-official') +
          '" data-id="assistant">' + (asstOn ? '撤销「官方」' : '授予「官方」') + '</button>' : '') + '</div></div>' +
        '<div class="settings-block" style="margin-top:14px"><div class="settings-block-head"><span>按成员 ID 发放</span></div>' +
        '<div class="inline-input"><input type="text" id="officialSearchInput" class="text-input" maxlength="80" placeholder="输入成员 ID，如 A0001" />' +
        '<button type="button" class="primary-btn" id="btnOfficialSearch">搜索</button></div>' +
        '<div id="officialSearchResult" style="margin-top:12px"></div></div>' +
        (isAdmin() ? '<div class="settings-block" style="margin-top:14px"><div class="settings-block-head"><span>清空所有团队</span></div>' +
        '<button type="button" class="ghost-btn danger" data-adm="clear-all-teams" data-id="">清空所有团队</button></div>' : '');
      function renderOfficialResult() {
        var box = $('officialSearchResult'); if (!box) return;
        var q = (($('officialSearchInput').value || '')).trim();
        if (!q) { box.innerHTML = ''; return; }
        var up = q.toUpperCase(), low = q.toLowerCase();
        var found = state.members.find(function (m) {
          return (m.code || '').toUpperCase() === up || (m.email || '').toLowerCase() === low ||
            (m.id || '') === q || (m.name || '').toLowerCase().indexOf(low) >= 0;
        });
        if (found) {
          var on = found.title === '官方';
          box.innerHTML = '<div class="ledger-row"><span>' + avatarHtml(found, true) + ' <strong>' + escapeHtml(found.name) + '</strong>' +
            ' <span class="muted">' + escapeHtml(found.code || '') + (visibleEmail(found) ? ' · ' + escapeHtml(visibleEmail(found)) : '') + '</span>' +
            (on ? ' <span class="medal-badge official">官方</span>' : '') + '</span>' +
            '<button type="button" class="hm-mini-btn" data-adm="' + (on ? 'revoke-official' : 'grant-official') +
            '" data-id="' + escapeHtml(found.code || found.email || found.id) + '">' + (on ? '撤销「官方」' : '授予「官方」') + '</button></div>';
        } else {
          box.innerHTML = '<div class="ledger-row"><span class="muted">未找到，可直接按 ID 操作</span><span>' +
            '<button type="button" class="hm-mini-btn" data-adm="grant-official" data-id="' + escapeHtml(up) + '">授予「官方」</button> ' +
            '<button type="button" class="hm-mini-btn" data-adm="revoke-official" data-id="' + escapeHtml(up) + '">撤销「官方」</button></span></div>';
        }
        bindAdminTable(box);
      }
      $('btnOfficialSearch').addEventListener('click', renderOfficialResult);
      $('officialSearchInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); renderOfficialResult(); } });
      bindAdminTable(body);
      return;
    }
    if (tab === 'subadmins') {
      if (!isAdmin()) { body.innerHTML = '<div class="admin-empty">仅主管理员可任命副管理员</div>'; return; }
      var meEnd = state.currentUser.adminTermEnd || null;
      var meLeft = daysLeft(meEnd);
      var mainTermHtml = '<div class="settings-block term-block"><div class="settings-block-head"><span>TeamFlow 主管理员任期</span>' +
        termBadgeHtml(meEnd, 0) + '</div>' +
        '<div class="term-grid"><div><strong>起始：' + formatDateShort(state.currentUser.adminTermStart) + '</strong>' +
        '<small class="muted">到期：' + formatDateShort(meEnd) + (meLeft != null ? ' · 剩余 ' + meLeft + ' 天' : '') +
        ' · 到期后主管理员权限自动失效</small></div>' +
        '<div class="inline-input">' + termSelectHtml('mainAdminTermDays', meEnd ? (daysLeft(meEnd) || 0) : 0) +
        '<input id="mainAdminTermCustom" class="text-input hidden" type="number" min="1" max="3650" placeholder="自定义天数（1–3650）" />' +
        '<button type="button" class="primary-btn" id="btnSetMainAdminTerm">保存任期</button></div></div>' +
        '<p class="hint" id="mainAdminTermHint">可设置整个应用主管理员的任期；选择「长期有效」则不设到期时间。</p></div>';
      var grantsHtml = state.subAdminGrants.length ? '<table class="admin-table"><thead><tr><th>成员 ID</th><th>昵称</th><th>已授予权限</th><th>任期</th><th>备注</th><th>操作</th></tr></thead><tbody>' +
        state.subAdminGrants.map(function (g) {
          var m = memberById(g.user_id);
          var labels = (g.permissions || []).map(function (k) {
            var d = PERM_DEFS.find(function (x) { return x.key === k; });
            return d ? d.label : k;
          }).join('、');
          return '<tr><td><span class="member-code">' + escapeHtml(m.code || '—') + '</span></td><td>' + escapeHtml(m.name) + '</td>' +
            '<td>' + escapeHtml(labels) + '</td><td>' + termBadgeHtml(g.expires_at || null, g.term_days || 0) +
            (g.revoked_at ? ' <span class="tag-badge banned">已撤销</span>' : '') + '</td>' +
            '<td>' + escapeHtml(g.note || '—') + '</td>' +
            '<td><button type="button" class="hm-action-btn" data-adm="sub-edit" data-id="' + escapeHtml(m.code || '') + '">改权</button>' +
            '<button type="button" class="hm-action-btn danger" data-adm="sub-revoke" data-id="' + escapeHtml(m.code || '') + '">撤销</button></td></tr>';
        }).join('') + '</tbody></table>' : '<div class="admin-empty">尚未任命副管理员</div>';
      body.innerHTML = mainTermHtml +
        '<div class="shop-header" style="margin-top:14px"><p class="settings-lead" style="margin:0">副管理员仅拥有你勾选的权限，可单独设置任期；其所有变动都会写入「审计日志」。</p>' +
        '<button type="button" class="primary-btn" id="btnAddSubAdmin">任命副管理员</button></div>' +
        '<div class="settings-block" style="margin-top:14px"><div class="settings-block-head"><span>副管理员列表（' + state.subAdminGrants.length + '）</span></div>' + grantsHtml + '</div>';
      var addBtn = $('btnAddSubAdmin');
      if (addBtn) addBtn.addEventListener('click', function () { openSubAdminModal(); });
      var mainTermSel = $('mainAdminTermDays'), mainTermCustom = $('mainAdminTermCustom');
      if (mainTermSel && mainTermCustom) {
        mainTermSel.addEventListener('change', function () { toggleTermCustom(mainTermSel, mainTermCustom); });
      }
      var setMainBtn = $('btnSetMainAdminTerm');
      if (setMainBtn) setMainBtn.addEventListener('click', function () {
        var days = readTermDays('mainAdminTermDays', 'mainAdminTermCustom');
        if (days < 0) { $('mainAdminTermHint').textContent = '请输入 1–3650 之间的自定义天数'; return; }
        api('/rest/v1/rpc/set_main_admin_term', {
          method: 'POST', headers: cloudHeaders(), body: JSON.stringify({ p_days: days })
        }).then(function () {
          state.currentUser.adminTermStart = new Date().toISOString();
          state.currentUser.adminTermEnd = days ? new Date(Date.now() + days * 86400000).toISOString() : null;
          showToast('主管理员任期已更新', days ? ('任期 ' + days + ' 天，至 ' + formatDateShort(state.currentUser.adminTermEnd)) : '已设为长期有效');
          renderAdmin();
        }).catch(function (err) { $('mainAdminTermHint').textContent = '保存失败：' + err.message; });
      });
      bindAdminTable(body);
    } else if (tab === 'teams') {
      var codesHtml = state.teamCodes.length ? '<table class="admin-table"><thead><tr><th>申请编号</th><th>备注</th><th>有效期</th><th>状态</th><th>发放时间</th></tr></thead><tbody>' +
        state.teamCodes.map(function (c) {
          return '<tr><td><span class="member-code">' + escapeHtml(c.code) + '</span></td><td>' + escapeHtml(c.note || '—') + '</td>' +
            '<td>' + formatDateShort(c.expires_at) + '</td>' +
            '<td>' + (c.revoked_at ? '<span class="tag-badge banned">已撤回</span>' : c.used_by ? '<span class="tag-badge admin">已使用</span>' : '<span class="tag-badge">未使用</span>') + '</td>' +
            '<td>' + formatDateShort(c.created_at) + '</td></tr>';
        }).join('') + '</tbody></table>' : '<div class="admin-empty">尚未发放申请编号</div>';
      var pendTeams = state.teams.filter(function (t) { return t.status === 'pending' || t.status === 'on_hold' || t.status === 'approved'; });
      var doneTeams = state.teams.filter(function (t) { return ['pending', 'on_hold', 'approved'].indexOf(t.status) < 0; });
      var teamRows = function (list, actionable) {
        return list.length ? '<table class="admin-table team-admin-table"><thead><tr><th>团队 / 头像</th><th>申请人</th><th>详细信息</th><th>审批时间段</th><th>状态与编号</th><th>操作</th></tr></thead><tbody>' +
          list.map(function (t) {
            var owner = memberById(t.ownerId);
            var detail = '<div class="team-admin-detail">' +
              '<div>简介：' + escapeHtml((t.description || '—').slice(0, 60)) + '</div>' +
              '<div>联系：' + escapeHtml(t.contact || '—') + ' · 用途：' + escapeHtml((t.purpose || '—').slice(0, 30)) + ' · 规模：' + escapeHtml(t.scale || '—') + '</div>' +
              '<div>期望任期：' + (t.termDays ? t.termDays + ' 天' : '长期') +
              (t.avatarUrl ? ' · 已上传头像' : '') + (t.bannerUrl ? ' · 已上传背景' : '') + '</div></div>';
            var deadline = t.status === 'approved' ? t.codeExpiresAt : t.reviewDeadline;
            var left = daysLeft(deadline);
            var windowHtml = deadline
              ? formatDateShort(deadline) + (left != null ? '<br><small class="' + (left <= 7 ? 'danger-text' : 'muted') + '">' + (left > 0 ? '剩 ' + left + ' 天' : '已过期') + '</small>' : '')
              : '—';
            return '<tr><td>' + teamAvatarHtml(t, 'team-avatar-mini') + ' <strong>' + escapeHtml(t.name) + '</strong></td>' +
              '<td>' + escapeHtml(owner.name) + '<br><small class="member-code">' + escapeHtml(owner.code || '') + '</small>' +
              (visibleEmail(owner) ? '<br><small class="muted">' + escapeHtml(visibleEmail(owner)) + '</small>' : '') + '</td>' +
              '<td>' + detail + '</td><td>' + windowHtml + '</td>' +
              '<td>' + teamStatusHtml(t) + (t.code ? '<br><small class="team-code-text">' + escapeHtml(t.code) + '</small>' : '') +
              (t.badgeTitle ? '<br><small class="muted">' + escapeHtml(t.badgeTitle) + '</small>' : '') + '</td>' +
              '<td><button type="button" class="hm-action-btn' + (actionable ? '' : ' mini') + '" data-adm="team-review" data-id="' + escapeHtml(t.id) + '">' +
              (actionable ? '审批 / 处理' : '查看详情') + '</button></td></tr>';
          }).join('') + '</tbody></table>' : '<div class="admin-empty">暂无' + (actionable ? '待处理' : '历史') + '团队</div>';
      };
      body.innerHTML = '<div class="settings-block"><div class="settings-block-head"><span>提前发放团队申请编号</span></div>' +
        '<div class="inline-input"><input type="text" id="newTeamCode" class="text-input" maxlength="24" placeholder="例如 TF-2026-0001" />' +
        '<input type="text" id="newTeamCodeTarget" class="text-input" maxlength="6" placeholder="指定成员 ID（选填，如 A0010）" />' +
        '<input type="text" id="newTeamCodeNote" class="text-input" placeholder="备注（选填）" />' +
        '<select id="newTeamCodeDays" class="text-input" style="max-width:120px"><option value="7">7 天有效</option><option value="30" selected>30 天有效</option><option value="90">90 天有效</option><option value="0">长期有效</option></select>' +
        '<button type="button" class="primary-btn" id="btnIssueTeamCode">发放编号</button></div>' +
        '<p class="hint" id="teamCodeHint">可提前发放给指定成员；正式审批通过后，系统会另行把专属编号以消息与强提醒发给申请人，凭编号才创建团队。</p></div>' +
        '<div class="settings-block" style="margin-top:14px"><div class="settings-block-head"><span>待审批 / 待定 / 待凭编号创建（' + pendTeams.length + '）</span></div>' + teamRows(pendTeams, true) + '</div>' +
        '<div class="settings-block" style="margin-top:14px"><div class="settings-block-head"><span>编号记录</span></div>' + codesHtml + '</div>' +
        '<div class="settings-block" style="margin-top:14px"><div class="settings-block-head"><span>已生效与历史记录</span></div>' + teamRows(doneTeams, false) + '</div>';
      var issueBtn = $('btnIssueTeamCode');
      if (issueBtn) issueBtn.addEventListener('click', function () {
        var code = $('newTeamCode').value.trim().toUpperCase();
        var target = $('newTeamCodeTarget').value.trim().toUpperCase();
        var note = $('newTeamCodeNote').value.trim();
        var days = parseInt($('newTeamCodeDays').value, 10) || 0;
        if (!code) { $('teamCodeHint').textContent = '请填写申请编号'; return; }
        api('/rest/v1/rpc/issue_team_application_code', {
          method: 'POST', headers: cloudHeaders(), body: JSON.stringify({ p_code: code, p_note: note, p_target_code: target, p_expires_days: days })
        }).then(function (c) {
          state.teamCodes.unshift({ code: c, note: note + (target ? ' → ' + target : ''), used_by: null,
            expires_at: days ? new Date(Date.now() + days * 86400000).toISOString() : null, created_at: new Date().toISOString() });
          showToast('申请编号已发放', c + (target ? '，已通知 ' + target : ''));
          renderAdmin();
        }).catch(function (err) { $('teamCodeHint').textContent = '发放失败：' + err.message; });
      });
      bindAdminTable(body);
    } else if (tab === 'feedbacks') {
      renderFeedbackConsole(body);
    } else if (tab === 'overview') {
      var msgCount = Object.keys(state.messages).reduce(function (s, k) { return s + (state.messages[k] || []).length; }, 0);
      var bannedCount = state.members.filter(function (m) { return m.banned; }).length;
      var groupCount = state.conversations.filter(function (c) { return c.type === 'group'; }).length;
      body.innerHTML = '<div class="admin-stats">' +
        '<div class="admin-stat"><strong>' + state.members.length + '</strong><span>注册用户</span></div>' +
        '<div class="admin-stat"><strong>' + groupCount + '</strong><span>群聊数量</span></div>' +
        '<div class="admin-stat"><strong>' + msgCount + '</strong><span>消息总数</span></div>' +
        '<div class="admin-stat"><strong>' + bannedCount + '</strong><span>封禁账号</span></div></div>' +
        '<div class="settings-block" style="margin-top:16px"><div class="settings-block-head"><span>权限说明</span></div>' +
        '<p class="settings-lead">主管理员可任命副管理员并授予细粒度权限，所有变动均写入「审计日志」供主管理员随时核对；密码由认证服务托管，前后台均不保存或展示密码。普通成员看不到此入口。</p></div>';
    } else if (tab === 'users') {
      var rows = state.members.map(function (m) {
        var banCls = m.banned ? ' tag-badge banned' : '';
        var roleCls = m.role === 'admin' ? ' tag-badge admin' : '';
        return '<tr><td><span class="member-code">' + escapeHtml(m.code || '—') + '</span></td><td>' + escapeHtml(m.name) + '</td><td>' + escapeHtml(emailText(m)) + '</td>' +
          '<td><span class="tag-badge' + roleCls + '">' + (m.role === 'admin' ? '管理员' : '成员') + '</span>' +
          (m.banned ? ' <span class="tag-badge' + banCls + '">已封禁</span>' : '') + '</td>' +
          '<td>' + (m.coins || 0) + '</td><td>' + escapeHtml(m.createdAt || '—') + '</td><td>' + escapeHtml(m.lastLogin || '—') + '</td>' +
          '<td>' + (can('user.coins') ? '<button type="button" class="link-btn" data-adm="coin" data-id="' + escapeHtml(m.id) + '">调整金币</button>' : '') +
          (can('user.ban') ? '<button type="button" class="link-btn" data-adm="ban" data-id="' + escapeHtml(m.id) + '">' + (m.banned ? '解封' : '封禁') + '</button>' : '') +
          (isAdmin() && m.id !== state.currentUser.id ? '<button type="button" class="link-btn" data-adm="role" data-id="' + escapeHtml(m.id) + '">' + (m.role === 'admin' ? '取消管理员' : '设为管理员') + '</button>' : '') +
          '</td></tr>';
      }).join('');
      body.innerHTML = '<table class="admin-table"><thead><tr><th>ID</th><th>昵称</th><th>注册邮箱</th><th>状态</th><th>金币</th><th>注册时间</th><th>最后登录</th><th>操作</th></tr></thead><tbody>' + (rows || '<tr><td colspan="8">暂无用户</td></tr>') + '</tbody></table>';
      bindAdminTable(body);
    } else if (tab === 'groups') {
      var groups = state.conversations.filter(function (c) { return c.type === 'group'; });
      body.innerHTML = groups.length ? '<table class="admin-table"><thead><tr><th>群名称</th><th>人数</th><th>群主</th><th>公告</th><th>操作</th></tr></thead><tbody>' +
        groups.map(function (c) {
          return '<tr><td>' + escapeHtml(convDisplayName(c)) + '</td><td>' + c.memberIds.length + '</td><td>' + escapeHtml(memberById(c.ownerId).name) + '</td>' +
            '<td>' + escapeHtml(announcementPlainOf(c.announcement || '').slice(0, 40) || '—') + '</td>' +
            '<td><button type="button" class="link-btn" data-adm="mute" data-id="' + escapeHtml(c.id) + '">' + (c.slowMode ? '关闭慢速' : '开启慢速') + '</button>' +
            '<button type="button" class="link-btn" data-adm="dissolve" data-id="' + escapeHtml(c.id) + '">解散群</button></td></tr>';
        }).join('') + '</tbody></table>' : '<div class="admin-empty">暂无群聊</div>';
      bindAdminTable(body);
    } else if (tab === 'prices') {
      var groups = [
        { title: '礼物', items: SHOP_ITEMS.filter(function (x) { return x.cat === 'gift'; }) },
        { title: '红包封面', items: SHOP_ITEMS.filter(function (x) { return x.cat === 'packet'; }) },
        { title: '庆祝道具（单人消耗金币）', items: CELEBRATIONS },
        { title: '聊天背景', items: CHAT_BACKGROUNDS }
      ];
      body.innerHTML = '<p class="settings-lead">修改后点击「保存全部价格」即时生效，所有成员打开商场与庆祝面板时会同步新价格。</p>' +
        groups.map(function (g) {
          return '<div class="settings-block"><div class="settings-block-head"><span>' + escapeHtml(g.title) + '</span></div>' +
            '<table class="admin-table"><thead><tr><th>商品</th><th>当前价格（金币）</th></tr></thead><tbody>' +
            g.items.map(function (it) {
              var cur = it.price !== undefined ? it.price : it.cost;
              return '<tr><td>' + escapeHtml(it.name) + '</td><td><input type="number" class="mini-input" min="0" max="99999" step="1" data-price-item="' + escapeHtml(it.id) + '" value="' + cur + '" /></td></tr>';
            }).join('') + '</tbody></table></div>';
        }).join('') +
        '<div class="settings-actions" style="margin-top:14px"><button type="button" class="primary-btn" id="btnSaveShopPrices">保存全部价格</button></div>';
      var savePrices = $('btnSaveShopPrices');
      if (savePrices) savePrices.addEventListener('click', function () {
        var changed = [];
        Array.prototype.forEach.call(body.querySelectorAll('[data-price-item]'), function (inp) {
          var id = inp.getAttribute('data-price-item');
          var val = Math.max(0, Math.min(99999, Math.round(Number(inp.value) || 0)));
          inp.value = String(val);
          if (state.shopPrices[id] !== val) {
            state.shopPrices[id] = val;
            changed.push({ item_id: id, price: val });
          }
        });
        applyShopPrices();
        changed.forEach(function (row) {
          if (isCloud) cloudUpsert('shop_prices', row).catch(function () {});
        });
        if (changed.length) adminLog('调整商城价格', changed.length + ' 项商品已更新');
         renderShop(); renderAdmin();
        showToast('商城价格已更新', changed.length ? ('已同步 ' + changed.length + ' 项商品价格') : '价格未发生变化');
      });
    } else if (tab === 'assistant') {
      renderAssistantDesk(body);
    } else if (tab === 'ccw') {
      var pending = state.ccwVerifications.filter(function (v) { return v.status === 'pending'; });
      var done = state.ccwVerifications.filter(function (v) { return v.status !== 'pending'; });
      var pendHtml = pending.length ? '<table class="admin-table"><thead><tr><th>成员</th><th>共创 ID</th><th>申报投币</th><th>凭据 / 时间</th><th>操作</th></tr></thead><tbody>' +
        pending.map(function (v) {
          var m = state.members.find(function (x) { return x.id === v.userId; }) || { name: '成员', email: '' };
          var bind = state.ccwBindings[v.userId];
          return '<tr><td>' + escapeHtml(m.name) + (visibleEmail(m) ? '<br><small class="muted">' + escapeHtml(visibleEmail(m)) + '</small>' : '') + '</td>' +
            '<td>' + escapeHtml(v.ccwUid) + (bind ? '<br><small class="muted">已核准 ' + bind.verified_donated + '</small>' : '') + '</td>' +
            '<td>' + v.claimed + '</td>' +
            '<td>' + escapeHtml(v.note || '—') + '<br><small class="muted">' + escapeHtml(v.time) + '</small></td>' +
            '<td><button type="button" class="link-btn" data-adm="approve-ccw" data-id="' + escapeHtml(v.id) + '">按榜单核准 1:1</button>' +
            '<button type="button" class="link-btn" data-adm="reject-ccw" data-id="' + escapeHtml(v.id) + '">驳回</button></td></tr>';
        }).join('') + '</tbody></table>' : '<div class="admin-empty">暂无待核验申请</div>';
      var doneHtml = done.length ? '<div class="settings-block" style="margin-top:14px"><div class="settings-block-head"><span>历史核验</span></div>' +
        done.slice(0, 30).map(function (v) {
          var m = state.members.find(function (x) { return x.id === v.userId; }) || { name: '成员' };
          return '<div class="ledger-row"><span>' + escapeHtml(m.name) + ' · 共创 ' + escapeHtml(v.ccwUid) + ' · 核准 ' + v.approved + ' 币 <span class="muted">' + escapeHtml(v.time) + '</span></span><span class="tag-badge">' + (v.status === 'approved' ? '已入账' : '已驳回') + '</span></div>';
        }).join('') + '</div>' : '';
      body.innerHTML = '<p class="settings-lead">充值作品：<a href="' + CCW_DONATE_URL + '" target="_blank" rel="noopener">共创世界作品 ' + CCW_WORK_OID + '</a>。成员绑定共创账号后，服务端自动代查作品投币榜并 1:1 补差额入账，无需人工审批；下方仅保留自动检测不可用时的手动申报与历史记录，同一共创账号不可换绑重复领币。</p>' +
        '<div class="settings-block"><div class="settings-block-head"><span>待核验申请（' + pending.length + '）</span></div>' + pendHtml + '</div>' + doneHtml;
      bindAdminTable(body);
    } else if (tab === 'reports') {
      renderReportConsole(body);
    } else if (tab === 'bans') {
      var bansHtml = state.bans.length ? '<table class="admin-table"><thead><tr><th>成员</th><th>封禁原因</th><th>时间</th><th>状态</th></tr></thead><tbody>' +
        state.bans.map(function (b) {
          var bm = memberById(b.userId);
          var bMail = bm ? visibleEmail(bm) : (b.email || '');
          return '<tr><td>' + escapeHtml(b.name) + (bMail ? '<br><small class="muted">' + escapeHtml(bMail) + '</small>' : '') + '</td>' +
            '<td>' + escapeHtml(b.reason || '违规封禁') + '</td><td>' + escapeHtml(b.time || '—') + '</td>' +
            '<td><span class="tag-badge banned">封禁记录</span></td></tr>';
        }).join('') + '</tbody></table>' : '<div class="admin-empty">暂无封禁记录</div>';
      body.innerHTML = '<div class="settings-block"><div class="settings-block-head"><span>封禁记录（' + state.bans.length + '）</span></div>' + bansHtml + '</div>' +
        '<p class="hint">封禁操作也可在「举报审批」中对违规消息对应的账号执行，所有记录都会留存在此。</p>';
      bindAdminTable(body);
    } else {
      var logs = isAdmin() || can('audit.view')
        ? state.auditLogs
        : state.auditLogs.filter(function (l) { return l.adminId === (state.currentUser && state.currentUser.id); });
      body.innerHTML = '<p class="settings-lead">主管理员可查看全部副管理员的操作日志；副管理员默认仅查看自己的操作，除非获授「查看全部日志」权限。</p>' +
        (logs.length ? '<table class="admin-table"><thead><tr><th>时间</th><th>操作者</th><th>身份</th><th>操作</th><th>详情</th></tr></thead><tbody>' +
        logs.map(function (l) {
          return '<tr><td>' + escapeHtml(l.time) + '</td><td>' + escapeHtml(l.admin || '管理员') + (l.actorCode ? ' (' + escapeHtml(l.actorCode) + ')' : '') + '</td>' +
            '<td>' + (l.actorRole === 'sub_admin' ? '<span class="tag-badge">副管理员</span>' : '<span class="tag-badge admin">主管理员</span>') + '</td>' +
            '<td>' + escapeHtml(l.action) + '</td><td>' + escapeHtml(l.detail) + '</td></tr>';
        }).join('') + '</tbody></table>' : '<div class="admin-empty">暂无审计日志</div>');
    }
  }
  function bindAdminTable(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-adm]'), function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-adm');
        var id = btn.getAttribute('data-id');
        var need = { coin: 'user.coins', ban: 'user.ban', mute: 'group.manage', dissolve: 'group.manage',
          'approve-ccw': 'ccw.approve', 'reject-ccw': 'ccw.approve',
          resolve: 'report.handle', 'r-delete': 'report.handle', 'r-warn': 'report.handle', 'r-ban': 'report.handle',
          'fb-reply': 'report.handle', 'fb-reply-done': 'report.handle', 'fb-status': 'report.handle',
          'fb-seen': 'report.handle', 'fb-seen-all': 'report.handle',
          'appeal-status': 'report.handle', 'appeal-reply': 'report.handle', 'team-review': 'team.approve',
          'grant-official': 'official.title', 'revoke-official': 'official.title',
          'grant-assistant-official': 'official.title', 'revoke-assistant-official': 'official.title' }[act];
        if (need && !can(need)) { showAlert('提示', '你的副管理员权限中未包含此操作', { tone: 'warn' }); return; }
        var m = state.members.find(function (x) { return x.id === id; });
        var c = state.conversations.find(function (x) { return x.id === id; });
        if (act === 'sub-edit') { openSubAdminModal(id); return; }
        if (act === 'sub-revoke' && isAdmin()) {
          askConfirm('撤销副管理员', '确定撤销成员 ' + id + ' 的副管理员权限？', { tone: 'danger' }).then(function (ok) {
            if (!ok) return;
            api('/rest/v1/rpc/revoke_sub_admin', { method: 'POST', headers: cloudHeaders(), body: JSON.stringify({ p_code: id }) })
              .then(function () {
                state.subAdminGrants = state.subAdminGrants.filter(function (g) { return memberById(g.user_id).code !== id; });
                showToast('已撤销', id + ' 的副管理员权限已撤销');
                renderAdmin();
              }).catch(function (err) { showAlert('操作失败', '撤销失败：' + err.message, { tone: 'danger' }); });
          });
          return;
        }
        if (act === 'team-review') { openTeamApproveModal(id); return; }
        if (act === 'fb-seen-all') { markFeedbackSeen(null); return; }
        if (act === 'fb-seen') { markFeedbackSeen([id]); return; }
        if (act === 'fb-status' || act === 'appeal-status') {
          var fbs = state.feedbacks.find(function (x) { return x.id === id; });
          var sel = root.querySelector('[data-fb-status="' + id + '"]');
          var nextStatus = sel ? sel.value : '';
          if (!fbs || !FEEDBACK_STATUS[nextStatus]) return;
          applyFeedbackUpdate(fbs, nextStatus, fbs.reply || '');
          return;
        }
        if (act === 'fb-reply' || act === 'fb-reply-done' || act === 'appeal-reply') {
          var fb = state.feedbacks.find(function (x) { return x.id === id; });
          var replyInput = root.querySelector('[data-fb-reply="' + id + '"]');
          var reply = replyInput ? replyInput.value.trim() : '';
          if (!fb) return;
          if (!reply) { showAlert('提示', '请填写受理回复', { tone: 'warn' }); return; }
          if (replyInput) replyInput.value = '';
          var targetStatus = act === 'fb-reply-done' ? 'resolved' : (act === 'appeal-reply' ? 'resolved' : (fb.status === 'open' ? 'processing' : fb.status));
          applyFeedbackUpdate(fb, targetStatus, reply);
          return;
        }
        if (act === 'coin') {
          state.adminTarget = id;
          $('adminCoinTarget').textContent = m ? (m.name + (visibleEmail(m) ? '（' + visibleEmail(m) + '）' : '') + ' · 当前 ' + (m.coins || 0) + ' 金币') : '';
          $('adminCoinDelta').value = ''; $('adminCoinReason').value = '';
          $('adminCoinModal').classList.remove('hidden');
        } else if (act === 'grant-assistant-official' || act === 'revoke-assistant-official') {
          var grantAsst = act === 'grant-assistant-official';
          callRpc('admin_set_official_title', { p_subject: 'assistant', p_grant: grantAsst }, '', '', function () {
            state.assistantOfficial = grantAsst;
            renderAdmin(); renderChat(); updateBadges();
            showToast(grantAsst ? '已授予「官方」' : '已撤销「官方」', ASSISTANT_NAME);
          });
        } else if (act === 'grant-official' || act === 'revoke-official') {
          var grantMem = act === 'grant-official';
          callRpc('admin_set_official_title', { p_subject: id, p_grant: grantMem }, '', '', function () {
            var target = memberByKey(id);
            if (target) target.title = grantMem ? '官方' : '';
            if (state.currentUser && (state.currentUser.code === id || state.currentUser.email === id || state.currentUser.id === id)) {
              state.currentUser.title = grantMem ? '官方' : '';
            }
            renderAdmin(); renderSettingsPane(); renderChat(); updateBadges();
            showToast(grantMem ? '已授予「官方」头衔' : '已撤销「官方」头衔', target ? target.name : id);
          });
        } else if (act === 'clear-all-teams') {
          if (!isAdmin()) { showAlert('提示', '仅主管理员可清空所有团队', { tone: 'warn' }); return; }
          askConfirm('清空所有团队', '将删除全部团队、申请编号与团队通知，并清理所有人因团队产生的头衔。此操作不可撤销，确定继续？', { tone: 'danger' }).then(function (ok) {
            if (!ok) return;
            callRpc('admin_clear_all_teams', {}, '', '', function (res) {
              state.teams = []; state.teamMembers = []; state.teamCodes = [];
              state.members.forEach(function (x) { x.title = ''; });
              state.currentUser.title = '';
              state.notifications = state.notifications.filter(function (n) { return n.type !== 'team'; });
              renderAdmin(); renderTeams(); renderSettingsPane(); renderChat(); renderConversations(); updateBadges();
              showToast('团队已清空', '已删除 ' + ((res && res.teams) || 0) + ' 个团队，并清理全部团队头衔');
            });
          });
        } else if (act === 'approve-ccw') {
          var v0 = state.ccwVerifications.find(function (x) { return x.id === id; });
          if (!v0) return;
          var mm = state.members.find(function (x) { return x.id === v0.userId; });
          state.ccwApproveTarget = v0.id;
          $('ccwApproveTarget').textContent = (mm ? (mm.name + (visibleEmail(mm) ? '（' + visibleEmail(mm) + '）' : '')) : '成员') + ' · 共创 ID ' + v0.ccwUid + ' · 申报 ' + v0.claimed + ' 币';
          $('ccwApproveAmount').value = String(v0.claimed);
          $('ccwApproveNote').value = '';
          $('ccwApproveModal').classList.remove('hidden');
        } else if (act === 'reject-ccw') {
          var v1 = state.ccwVerifications.find(function (x) { return x.id === id; });
          if (v1) {
            v1.status = 'rejected';
            if (isCloud) api('/rest/v1/ccw_donation_verifications?id=eq.' + encodeURIComponent(id), {
              method: 'PATCH', headers: cloudHeaders(),
              body: JSON.stringify({ status: 'rejected', reviewed_at: new Date().toISOString() })
            }).catch(function () {});
            adminLog('驳回投币核验', v1.ccwUid + ' · ' + v1.claimed + ' 币');
            renderAdmin();
          }
        } else if (act === 'ban' && m) {
          var nextBanned = !m.banned;
          var banNote = nextBanned ? '管理员手动封禁' : '管理员手动解封';
          api('/rest/v1/rpc/admin_ban_member', { method: 'POST', headers: cloudHeaders(),
            body: JSON.stringify({ p_user_id: m.id, p_banned: nextBanned, p_reason: banNote }) })
            .then(function () {
              m.banned = nextBanned;
              if (nextBanned) state.bans.unshift({ id: uid(), userId: m.id, name: m.name, email: visibleEmail(m), reason: banNote, time: nowLabel() });
              adminLog(nextBanned ? '封禁账号' : '解封账号', visibleEmail(m) || m.name);
              showToast(nextBanned ? '已封禁账号' : '已解封账号', m.name + (nextBanned ? ' · 对方登录后即显示封禁说明与申诉入口' : ''));
              renderAdmin(); scheduleRefresh();
            }).catch(function (err) { showAlert('操作失败', err.message, { tone: 'danger' }); });
        } else if (act === 'role' && m) {
          var nextRole = m.role === 'admin' ? 'member' : 'admin';
          api('/rest/v1/rpc/admin_set_member_role', {
            method: 'POST', headers: cloudHeaders(),
            body: JSON.stringify({ p_user_id: m.id, p_role: nextRole })
          }).then(function () {
            m.role = nextRole;
            state.auditLogs.unshift({ id: uid(), action: '调整角色',
              detail: (visibleEmail(m) || m.name) + ' → ' + nextRole, time: nowLabel(),
              admin: state.currentUser ? state.currentUser.name : '', adminId: state.currentUser && state.currentUser.id,
              actorRole: 'owner', actorCode: (state.currentUser && state.currentUser.code) || '' });
            state.auditLogs = state.auditLogs.slice(0, 100);
            renderAdmin();
            showToast('角色已更新', m.name + ' 现为' + (nextRole === 'admin' ? '管理员' : '普通成员'));
          }).catch(function (err) {
            showAlert('设置管理员失败', String(err && err.message || err), { tone: 'danger' });
            scheduleRefresh();
          });
        } else if (act === 'mute' && c) {
          c.slowMode = !c.slowMode;
          if (isCloud) cloudUpsert('conversations', { id: c.id, slow_mode: !!c.slowMode }).catch(function () {});
          adminLog('群聊慢速模式', convDisplayName(c) + ' → ' + (c.slowMode ? '开启' : '关闭'));
           renderAdmin();
        } else if (act === 'dissolve' && c) {
          askConfirm('解散群聊', '确定解散「' + convDisplayName(c) + '」？该操作不可撤销。', { tone: 'danger' }).then(function (ok) {
            if (!ok) return;
            state.conversations = state.conversations.filter(function (x) { return x.id !== c.id; });
            if (state.activeConv === c.id) state.activeConv = null;
            if (isCloud) api('/rest/v1/conversations?id=eq.' + encodeURIComponent(c.id), { method: 'DELETE', headers: cloudHeaders() }).catch(function () {});
            adminLog('解散群聊', convDisplayName(c));
            renderConversations(); renderChat(); renderAdmin();
          });
        } else if (act === 'resolve') {
          var rep0 = state.reports.find(function (r) { return r.id === id; });
          var note0 = root.querySelector('#reportReviewNote');
          var review0 = note0 ? note0.value.trim() : '';
          if (rep0) finishReportCase(rep0, 'resolve', review0);
          adminLog('忽略举报', (rep0 ? (rep0.reason + ' · ' + rep0.targetName) : id) + (review0 ? ' · 说明：' + review0 : ''));
          showToast('举报已忽略', '处置结果已通知举报人');
           renderAdmin(); updateBadges();
        } else if (act === 'r-delete' || act === 'r-warn' || act === 'r-ban') {
          var rep = state.reports.find(function (r) { return r.id === id; });
          if (!rep) return;
          var noteEl = root.querySelector('#reportReviewNote');
          var reviewNote = noteEl ? noteEl.value.trim() : '';
          var target = memberById(resolveReportTargetId(rep));
          if (act === 'r-delete') {
            var list = state.messages[rep.convId] || [];
            var msg = list.find(function (x) { return x.id === rep.msgId; });
            if (msg) {
              msg.kind = 'system';
              msg.text = '该消息因违规已被管理员删除';
              msg.meta = { system_event: 'message.removed_by_admin' };
              msg.reactions = {};
              persistMessageUpdate({ id: rep.convId }, msg);
            }
            adminLog('删除违规消息', rep.reason + ' · ' + rep.targetName + (reviewNote ? ' · 说明：' + reviewNote : ''));
          } else if (act === 'r-warn') {
            if (!target) { showAlert('无法警告', '未找到被举报成员，请刷新后再试', { tone: 'warn' }); return; }
            api('/rest/v1/rpc/admin_warn_member', { method: 'POST', headers: cloudHeaders(),
              body: JSON.stringify({ p_user_id: target.id, p_reason: rep.reason || '违规内容', p_note: reviewNote || '' }) })
              .then(function () {
                adminLog('警告用户', rep.targetName + ' · ' + rep.reason + (reviewNote ? ' · 说明：' + reviewNote : ''));
                showToast('警告已发送', target.name + ' 已收到管理员警告');
                scheduleRefresh();
              }).catch(function (err) { showAlert('操作失败', err.message, { tone: 'danger' }); });
          } else if (act === 'r-ban') {
            if (!target) { showAlert('无法封禁', '未找到被举报成员，请刷新后再试', { tone: 'warn' }); return; }
            var banReason = '举报成立：' + (rep.reason || '违规内容') + (reviewNote ? ' · ' + reviewNote : '');
            api('/rest/v1/rpc/admin_ban_member', { method: 'POST', headers: cloudHeaders(),
              body: JSON.stringify({ p_user_id: target.id, p_banned: true, p_reason: banReason }) })
              .then(function () {
                target.banned = true;
                state.bans.unshift({ id: uid(), userId: target.id, name: target.name, email: visibleEmail(target), reason: banReason, time: nowLabel() });
                adminLog('封禁账号', (visibleEmail(target) || target.name) + ' · ' + banReason);
                showToast('账号已封禁', target.name + ' 登录后即显示封禁说明与申诉入口');
                scheduleRefresh();
              }).catch(function (err) { showAlert('操作失败', err.message, { tone: 'danger' }); });
          }
          finishReportCase(rep, act, reviewNote);
          showToast('举报已处置', rep.resolution + ' · 结果已通知举报人');
           renderAdmin(); updateBadges(); renderChat(); renderConversations();
        }
      });
    });
  }
  $('subAdminTermDays').addEventListener('change', function () {
    toggleTermCustom($('subAdminTermDays'), $('subAdminTermCustom'));
  });
  function openSubAdminModal(code) {
    if (!isAdmin()) return;
    var grant = code ? state.subAdminGrants.find(function (g) { return (memberById(g.user_id).code || '') === code; }) : null;
    $('subAdminCode').value = code || '';
    $('subAdminNote').value = grant ? (grant.note || '') : '';
    $('subAdminHint').textContent = '任期到期后，对方的管理员权限会自动失效，并由审计日志记录。';
    var preset = ['0', '30', '90', '180', '365', '730'];
    var term = grant && grant.term_days != null ? String(grant.term_days) : '365';
    $('subAdminTermDays').value = preset.indexOf(term) >= 0 ? term : 'custom';
    $('subAdminTermCustom').value = preset.indexOf(term) >= 0 || !grant ? '' : term;
    toggleTermCustom($('subAdminTermDays'), $('subAdminTermCustom'));
    var selected = grant ? (grant.permissions || []) : [];
    $('subAdminPermList').innerHTML = PERM_DEFS.map(function (d) {
      return '<label class="check-item"><input type="checkbox" data-sub-perm="' + d.key + '"' + (selected.indexOf(d.key) >= 0 ? ' checked' : '') + ' />' +
        '<span><strong>' + d.label + '</strong><small class="muted">' + d.desc + '</small></span></label>';
    }).join('');
    $('subAdminModal').classList.remove('hidden');
  }
  $('btnCancelSubAdmin').addEventListener('click', function () { $('subAdminModal').classList.add('hidden'); });
  $('btnConfirmSubAdmin').addEventListener('click', function () {
    var code = $('subAdminCode').value.trim().toUpperCase();
    var note = $('subAdminNote').value.trim();
    var termDays = readTermDays('subAdminTermDays', 'subAdminTermCustom');
    if (!/^[A-Z][0-9]{4}$/.test(code)) { $('subAdminHint').textContent = '请输入有效的成员 ID（如 A0010）。'; return; }
    if (termDays < 0) { $('subAdminHint').textContent = '请输入 1–3650 之间的自定义任期天数。'; return; }
    var perms = [];
    Array.prototype.forEach.call($('subAdminPermList').querySelectorAll('[data-sub-perm]'), function (cbx) {
      if (cbx.checked) perms.push(cbx.getAttribute('data-sub-perm'));
    });
    if (!perms.length) { $('subAdminHint').textContent = '请至少勾选一项权限。'; return; }
    api('/rest/v1/rpc/grant_sub_admin', {
      method: 'POST', headers: cloudHeaders(),
      body: JSON.stringify({ p_code: code, p_permissions: perms, p_note: note, p_term_days: termDays })
    }).then(function () {
      var target = state.members.find(function (x) { return x.code === code; });
      state.subAdminGrants = state.subAdminGrants.filter(function (g) { return g.user_id !== (target && target.id); });
      state.subAdminGrants.push({ user_id: target ? target.id : '', permissions: perms, note: note, term_days: termDays,
        expires_at: termDays ? new Date(Date.now() + termDays * 86400000).toISOString() : null });
      $('subAdminModal').classList.add('hidden');
      showToast('任命成功', '已通知 ' + code + '，任期 ' + (termDays ? termDays + ' 天' : '长期有效') + '，操作将记入审计日志');
      renderAdmin();
    }).catch(function (err) { $('subAdminHint').textContent = '任命失败：' + err.message; });
  });
  Array.prototype.forEach.call(document.querySelectorAll('#adminCoinModes [data-coin-mode]'), function (chip) {
    chip.addEventListener('click', function () {
      state.coinMode = chip.getAttribute('data-coin-mode');
      Array.prototype.forEach.call(document.querySelectorAll('#adminCoinModes [data-coin-mode]'), function (c) { c.classList.toggle('active', c === chip); });
      $('adminCoinDeltaLabel').textContent = state.coinMode === 'set' ? '目标金币数额（精确到任意整数）' : '增减数量（可为负数）';
      $('adminCoinDelta').placeholder = state.coinMode === 'set' ? '例如 1000 或 0' : '例如 200 或 -50';
    });
  });
  $('btnCancelAdminCoin').addEventListener('click', function () { $('adminCoinModal').classList.add('hidden'); });
  $('btnConfirmAdminCoin').addEventListener('click', function () {
    var value = parseInt($('adminCoinDelta').value, 10);
    if (isNaN(value)) { showAlert('提示', '请输入有效的金币数额', { tone: 'warn' }); return; }
    var reason = $('adminCoinReason').value.trim() || '管理员调整';
    var target = state.members.find(function (x) { return x.id === state.adminTarget; });
    if (!target) return;
    var delta = state.coinMode === 'set' ? (Math.max(0, value) - (target.coins || 0)) : value;
    if (!delta) return;
    adjustCoins(target.id, delta, reason);
    adminLog(state.coinMode === 'set' ? '设定金币' : '调整金币',
      (visibleEmail(target) || target.name) + ' ' + (delta > 0 ? '+' : '') + delta + ' → ' + (target.coins || 0) + ' · ' + reason);
    $('adminCoinModal').classList.add('hidden'); renderAdmin();
  });
  /* 共创世界账号绑定：评论口令核验（与 KukeChat 同原理） */
  var ccwBindPollTimer = null, ccwBindPollLeft = 0;
  function stopCcwBindPoll() {
    if (ccwBindPollTimer) { clearInterval(ccwBindPollTimer); ccwBindPollTimer = null; }
    ccwBindPollLeft = 0;
  }
  function openCcwBindModal() {
    stopCcwBindPoll();
    var me = state.currentUser;
    var bind = me && state.ccwBindings && state.ccwBindings[me.id];
    var codeInput = $('ccwBindCode'), status = $('ccwBindStatus');
    var newBtn = $('btnNewCcwCode'), verifyBtn = $('btnVerifyCcwBind');
    if (bind) {
      if (codeInput) codeInput.value = '';
      if (status) status.textContent = '已绑定共创世界账号：' + (bind.ccw_name || '共创账号') + '（' + bind.ccw_uid + '），不可换绑。';
      if (newBtn) newBtn.disabled = true;
      if (verifyBtn) verifyBtn.disabled = true;
    } else {
      if (status) status.textContent = '';
      if (newBtn) newBtn.disabled = false;
      if (verifyBtn) verifyBtn.disabled = false;
      requestCcwBindCode();
    }
    $('ccwBindModal').classList.remove('hidden');
  }
  function requestCcwBindCode() {
    var status = $('ccwBindStatus');
    if (status) status.textContent = '正在生成专属绑定口令…';
    callRpc('create_ccw_bind_challenge', {}, '', '', function (code) {
      if (typeof code !== 'string') { if (status) status.textContent = '获取口令失败：请确认已在 Supabase SQL Editor 执行绑定共创账号相关增量补丁后重试。'; return; }
      var codeInput = $('ccwBindCode');
      if (codeInput) codeInput.value = code;
      if (status) status.textContent = '口令已生成。请打开共创世界作品，在评论区发送包含「' + code + '」的评论，然后点击「核验并绑定」。';
    });
  }
  function verifyCcwBind(manual) {
    var codeInput = $('ccwBindCode'), status = $('ccwBindStatus');
    var code = codeInput ? codeInput.value.trim().toUpperCase() : '';
    if (!/^TF-[A-F0-9]{6}$/.test(code)) { requestCcwBindCode(); return; }
    if ($('ccwBindModal').classList.contains('hidden')) { stopCcwBindPoll(); return; }
    if (status) status.textContent = '正在读取共创世界公开评论核验…';
    fetch('https://community-web.ccw.site/comment/page_by_topic?page=1&perPage=30&sortType=DESC&sortField=createdAt', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sectionType: 'COMMENT', subjectOid: CCW_WORK_OID, subjectType: 'CREATION' })
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      var rows = (j && j.body && j.body.data) || [];
      var hit = rows.find(function (c) {
        var txt = String(c.content || '').toUpperCase();
        var ts = Number(c.createdAt || 0);
        return txt.indexOf(code) >= 0 && (!ts || Date.now() - ts < 16 * 60000);
      });
      if (!hit || !hit.commenter || !hit.commenter.accountOid) {
        if (manual && status) status.textContent = '暂未匹配到含该口令的公开评论。评论可能仍在审核，请稍候（系统将每 8 秒自动重试）。';
        return;
      }
      var oid = String(hit.commenter.accountOid).toLowerCase();
      var name = hit.commenter.name || '';
      stopCcwBindPoll();
      callRpc('bind_ccw_account', { p_code: code, p_ccw_uid: oid, p_ccw_name: name }, '绑定成功', '已绑定共创世界账号 ' + name, function (b) {
        var me = state.currentUser;
        if (b && me) state.ccwBindings[me.id] = b;
        $('ccwBindModal').classList.add('hidden');
        renderSettingsPane();
        autoSyncCcwDonation({ silent: true });
      });
    }).catch(function (err) {
      if (manual && status) status.textContent = '核验请求失败：' + String(err && err.message || '网络异常') + '，请稍后重试';
      if (!manual) stopCcwBindPoll();
    });
  }
  $('btnBindCcw').addEventListener('click', openCcwBindModal);
  $('btnNewCcwCode').addEventListener('click', function () { requestCcwBindCode(); });
  $('btnCopyCcwCode').addEventListener('click', function () {
    var val = $('ccwBindCode').value.trim();
    if (!val) { showToast('提示', '请先获取绑定口令', { tone: 'warn' }); return; }
    try { navigator.clipboard.writeText(val).then(function () { showToast('已复制', '口令 ' + val); }); }
    catch (e) { showToast('复制失败', '请手动选中口令复制', { tone: 'warn' }); }
  });
  $('btnVerifyCcwBind').addEventListener('click', function () {
    stopCcwBindPoll();
    verifyCcwBind(true);
    ccwBindPollLeft = 15;
    ccwBindPollTimer = setInterval(function () {
      ccwBindPollLeft--;
      if (ccwBindPollLeft <= 0 || $('ccwBindModal').classList.contains('hidden')) { stopCcwBindPoll(); return; }
      verifyCcwBind(false);
    }, 8000);
  });
  var ccwDonationPollTimer = null, ccwAutoSyncing = false;
  function stopCcwDonationPoll() {
    if (ccwDonationPollTimer) { clearInterval(ccwDonationPollTimer); ccwDonationPollTimer = null; }
  }
  function callCcwSyncFunction() {
    // 只传登录态，榜单查询与金额汇总全部在服务端 Edge Function 完成，前端无法伪造投币数
    return api('/functions/v1/sync-ccw-donation', {
      method: 'POST', headers: cloudHeaders(), body: '{}'
    }).then(function (res) {
      if (!res || res.ok === false) throw new Error((res && res.error) || '服务端代查失败');
      return res;
    });
  }
  function autoSyncCcwDonation(opts) {
    opts = opts || {};
    if (!isCloud || !state.currentUser || ccwAutoSyncing) return Promise.resolve(null);
    var bind = state.ccwBindings && state.ccwBindings[state.currentUser.id];
    if (!bind) {
      if (opts.status) opts.status.textContent = '尚未绑定共创世界账号：请先在「我的信息 → 绑定共创世界账号」完成绑定，再自动检测投币。';
      return Promise.resolve(null);
    }
    ccwAutoSyncing = true;
    if (opts.status) opts.status.textContent = '服务端正在代查共创世界作品投币榜…';
    return callCcwSyncFunction().then(function (res) {
      var granted = Number(res && res.granted || 0);
      var total = Number(res && res.total || 0);
      var detected = Number(res && res.detected !== undefined ? res.detected : total);
      bind.verified_donated = Math.max(Number(bind.verified_donated || 0), total);
      if (granted > 0) {
        var tm = state.members.find(function (x) { return x.id === state.currentUser.id; });
        if (tm) tm.coins = (tm.coins || 0) + granted;
        state.wallet.coins = (state.wallet.coins || 0) + granted;
        state.wallet.ledger.unshift({ id: uid(), delta: granted, reason: 'CCW 作品投币 1:1 服务端核验', time: nowLabel() });
        updateCoinDisplays();
        if (!$('pageShop').classList.contains('hidden')) renderShop();
        showToast('投币已自动入账', '服务端检测到累计投币 ' + detected + ' 币，本次 1:1 入账 ' + granted + ' 金币');
      } else if (!opts.silent) {
        showToast('投币已是最新', '累计已核准 ' + total + ' 币，暂无新增投币');
      }
      if (opts.status) {
        opts.status.textContent = '已绑定共创账号 ' + bind.ccw_uid + ' · 服务端检测到累计投币 ' + detected + ' 币，已全部 1:1 入账' +
          (granted > 0 ? '（本次 +' + granted + ' 金币）' : '') + '。';
      }
      if (!$('pageSettings').classList.contains('hidden')) renderSettingsPane();
      if (isManager() && !$('pageAdmin').classList.contains('hidden')) renderAdmin();
      scheduleRefresh();
      return res;
    }).catch(function (err) {
      var msg = String(err && err.message || err);
      if (opts.status) opts.status.textContent = '服务端代查失败：' + msg + '。可稍后重试或使用下方手动申报。';
      if (!opts.silent) showAlert('服务端代查失败', msg, { tone: 'danger' });
      return null;
    }).then(function (r) { ccwAutoSyncing = false; return r; });
  }
  $('btnCcwTopup').addEventListener('click', function () {
    var bind = state.ccwBindings[state.currentUser.id];
    $('ccwUidInput').value = bind ? bind.ccw_uid : '';
    $('ccwClaimInput').value = bind && bind.verified_donated ? String(bind.verified_donated) : '';
    $('ccwNoteInput').value = '';
    $('ccwManualArea').classList.add('hidden');
    $('ccwTopupStatus').textContent = '服务端正在代查共创世界作品投币榜…';
    $('ccwTopupModal').classList.remove('hidden');
    stopCcwDonationPoll();
    autoSyncCcwDonation({ status: $('ccwTopupStatus') });
    ccwDonationPollTimer = setInterval(function () {
      if ($('ccwTopupModal').classList.contains('hidden')) { stopCcwDonationPoll(); return; }
      autoSyncCcwDonation({ status: $('ccwTopupStatus'), silent: true });
    }, 10000);
  });
  $('btnAutoSyncCcwDonation').addEventListener('click', function () {
    autoSyncCcwDonation({ status: $('ccwTopupStatus') });
  });
  $('btnCcwManualToggle').addEventListener('click', function () {
    $('ccwManualArea').classList.toggle('hidden');
  });
  $('btnCancelCcwTopup').addEventListener('click', function () {
    stopCcwDonationPoll(); $('ccwTopupModal').classList.add('hidden');
  });
  $('btnSubmitCcwTopup').addEventListener('click', function () {
    var ccwUid = ($('ccwUidInput').value || '').trim().toLowerCase();
    var claimed = parseInt($('ccwClaimInput').value, 10);
    var note = ($('ccwNoteInput').value || '').trim();
    if (!ccwUid || isNaN(claimed) || claimed < 1) { $('ccwTopupStatus').textContent = '请填写共创 ID 与累计投币数（正整数）'; return; }
    if (!isCloud) { $('ccwTopupStatus').textContent = '正式云端未配置'; return; }
    api('/rest/v1/ccw_donation_verifications', {
      method: 'POST', headers: Object.assign({ Prefer: 'return=representation' }, cloudHeaders()),
      body: JSON.stringify({ user_id: state.currentUser.id, ccw_uid: ccwUid, claimed_donated: claimed, note: note, created_by: state.currentUser.id })
    }).then(function (rows) {
      var r = rows[0];
      state.ccwVerifications.unshift({ id: r.id, userId: r.user_id, ccwUid: r.ccw_uid, claimed: r.claimed_donated,
        approved: 0, status: 'pending', note: r.note || '', time: nowLabel(), createdAt: r.created_at });
      $('ccwTopupModal').classList.add('hidden');
      showToast('核验已提交', '管理员按作品投币榜单核准后将 1:1 入账');
      if (isAdmin()) renderAdmin();
    }).catch(function (err) { $('ccwTopupStatus').textContent = '提交失败：' + err.message; });
  });
  $('btnCancelCcwApprove').addEventListener('click', function () { $('ccwApproveModal').classList.add('hidden'); });
  $('btnConfirmCcwApprove').addEventListener('click', function () {
    var amount = parseInt($('ccwApproveAmount').value, 10);
    var note = ($('ccwApproveNote').value || '').trim();
    if (isNaN(amount) || amount < 0 || !state.ccwApproveTarget) return;
    api('/rest/v1/rpc/approve_ccw_donation', {
      method: 'POST', headers: cloudHeaders(),
      body: JSON.stringify({ p_request_id: state.ccwApproveTarget, p_approved_donated: amount, p_note: note })
    }).then(function (res) {
      var granted = res && res.granted !== undefined ? res.granted : amount;
      var v = state.ccwVerifications.find(function (x) { return x.id === state.ccwApproveTarget; });
      if (v) { v.status = 'approved'; v.approved = amount; }
      if (granted > 0) {
        var tm = state.members.find(function (x) { return x.id === v.userId; });
        if (tm) tm.coins = (tm.coins || 0) + granted;
        if (v.userId === state.currentUser.id) {
          state.wallet.coins = (state.wallet.coins || 0) + granted;
          state.wallet.ledger.unshift({ id: uid(), delta: granted, reason: 'CCW 作品投币 1:1 核验', time: nowLabel() });
          updateCoinDisplays();
        }
      }
      adminLog('核准 CCW 投币', '累计 ' + amount + ' 币，本次入账 ' + granted + ' 金币' + (note ? ' · ' + note : ''));
      $('ccwApproveModal').classList.add('hidden');
      showToast('1:1 入账完成', '本次补入 ' + granted + ' 金币');
      renderAdmin();
    }).catch(function (err) { showAlert('操作失败', '核准失败：' + err.message, { tone: 'danger' }); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-atab]'), function (btn) {
    btn.addEventListener('click', function () {
      state.adminTab = btn.getAttribute('data-atab');
      if (state.adminTab === 'feedbacks') markFeedbackSeen(null);
      renderAdmin(); updateBadges();
    });
  });

  /* ---------------- 团队（企业认证板块） ---------------- */
  function uploadTeamImage(file) {
    if (!isCloud || !session || !state.currentUser || !file) return Promise.resolve('');
    var ext = (file.name.split('.').pop() || 'png').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6) || 'png';
    var path = state.currentUser.id + '/team/' + uid() + '.' + ext;
    return api('/storage/v1/object/chat/' + path, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': file.type || 'image/png', 'x-upsert': 'false' }, cloudHeaders()),
      body: file
    }).then(function () { return 'storage:' + path; });
  }
  function teamImageUrl(val) {
    if (!val) return '';
    if (val.indexOf('storage:') !== 0) return val;
    var path = val.slice(8);
    var cached = state.teamImageCache[path];
    if (cached && Date.now() - cached.t < 3600000) return cached.u;
    if (!isCloud) return '';
    if (!state.teamImagePending[path]) {
      state.teamImagePending[path] = true;
      api('/storage/v1/object/sign/chat/' + path, {
        method: 'POST', headers: cloudHeaders(), body: JSON.stringify({ expiresIn: 86400 })
      }).then(function (res) {
        var u = res && (res.signedURL || res.signed_url || res.url);
        delete state.teamImagePending[path];
        if (!u) return;
        state.teamImageCache[path] = {
          u: u.indexOf('http') === 0 ? u : config.url.replace(/\/$/, '') + '/storage/v1' + u,
          t: Date.now()
        };
        refreshSelfAvatarSlots();
        if (!$('pageTeams').classList.contains('hidden')) renderTeams();
        if (!$('pageAdmin').classList.contains('hidden')) renderAdmin();
        if (!$('pageSettings').classList.contains('hidden')) renderSettingsPane();
        if (!$('pageChat').classList.contains('hidden')) { renderConversations(); renderChat(); }
        var am = $('teamApproveModal');
        if (am && !am.classList.contains('hidden') && state.teamApproveTarget) updateTeamApprovePreview(state.teamApproveTarget);
      }).catch(function () { delete state.teamImagePending[path]; });
    }
    return '';
  }
  function refreshSelfAvatarSlots() {
    var me = state.currentUser;
    if (!me) return;
    setTeamAvatarSlot('railAvatar', me.avatarUrl || '', me.color || '#3370ff', me.name || 'T');
    setTeamAvatarSlot('settingsSideAvatar', me.avatarUrl || '', me.color || '#3370ff', me.name || 'T');
  }
  function cloudImageUrl(val) { return teamImageUrl(val); }
  function teamAvatarHtml(team, cls) {
    var url = teamImageUrl(team.avatarUrl || '');
    return '<span class="' + (cls || 'team-avatar') + '" style="background:' + escapeHtml(team.avatarColor || '#3370ff') + '">' +
      escapeHtml((team.name || '团').slice(0, 1)) +
      (url ? '<img class="team-avatar-img" src="' + escapeHtml(url) + '" alt="" onerror="this.remove()" />' : '') +
      '</span>';
  }
  function teamBannerHtml(team, cls) {
    var url = teamImageUrl(team.bannerUrl || '');
    return url ? '<div class="' + (cls || 'team-card-banner') + '"><img src="' + escapeHtml(url) + '" alt="企业背景" onerror="this.parentNode.remove()" /></div>' : '';
  }
  function bindTeamUpload(btnId, inputId, slotId, hintId, field) {
    var btn = $(btnId), input = $(inputId);
    if (!btn || !input) return;
    btn.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      if (!file) return;
      if (!/^image\//.test(file.type || '')) { showAlert('提示', '请选择图片文件', { tone: 'warn' }); return; }
      if (file.size > 5 * 1024 * 1024) { showAlert('提示', '图片不能超过 5 MB', { tone: 'warn' }); return; }
      state[field] = '';
      var slot = $(slotId), hint = $(hintId);
      if (slot) slot.classList.add('uploading');
      if (hint) hint.textContent = '上传中…';
      uploadTeamImage(file).then(function (path) {
        if (slot) slot.classList.remove('uploading');
        if (!path) { if (hint) hint.textContent = '上传失败，请重试'; return; }
        state[field] = path;
        if (hint) hint.textContent = '已上传，点击可更换';
        if (btnId === 'btnTeamDirectAvatar' || btnId === 'btnTeamDirectBanner') updateTeamDirectPreview();
        else updateTeamApplyPreview();
      }).catch(function (err) {
        if (slot) slot.classList.remove('uploading');
        if (hint) hint.textContent = '上传失败：' + err.message;
      });
    });
  }
  function myTeams() {
    var uid0 = state.currentUser && state.currentUser.id;
    return state.teams.filter(function (t) {
      return t.ownerId === uid0 || state.teamMembers.some(function (m) { return m.team_id === t.id && m.user_id === uid0; });
    });
  }
  function teamStatusHtml(t) {
    var map = {
      pending: '<span class="tag-badge urgent">等待审批</span>',
      on_hold: '<span class="tag-badge urgent">审批待定</span>',
      approved: '<span class="tag-badge admin">审批通过 · 待凭编号创建</span>',
      active: '<span class="tag-badge admin">' + ico('shield') + ' 官方认证生效</span>',
      rejected: '<span class="tag-badge banned">未通过</span>',
      withdrawn: '<span class="tag-badge">已撤回</span>',
      expired: '<span class="tag-badge banned">已过期 · 需重新审批</span>',
      dissolved: '<span class="tag-badge">已解散</span>'
    };
    return map[t.status] || '<span class="tag-badge">' + escapeHtml(t.status || '') + '</span>';
  }
  function teamTimelineHtml(t) {
    var rows = [];
    if (t.reviewDeadline && (t.status === 'pending' || t.status === 'on_hold')) {
      rows.push('<span>审批时间段截止：<b>' + formatDateShort(t.reviewDeadline) + '</b></span>');
    }
    if (t.code && (t.status === 'approved' || t.status === 'active')) {
      rows.push('<span>团队申请编号：<b class="team-code-text">' + escapeHtml(t.code) + '</b>' +
        '<button type="button" class="hm-action-btn mini" data-team-act="copycode" data-code="' + escapeHtml(t.code) + '">复制</button></span>');
    }
    if (t.codeExpiresAt && t.status === 'approved') {
      rows.push('<span>编号有效期至：<b>' + formatDateShort(t.codeExpiresAt) + '</b>（逾期需重新审批）</span>');
    }
    if (t.expiresAt && t.status === 'active') {
      var left = daysLeft(t.expiresAt);
      rows.push('<span>团队任期至：<b>' + formatDateShort(t.expiresAt) + '</b>' +
        (left != null ? '（剩 ' + left + ' 天，到期需重新审批）' : '') + '</span>');
    } else if (t.status === 'active' && !t.expiresAt) {
      rows.push('<span>团队任期：<b>长期有效</b></span>');
    }
    if (t.badgeTitle && t.status === 'active') {
      rows.push('<span>团队认证名称：<b>' + escapeHtml(t.badgeTitle) + '</b>（仅作团队档案记录，不作为个人头衔显示）</span>');
    }
    if (t.reviewNote) rows.push('<span>审核备注：' + escapeHtml(t.reviewNote) + '</span>');
    return rows.length ? '<div class="team-timeline">' + rows.join('') + '</div>' : '';
  }
  function renderTeams() {
    var root = $('teamsMain');
    if (!root || !state.currentUser) return;
    var mine = myTeams();
    var uid0 = state.currentUser.id;
    var hasActiveApp = mine.some(function (t) { return t.ownerId === uid0 && ['pending', 'on_hold', 'approved', 'active'].indexOf(t.status) >= 0; });
    var html = '<div class="shop-header"><div><h3>团队</h3><p>提交团队资料进入管理员审批；通过后凭专属申请编号正式创建，团队按任期生效</p></div>' +
      (hasActiveApp ? '' : '<button type="button" class="primary-btn" id="btnNewTeamApply">申请新团队</button>') + '</div>';
    if (!mine.length) {
      html += '<div class="empty-state team-empty"><div class="empty-illustration">' + ico('users') + '</div>' +
        '<h4>还没有加入或创建团队</h4><p>向管理员提交团队名称、简介、联系方式与头像背景，审批通过后会收到申请编号，输入编号即可完成官方认证创建。</p>' +
        '<div class="team-empty-actions"><button type="button" class="primary-btn" id="btnTeamApply">向管理员申请创建团队</button>' +
        '<button type="button" class="ghost-btn" id="btnTeamEnterCode">填写申请编号</button></div></div>';
    } else {
      html += '<div class="team-cards">' + mine.map(function (t) {
        var members = state.teamMembers.filter(function (m) { return m.team_id === t.id; });
        var isOwner = t.ownerId === uid0;
        var acts = [];
        if (isOwner && t.status === 'approved') acts.push('<button type="button" class="primary-btn" data-team-act="code" data-id="' + escapeHtml(t.id) + '">填写申请编号创建团队</button>');
        if (isOwner && ['pending', 'on_hold', 'approved'].indexOf(t.status) >= 0) acts.push('<button type="button" class="hm-action-btn" data-team-act="withdraw" data-id="' + escapeHtml(t.id) + '">撤回申请</button>');
        if (isOwner && t.status === 'active') acts.push('<button type="button" class="hm-action-btn danger" data-team-act="dissolve" data-id="' + escapeHtml(t.id) + '">解散团队</button>');
        if (isOwner && ['rejected', 'withdrawn', 'expired', 'dissolved'].indexOf(t.status) >= 0) acts.push('<button type="button" class="ghost-btn" data-team-act="apply">重新提交审批</button>');
        return '<article class="team-card">' + teamBannerHtml(t) + '<div class="team-card-head">' +
          teamAvatarHtml(t) +
          '<div class="team-card-title"><div class="team-name-row"><strong>' + escapeHtml(t.name) + '</strong>' + teamStatusHtml(t) + '</div>' +
          '<small>' + (t.code ? '编号 ' + escapeHtml(t.code) : '待审批发放编号') + ' · ' + members.length + ' 位成员</small></div></div>' +
          (t.description ? '<p>' + escapeHtml(t.description) + '</p>' : '') +
          teamTimelineHtml(t) +
          (acts.length ? '<div class="team-card-actions">' + acts.join('') + '</div>' : '') + '</article>';
      }).join('') + '</div>';
      html += '<p class="hint">审批通过时你会收到小助手消息与强提醒，内含专属申请编号；输入编号后才会正式创建团队并授予头衔。</p>';
    }
    root.innerHTML = html;
    var b1 = $('btnTeamApply'), b2 = $('btnTeamEnterCode'), b3 = $('btnNewTeamApply');
    if (b1) b1.addEventListener('click', openTeamDirectModal);
    if (b2) b2.addEventListener('click', openTeamApplyModal);
    if (b3) b3.addEventListener('click', openTeamDirectModal);
    Array.prototype.forEach.call(root.querySelectorAll('[data-team-act]'), function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-team-act'), id = btn.getAttribute('data-id');
        if (act === 'apply') { openTeamDirectModal(); return; }
        if (act === 'code') { openTeamApplyModal(); return; }
        if (act === 'copycode') {
          var code = btn.getAttribute('data-code') || '';
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).catch(function () {});
          showToast('已复制编号', code); return;
        }
        if (act === 'withdraw') {
          askConfirm('撤回团队申请', '确定撤回该团队申请？已发放的申请编号会同步作废。', { tone: 'warn' }).then(function (ok) {
            if (!ok) return;
            api('/rest/v1/rpc/withdraw_team_application', {
              method: 'POST', headers: cloudHeaders(), body: JSON.stringify({ p_team_id: id, p_note: '创建者主动撤回' })
            }).then(function () {
              var t = state.teams.find(function (x) { return x.id === id; });
              if (t) t.status = 'withdrawn';
              showToast('已撤回申请', '如需继续可重新提交审批');
              renderTeams(); renderAdmin();
            }).catch(function (err) { showAlert('操作失败', err.message, { tone: 'danger' }); });
          });
          return;
        }
        if (act === 'dissolve') { openTeamDissolveModal(id); return; }
      });
    });
  }
  function setTeamAvatarSlot(id, path, color, label) {
    var el = $(id); if (!el) return;
    var url = path ? teamImageUrl(path) : '';
    el.style.background = color || '#3370ff';
    el.innerHTML = escapeHtml((label || '团').slice(0, 1)) +
      (url ? '<img class="team-avatar-img" src="' + escapeHtml(url) + '" alt="" onerror="this.remove()" />' : '');
  }
  function setTeamBannerSlot(id, path) {
    var el = $(id); if (!el) return;
    var url = path ? teamImageUrl(path) : '';
    el.classList.toggle('has-image', !!url);
    el.style.backgroundImage = url ? 'url("' + url.replace(/"/g, '%22') + '")' : '';
    el.textContent = url ? '' : '企业背景';
  }
  function updateTeamDirectPreview() {
    var name = $('teamDirectName').value.trim() || '团队头像预览';
    var desc = $('teamDirectDesc').value.trim() || '选择企业配色并填写介绍';
    setTeamAvatarSlot('teamDirectAvatar', state.teamDirectAvatar, state.teamDirectColor, name);
    setTeamAvatarSlot('teamDirectAvatarUpload', state.teamDirectAvatar, state.teamDirectColor, name);
    setTeamBannerSlot('teamDirectBanner', state.teamDirectBanner);
    $('teamDirectPreviewName').textContent = name;
    $('teamDirectPreviewDesc').textContent = desc.slice(0, 48);
  }
  function updateTeamApplyPreview() {
    var name = $('teamApplyName').value.trim() || '团';
    setTeamAvatarSlot('teamApplyAvatar', state.teamApplyAvatar, state.teamApplyColor, name);
    setTeamBannerSlot('teamApplyBanner', state.teamApplyBanner);
  }
  bindTeamUpload('btnTeamDirectAvatar', 'teamDirectAvatarInput', 'teamDirectAvatarUpload', 'teamDirectAvatarHint', 'teamDirectAvatar');
  bindTeamUpload('btnTeamDirectBanner', 'teamDirectBannerInput', 'teamDirectBanner', 'teamDirectBannerHint', 'teamDirectBanner');
  bindTeamUpload('btnTeamApplyAvatar', 'teamApplyAvatarInput', 'teamApplyAvatar', 'teamApplyAvatarHint', 'teamApplyAvatar');
  bindTeamUpload('btnTeamApplyBanner', 'teamApplyBannerInput', 'teamApplyBanner', 'teamApplyBannerHint', 'teamApplyBanner');
  function openTeamDirectModal() {
    $('teamDirectName').value = ''; $('teamDirectDesc').value = '';
    $('teamDirectCode').value = ''; $('teamDirectContact').value = '';
    $('teamDirectPurpose').value = ''; $('teamDirectScale').value = '';
    $('teamDirectTerm').value = '365'; $('teamDirectWindow').value = '30';
    $('teamDirectHint').textContent = '审批通过后，申请编号会以消息与强提醒发给你；凭编号创建团队后头衔才生效。';
    state.teamDirectColor = '#3370ff';
    state.teamDirectAvatar = ''; state.teamDirectBanner = '';
    $('teamDirectAvatarHint').textContent = '不传则用配色头像';
    $('teamDirectBannerHint').textContent = '展示在团队卡片顶部';
    Array.prototype.forEach.call(document.querySelectorAll('#teamDirectColors [data-color]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-color') === state.teamDirectColor);
    });
    updateTeamDirectPreview();
    $('teamDirectModal').classList.remove('hidden');
    $('teamDirectName').focus();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#teamDirectColors [data-color]'), function (b) {
    b.addEventListener('click', function () {
      state.teamDirectColor = b.getAttribute('data-color');
      Array.prototype.forEach.call(document.querySelectorAll('#teamDirectColors [data-color]'), function (x) { x.classList.toggle('active', x === b); });
      updateTeamDirectPreview();
    });
  });
  $('teamDirectName').addEventListener('input', updateTeamDirectPreview);
  $('teamDirectDesc').addEventListener('input', updateTeamDirectPreview);
  $('btnCancelTeamDirect').addEventListener('click', function () { $('teamDirectModal').classList.add('hidden'); });
  $('btnConfirmTeamDirect').addEventListener('click', function () {
    var name = $('teamDirectName').value.trim();
    var desc = $('teamDirectDesc').value.trim();
    var code = $('teamDirectCode').value.trim().toUpperCase();
    var contact = $('teamDirectContact').value.trim();
    var purpose = $('teamDirectPurpose').value.trim();
    var scale = $('teamDirectScale').value.trim();
    var term = parseInt($('teamDirectTerm').value, 10) || 365;
    var windowDays = parseInt($('teamDirectWindow').value, 10) || 30;
    if (!name) { $('teamDirectHint').textContent = '请填写团队名称。'; return; }
    var payload = { p_name: name, p_description: desc, p_avatar_color: state.teamDirectColor, p_avatar_url: state.teamDirectAvatar,
      p_banner_url: state.teamDirectBanner, p_contact: contact, p_purpose: purpose, p_scale: scale,
      p_term_days: term, p_review_window_days: windowDays, p_code: code };
    var p = isCloud
      ? api('/rest/v1/rpc/submit_team_request', { method: 'POST', headers: cloudHeaders(), body: JSON.stringify(payload) })
      : Promise.resolve({ id: uid(), name: name, description: desc, avatar_color: state.teamDirectColor, avatar_url: state.teamDirectAvatar,
        banner_url: state.teamDirectBanner, owner_id: state.currentUser.id, status: 'pending', review_window_days: windowDays, term_days: term });
    p.then(function (t) {
      state.teams.unshift({ id: t.id, name: t.name, description: t.description || '', avatarColor: t.avatar_color || state.teamDirectColor,
        avatarUrl: t.avatar_url || '', bannerUrl: t.banner_url || '', ownerId: t.owner_id, code: t.application_code || '', status: 'pending',
        official: false, badgeTitle: '', contact: contact, purpose: purpose, scale: scale, termDays: term,
        reviewWindowDays: windowDays, reviewDeadline: new Date(Date.now() + windowDays * 86400000).toISOString() });
      state.teamMembers.push({ team_id: t.id, user_id: state.currentUser.id, role: 'owner', title: '' });
      $('teamDirectModal').classList.add('hidden');
      showToast('申请已提交', '管理员已收到详细资料，通过后会把申请编号以消息发给你');
      renderTeams();
      if (isManager()) renderAdmin();
    }).catch(function (err) { $('teamDirectHint').textContent = '提交失败：' + err.message; });
  });
  function openTeamApplyModal() {
    $('teamApplyCode').value = ''; $('teamApplyName').value = ''; $('teamApplyDesc').value = '';
    $('teamApplyHint').textContent = '输入审批通过后由小助手消息发给你的申请编号；一个编号仅可使用一次。';
    state.teamApplyColor = '#3370ff';
    state.teamApplyAvatar = ''; state.teamApplyBanner = '';
    $('teamApplyAvatarHint').textContent = '不传则用配色头像';
    $('teamApplyBannerHint').textContent = '展示在团队卡片顶部';
    Array.prototype.forEach.call(document.querySelectorAll('#teamApplyColors [data-color]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-color') === state.teamApplyColor);
    });
    updateTeamApplyPreview();
    $('teamApplyModal').classList.remove('hidden');
    $('teamApplyCode').focus();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#teamApplyColors [data-color]'), function (b) {
    b.addEventListener('click', function () {
      state.teamApplyColor = b.getAttribute('data-color');
      Array.prototype.forEach.call(document.querySelectorAll('#teamApplyColors [data-color]'), function (x) { x.classList.toggle('active', x === b); });
      updateTeamApplyPreview();
    });
  });
  $('teamApplyName').addEventListener('input', updateTeamApplyPreview);
  $('btnCancelTeamApply').addEventListener('click', function () { $('teamApplyModal').classList.add('hidden'); });
  $('btnConfirmTeamApply').addEventListener('click', function () {
    var code = $('teamApplyCode').value.trim().toUpperCase();
    var name = $('teamApplyName').value.trim();
    var desc = $('teamApplyDesc').value.trim();
    if (!code) { $('teamApplyHint').textContent = '请填写审批通过后下发给你的申请编号。'; return; }
    var payload = { p_code: code, p_name: name, p_description: desc,
      p_avatar_color: state.teamApplyColor, p_avatar_url: state.teamApplyAvatar, p_banner_url: state.teamApplyBanner };
    var p = isCloud
      ? api('/rest/v1/rpc/create_team_with_code', { method: 'POST', headers: cloudHeaders(), body: JSON.stringify(payload) })
      : Promise.resolve({ id: uid(), code: code, name: name, description: desc, avatar_color: state.teamApplyColor,
        avatar_url: state.teamApplyAvatar, banner_url: state.teamApplyBanner, owner_id: state.currentUser.id, status: 'active', badge_title: '官方认证' });
    p.then(function (t) {
      var idx = state.teams.findIndex(function (x) { return x.id === t.id || x.code === code; });
      var created = { id: t.id, name: t.name, description: t.description || '', avatarColor: t.avatar_color || state.teamApplyColor,
        avatarUrl: t.avatar_url || '', bannerUrl: t.banner_url || '', ownerId: t.owner_id, code: t.application_code || code,
        status: 'active', official: true, badgeTitle: t.badge_title || '', expiresAt: t.expires_at || '', termDays: t.term_days || 365 };
      if (idx >= 0) state.teams[idx] = Object.assign({}, state.teams[idx], created);
      else state.teams.unshift(created);
      if (!state.teamMembers.some(function (m) { return m.team_id === t.id && m.user_id === state.currentUser.id; })) {
        state.teamMembers.push({ team_id: t.id, user_id: state.currentUser.id, role: 'owner', title: t.badge_title || '' });
      }
      $('teamApplyModal').classList.add('hidden');
      showToast('团队已正式创建', '团队任期已生效' + (t.expires_at ? ('至 ' + formatDateShort(t.expires_at)) : ''));
      renderTeams(); renderSettingsPane(); renderChat();
      if (isManager()) renderAdmin();
    }).catch(function (err) { $('teamApplyHint').textContent = '创建失败：' + err.message; });
  });
  function openTeamApproveModal(teamId) {
    var t = state.teams.find(function (x) { return x.id === teamId; });
    if (!t) return;
    state.teamApproveTarget = teamId;
    var owner = memberById(t.ownerId);
    var left = daysLeft(t.reviewDeadline);
    var rows = [
      ['申请人', escapeHtml(owner.name) + ' <span class="member-code">' + escapeHtml(owner.code || '—') + '</span>' + (owner.email ? ' · ' + escapeHtml(owner.email) : '')],
      ['提交时间', formatDateShort(t.createdAt)],
      ['审批时间段', t.reviewDeadline ? (formatDateShort(t.reviewDeadline) + (left != null ? '（' + (left > 0 ? '剩 ' + left + ' 天' : '已过期') + '）' : '')) : '未设置'],
      ['当前状态', teamStatusHtml(t)],
      ['联系方式', escapeHtml(t.contact || '未填写')],
      ['团队用途', escapeHtml(t.purpose || '未填写')],
      ['团队规模', escapeHtml(t.scale || '未填写')],
      ['期望任期', (t.termDays ? t.termDays + ' 天' : '长期有效') + ' · 审批有效期 ' + (t.reviewWindowDays || 30) + ' 天'],
      ['团队简介', escapeHtml(t.description || '未填写')]
    ];
    if (t.code) rows.push(['申请编号', '<b class="team-code-text">' + escapeHtml(t.code) + '</b>' + (t.codeExpiresAt ? ' · 有效至 ' + formatDateShort(t.codeExpiresAt) : '')]);
    if (t.reviewNote) rows.push(['原有备注', escapeHtml(t.reviewNote)]);
    $('teamApproveDetail').innerHTML = '<div class="approve-detail-title">' + teamAvatarHtml(t, 'team-avatar-mini') +
      '<div><strong>' + escapeHtml(t.name) + '</strong><small class="muted">团队创建申请 · 详细信息</small></div></div>' +
      '<div class="approve-detail-grid">' + rows.map(function (r) {
        return '<div class="approve-detail-row"><span>' + r[0] + '</span><div>' + r[1] + '</div></div>';
      }).join('') + '</div>';
    updateTeamApprovePreview(teamId);
    $('teamApproveTitle').value = t.badgeTitle || t.name;
    $('teamApproveCode').value = t.status === 'approved' && t.code ? t.code : '';
    var termOpts = ['90', '180', '365', '730', '0'];
    $('teamApproveTerm').value = termOpts.indexOf(String(t.termDays)) >= 0 ? String(t.termDays) : '365';
    $('teamApproveCodeDays').value = '7';
    $('teamApproveNote').value = t.reviewNote || '';
    $('teamApproveExtendDays').value = '7';
    var actionable = t.status === 'pending' || t.status === 'on_hold';
    $('btnApproveTeam').disabled = !actionable;
    $('btnHoldTeam').disabled = !actionable;
    $('btnRejectTeam').disabled = !actionable;
    $('btnWithdrawTeam').disabled = !(actionable || t.status === 'approved');
    $('teamApproveHint').textContent = actionable
      ? '通过后不会直接生成团队，而是把专属申请编号以消息与强提醒发给申请人；申请人输入编号后才正式创建并生效。'
      : '该申请当前为「' + (teamStatusHtml(t).replace(/<[^>]+>/g, '')) + '」，可撤回或查看审批记录。';
    $('teamApproveModal').classList.remove('hidden');
  }
  function updateTeamApprovePreview(teamId) {
    var box = $('teamApprovePreview'); if (!box) return;
    var t = state.teams.find(function (x) { return x.id === teamId; });
    if (!t || (!t.avatarUrl && !t.bannerUrl)) { box.classList.add('hidden'); box.innerHTML = ''; return; }
    box.classList.remove('hidden');
    box.innerHTML = teamBannerHtml(t, 'team-approve-banner') +
      '<div class="team-approve-avatar-row">' + teamAvatarHtml(t) +
      '<div><strong>' + escapeHtml(t.name) + '</strong><small class="muted">' +
      (t.avatarUrl ? '已上传企业头像' : '仅使用配色头像') + (t.bannerUrl ? ' · 已上传企业背景' : '') +
      '</small></div></div>';
  }
  function teamApproveAction(action) {
    var id = state.teamApproveTarget;
    if (!id) return;
    var note = $('teamApproveNote').value.trim();
    var title = $('teamApproveTitle').value.trim();
    var rpc = '', payload = { p_team_id: id, p_note: note };
    if (action === 'approve') {
      if (!title) { $('teamApproveHint').textContent = '请填写团队认证名称'; return; }
      rpc = 'approve_team_application';
      payload = Object.assign(payload, { p_title: title, p_term_days: parseInt($('teamApproveTerm').value, 10) || 0,
        p_code_days: parseInt($('teamApproveCodeDays').value, 10) || 7, p_code: $('teamApproveCode').value.trim().toUpperCase() });
    } else if (action === 'hold') {
      rpc = 'hold_team_application';
      payload.p_extend_days = Math.max(0, parseInt($('teamApproveExtendDays').value, 10) || 0);
    } else if (action === 'withdraw') {
      askConfirm('撤回团队审批', '确定撤回该审批？已下发的申请编号会同步作废，申请人需重新提交。', { tone: 'danger' }).then(function (ok) {
        if (!ok) return;
        api('/rest/v1/rpc/withdraw_team_application', { method: 'POST', headers: cloudHeaders(), body: JSON.stringify({ p_team_id: id, p_note: note || '管理员撤回审批' }) })
          .then(function () { finishTeamApprove(action, note); })
          .catch(function (err) { $('teamApproveHint').textContent = '撤回失败：' + err.message; });
      });
      return;
    } else {
      rpc = 'reject_team_application';
    }
    api('/rest/v1/rpc/' + rpc, { method: 'POST', headers: cloudHeaders(), body: JSON.stringify(payload) })
      .then(function (res) { finishTeamApprove(action, note, res); })
      .catch(function (err) { $('teamApproveHint').textContent = '操作失败：' + err.message; });
  }
  function finishTeamApprove(action, note, res) {
    var id = state.teamApproveTarget;
    var t = state.teams.find(function (x) { return x.id === id; });
    if (t) {
      if (action === 'approve') {
        t.status = 'approved'; t.official = false; t.code = (res && res.application_code) || t.code;
        t.badgeTitle = $('teamApproveTitle').value.trim(); t.reviewNote = note;
        t.codeExpiresAt = (res && res.code_expires_at) || '';
        t.termDays = parseInt($('teamApproveTerm').value, 10) || 0;
      } else if (action === 'hold') {
        t.status = 'on_hold'; t.reviewNote = note;
        var ext = Math.max(0, parseInt($('teamApproveExtendDays').value, 10) || 0);
        if (ext && t.reviewDeadline) t.reviewDeadline = new Date(new Date(t.reviewDeadline).getTime() + ext * 86400000).toISOString();
      } else if (action === 'withdraw') {
        t.status = 'withdrawn'; t.reviewNote = note || '管理员撤回审批';
      } else {
        t.status = 'rejected'; t.official = false; t.badgeTitle = '';
      }
    }
    $('teamApproveModal').classList.add('hidden');
    var msg = {
      approve: '编号已通过消息与强提醒发给申请人',
      hold: '申请已设为待定',
      withdraw: '审批已撤回，编号同步作废',
      reject: '已驳回并通知申请人'
    }[action];
    showToast('审批已处理', msg);
    renderAdmin(); renderTeams();
  }
  $('btnApproveTeam').addEventListener('click', function () { teamApproveAction('approve'); });
  $('btnHoldTeam').addEventListener('click', function () { teamApproveAction('hold'); });
  $('btnWithdrawTeam').addEventListener('click', function () { teamApproveAction('withdraw'); });
  $('btnRejectTeam').addEventListener('click', function () { teamApproveAction('reject'); });

  /* 解散团队：身份信息 + 邮箱验证码核验 */
  var dissolveTargetId = null;
  function openTeamDissolveModal(teamId) {
    var t = state.teams.find(function (x) { return x.id === teamId; });
    if (!t || !state.currentUser) return;
    dissolveTargetId = teamId;
    $('teamDissolveInfo').innerHTML = '<div><span>团队名称</span><strong>' + escapeHtml(t.name) + '</strong></div>' +
      '<div><span>创建者编号</span><strong class="member-code">' + escapeHtml(state.currentUser.code || '—') + '</strong></div>' +
      '<div><span>注册邮箱</span><strong>' + escapeHtml(state.currentUser.email || '—') + '</strong></div>';
    $('dissolveCode').value = ''; $('dissolveEmail').value = ''; $('dissolveName').value = ''; $('dissolveOtp').value = '';
    $('teamDissolveHint').textContent = '请先获取邮箱验证码；验证通过后团队与官方头衔将立即移除，且不可恢复。';
    $('teamDissolveModal').classList.remove('hidden');
  }
  $('btnCancelTeamDissolve').addEventListener('click', function () { $('teamDissolveModal').classList.add('hidden'); });
  $('btnSendDissolveOtp').addEventListener('click', function () {
    var email = ($('dissolveEmail').value.trim() || state.currentUser.email || '').toLowerCase();
    if (!validEmail(email)) { $('teamDissolveHint').textContent = '请填写正确的注册邮箱以接收验证码'; return; }
    var btn = $('btnSendDissolveOtp');
    btn.disabled = true; btn.textContent = '发送中…';
    cloudSendCode(email).then(function () {
      $('teamDissolveHint').textContent = '验证码已发送至 ' + email + '，请输入 6 位验证码';
      showToast('验证码已发送', '请查看注册邮箱并完成身份核验');
    }).catch(function (err) { $('teamDissolveHint').textContent = '发送失败：' + err.message; })
      .finally(function () { btn.disabled = false; btn.textContent = '获取验证码'; });
  });
  $('btnConfirmTeamDissolve').addEventListener('click', function () {
    var t = state.teams.find(function (x) { return x.id === dissolveTargetId; });
    if (!t || !state.currentUser) return;
    var email = $('dissolveEmail').value.trim();
    var code = $('dissolveCode').value.trim().toUpperCase();
    var name = $('dissolveName').value.trim();
    var otp = $('dissolveOtp').value.trim();
    if (code !== (state.currentUser.code || '') || email.toLowerCase() !== (state.currentUser.email || '').toLowerCase() || name !== t.name) {
      $('teamDissolveHint').textContent = '成员编号、注册邮箱与团队名称必须全部与记录一致'; return;
    }
    if (!/^\d{4,10}$/.test(otp)) { $('teamDissolveHint').textContent = '请输入邮箱收到的 6 位验证码'; return; }
    var btn = $('btnConfirmTeamDissolve'); btn.disabled = true;
    cloudVerifyOtpOnly(email, otp).then(function (verified) {
      var headers = { apikey: DEFAULT_CLOUD_CONFIG.key, 'Content-Type': 'application/json' };
      if (verified && verified.access_token) headers.Authorization = 'Bearer ' + verified.access_token;
      else Object.assign(headers, cloudHeaders());
      return api('/rest/v1/rpc/dissolve_team', {
        method: 'POST', headers: headers,
        body: JSON.stringify({ p_team_id: t.id, p_email: email, p_code: code, p_name: name })
      });
    }).then(function () {
      state.teams = state.teams.filter(function (x) { return x.id !== t.id; });
      state.teamCodes = state.teamCodes.filter(function (x) { return x.team_id !== t.id; });
      state.teamMembers = state.teamMembers.filter(function (m) { return m.team_id !== t.id; });
      $('teamDissolveModal').classList.add('hidden');
      showToast('团队已删除', '已完成身份验证，团队与申请记录已一并清除');
      renderTeams(); renderSettingsPane(); renderChat();
      if (isManager()) renderAdmin();
    }).catch(function (err) { $('teamDissolveHint').textContent = '验证未通过：' + err.message; })
      .finally(function () { btn.disabled = false; });
  });

  /* ---------------- 圈子（图文动态 / 点赞 / 评论） ---------------- */
  function momentImageUrl(img) {
    if (!img) return '';
    if (typeof img === 'string') return img;
    return img.url || '';
  }
  function uploadMomentImages(files) {
    if (!isCloud || !session || !state.currentUser) return Promise.resolve([]);
    var list = Array.prototype.slice.call(files || []).slice(0, 4);
    var uid0 = state.currentUser.id;
    return Promise.all(list.map(function (file) {
      var ext = (file.name.split('.').pop() || 'png').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6) || 'png';
      var path = uid0 + '/moments/' + uid() + '.' + ext;
      return api('/storage/v1/object/chat/' + path, {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': file.type || 'image/png', 'x-upsert': 'false' }, cloudHeaders()),
        body: file
      }).then(function () {
        return api('/storage/v1/object/sign/chat/' + path, {
          method: 'POST', headers: cloudHeaders(), body: JSON.stringify({ expiresIn: 604800 })
        });
      }).then(function (res) {
        var u = res && (res.signedURL || res.signed_url || res.url);
        if (!u) return '';
        return { url: u.indexOf('http') === 0 ? u : config.url.replace(/\/$/, '') + '/storage/v1' + u, path: path };
      }).catch(function () { return ''; });
    })).then(function (arr) { return arr.filter(Boolean); });
  }
  function openMomentPublishModal() {
    $('momentPublishModal').classList.remove('hidden');
    $('momentInput').focus();
  }
  $('btnOpenMomentPublish').addEventListener('click', openMomentPublishModal);
  $('btnMomentEntryPublish').addEventListener('click', openMomentPublishModal);
  $('btnCancelMomentPublish').addEventListener('click', function () { $('momentPublishModal').classList.add('hidden'); });
  $('momentsTabs').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-mtab]') : null;
    if (!b || !$('momentsTabs').contains(b)) return;
    state.momentFilter = b.getAttribute('data-mtab');
    Array.prototype.forEach.call($('momentsTabs').querySelectorAll('[data-mtab]'), function (x) { x.classList.toggle('active', x === b); });
    renderMoments();
  });
  function renderMomentDraftImages() {
    var root = $('momentDraftImages');
    root.innerHTML = state.momentDraftImages.map(function (img, i) {
      return '<span class="moment-draft-img"><img src="' + escapeHtml(momentImageUrl(img)) + '" alt="动态图片" /><button type="button" data-rm-draft="' + i + '">×</button></span>';
    }).join('');
    Array.prototype.forEach.call(root.querySelectorAll('[data-rm-draft]'), function (b) {
      b.addEventListener('click', function () { state.momentDraftImages.splice(Number(b.getAttribute('data-rm-draft')), 1); renderMomentDraftImages(); });
    });
    var tile = $('btnMomentImage');
    if (tile) tile.classList.toggle('hidden', state.momentDraftImages.length >= 4);
    if ($('momentImageHint')) $('momentImageHint').textContent = state.momentDraftImages.length + ' / 4';
  }
  $('btnMomentImage').addEventListener('click', function () { $('momentImageInput').click(); });
  $('momentImageInput').addEventListener('change', function () {
    if (state.momentDraftImages.length + this.files.length > 4) { showAlert('提示', '最多上传 4 张图片', { tone: 'warn' }); this.value = ''; return; }
    uploadMomentImages(this.files).then(function (imgs) {
      state.momentDraftImages = state.momentDraftImages.concat(imgs);
      renderMomentDraftImages();
    }).catch(function (err) { showAlert('操作失败', '图片上传失败：' + err.message, { tone: 'danger' }); });
    this.value = '';
  });
  $('btnPublishMoment').addEventListener('click', function () {
    var text = $('momentInput').value.trim();
    var images = state.momentDraftImages.slice();
    if (!text && !images.length) { $('momentInput').focus(); return; }
    var row = { author_id: state.currentUser.id, content: text, images: images };
    var p = isCloud
      ? api('/rest/v1/moments', { method: 'POST', headers: Object.assign({ Prefer: 'return=representation' }, cloudHeaders()), body: JSON.stringify(row) })
        .then(function (r) { return r[0]; })
      : Promise.resolve({ id: uid(), author_id: state.currentUser.id, content: text, images: images, created_at: new Date().toISOString() });
    p.then(function (m) {
      state.moments.unshift({ id: m.id, authorId: m.author_id, content: text, images: images, createdAt: m.created_at });
      $('momentInput').value = ''; state.momentDraftImages = []; renderMomentDraftImages();
      $('momentPublishModal').classList.add('hidden');
      renderMoments();
    }).catch(function (err) { showAlert('操作失败', '发布失败：' + err.message, { tone: 'danger' }); });
  });
  function toggleMomentLike(momentId) {
    var uid0 = state.currentUser.id;
    var list = state.momentLikes[momentId] || [];
    var liked = list.indexOf(uid0) >= 0;
    if (liked) state.momentLikes[momentId] = list.filter(function (x) { return x !== uid0; });
    else state.momentLikes[momentId] = list.concat([uid0]);
    if (isCloud) api('/rest/v1/moment_likes' + (liked ? '?moment_id=eq.' + encodeURIComponent(momentId) + '&user_id=eq.' + encodeURIComponent(uid0) : ''), {
      method: liked ? 'DELETE' : 'POST', headers: cloudHeaders(),
      body: liked ? undefined : JSON.stringify({ moment_id: momentId, user_id: uid0 })
    }).catch(function () {});
    renderMoments();
  }
  function postMomentComment(momentId, content) {
    content = (content || '').trim();
    if (!content) return;
    var row = { moment_id: momentId, author_id: state.currentUser.id, author_name: state.currentUser.name, content: content };
    var p = isCloud
      ? api('/rest/v1/moment_comments', { method: 'POST', headers: Object.assign({ Prefer: 'return=representation' }, cloudHeaders()), body: JSON.stringify(row) })
        .then(function (r) { return r[0]; })
      : Promise.resolve({ id: uid(), content: content });
    p.then(function (c) {
      if (!state.momentComments[momentId]) state.momentComments[momentId] = [];
      state.momentComments[momentId].push({ id: c.id, authorId: row.author_id, authorName: row.author_name, content: content, time: nowLabel() });
      renderMoments();
    }).catch(function () {});
  }
  function deleteMoment(id) {
    askConfirm('删除动态', '确定删除这条动态？', { tone: 'danger' }).then(function (ok) {
      if (!ok) return;
      state.moments = state.moments.filter(function (m) { return m.id !== id; });
      if (isCloud) api('/rest/v1/moments?id=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: cloudHeaders() }).catch(function () {});
      renderMoments();
    });
  }
  function renderMoments() {
    var root = $('momentsList');
    if (!root || !state.currentUser) return;
    var uid0 = state.currentUser.id;
    var totalLikes = 0, totalComments = 0;
    state.moments.forEach(function (m) {
      totalLikes += (state.momentLikes[m.id] || []).length;
      totalComments += (state.momentComments[m.id] || []).length;
    });
    var visible = state.moments.slice();
    if (state.momentFilter === 'mine') visible = visible.filter(function (m) { return m.authorId === uid0; });
    else if (state.momentFilter === 'hot') visible.sort(function (a, b) {
      return ((state.momentLikes[b.id] || []).length + (state.momentComments[b.id] || []).length) -
        ((state.momentLikes[a.id] || []).length + (state.momentComments[a.id] || []).length);
    });
    var stats = $('momentsHeroStats');
    if (stats) stats.innerHTML =
      '<div class="moment-stat-pill"><strong>' + state.moments.length + '</strong><span>动态</span></div>' +
      '<div class="moment-stat-pill"><strong>' + totalLikes + '</strong><span>点赞</span></div>' +
      '<div class="moment-stat-pill"><strong>' + totalComments + '</strong><span>评论</span></div>';
    var countLabel = $('momentsCountLabel');
    if (countLabel) countLabel.textContent = visible.length ? ('共 ' + visible.length + ' 条') : '还没有内容';
    root.innerHTML = visible.length ? visible.map(function (m) {
      var author = memberById(m.authorId);
      var likes = state.momentLikes[m.id] || [];
      var liked = likes.indexOf(uid0) >= 0;
      var comments = state.momentComments[m.id] || [];
      var imgs = (m.images || []).map(function (img) {
        return '<img src="' + escapeHtml(momentImageUrl(img)) + '" alt="动态图片" loading="lazy" />';
      }).join('');
      return '<article class="moment-card" data-moment="' + escapeHtml(m.id) + '">' +
        '<div class="moment-head">' + avatarHtml(author, true) +
        '<div class="moment-author"><div class="moment-name">' + escapeHtml(author.name) +
        (author.title ? '<span class="pv-title-badge">' + escapeHtml(author.title) + '</span>' : '') + '</div>' +
        '<small>' + escapeHtml(momentTimeLabel(m.createdAt)) + ' · ID ' + escapeHtml(author.code || '—') + '</small></div>' +
        (m.authorId === uid0 ? '<button type="button" class="link-btn" data-mdel="' + escapeHtml(m.id) + '">删除</button>' : '') + '</div>' +
        (m.content ? '<div class="moment-text">' + escapeHtml(m.content) + '</div>' : '') +
        (imgs ? '<div class="moment-images">' + imgs + '</div>' : '') +
        '<div class="moment-bar"><button type="button" class="link-btn' + (liked ? ' liked' : '') + '" data-mlike="' + escapeHtml(m.id) + '">' +
        ico('star') + ' ' + (liked ? '已赞' : '点赞') + (likes.length ? ' · ' + likes.length : '') + '</button>' +
        '<span class="muted">' + comments.length + ' 条评论</span></div>' +
        (comments.length ? '<div class="moment-comments">' + comments.map(function (c) {
          return '<div class="moment-comment"><strong>' + escapeHtml(c.authorName || '成员') + '</strong>：' + escapeHtml(c.content) + '</div>';
        }).join('') + '</div>' : '') +
        '<div class="moment-comment-form"><input type="text" class="text-input" data-mcomment-input="' + escapeHtml(m.id) + '" maxlength="200" placeholder="写下你的评论…" />' +
        '<button type="button" class="primary-btn" data-mcomment="' + escapeHtml(m.id) + '">发送</button></div></article>';
    }).join('') : '<div class="moment-empty"><svg class="moment-empty-art" viewBox="0 0 180 130" fill="none" aria-hidden="true">' +
      '<circle cx="90" cy="62" r="52" fill="var(--brand-soft)" opacity=".75"/>' +
      '<rect x="42" y="34" width="74" height="46" rx="12" stroke="var(--brand)" stroke-width="1.8" fill="var(--surface)"/>' +
      '<path d="M58 52h42M58 62h28" stroke="var(--brand)" stroke-width="2" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M62 80v13l13-9" stroke="var(--brand)" stroke-width="1.8" stroke-linejoin="round" fill="var(--surface)"/>' +
      '<rect x="98" y="60" width="44" height="34" rx="10" fill="var(--surface)" stroke="var(--text-faint)" stroke-width="1.4" opacity=".7"/>' +
      '<path d="M110 73h20M110 81h12" stroke="var(--text-faint)" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>' +
      '<path d="m136 32 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="var(--brand)" opacity=".8"/>' +
      '<circle cx="38" cy="84" r="3" fill="var(--brand)" opacity=".5"/>' +
      '</svg><h4>圈子刚刚开始</h4><p>分享第一条文字或图片，把此刻留给后来的人。</p>' +
      '<button type="button" class="ghost-btn" data-mfocus>写第一条动态</button></div>';
    Array.prototype.forEach.call(root.querySelectorAll('[data-mfocus]'), function (b) {
      b.addEventListener('click', openMomentPublishModal);
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-mlike]'), function (b) {
      b.addEventListener('click', function () { toggleMomentLike(b.getAttribute('data-mlike')); });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-mdel]'), function (b) {
      b.addEventListener('click', function () { deleteMoment(b.getAttribute('data-mdel')); });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-mcomment]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-mcomment');
        var inp = root.querySelector('[data-mcomment-input="' + id + '"]');
        if (inp) { postMomentComment(id, inp.value); inp.value = ''; }
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-mcomment-input]'), function (inp) {
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); inp.nextElementSibling.click(); }
      });
    });
    var me = state.currentUser;
    var myCount = state.moments.filter(function (x) { return x.authorId === uid0; }).length;
    var myLikes = state.moments.reduce(function (s, x) { return s + ((state.momentLikes[x.id] || []).indexOf(uid0) >= 0 ? 1 : 0); }, 0);
    var recent = [];
    var seen = {};
    state.moments.forEach(function (x) {
      if (seen[x.authorId]) return;
      seen[x.authorId] = true;
      var a = memberById(x.authorId);
      recent.push({ id: x.authorId, name: a.name || '成员', color: a.color || '#3370ff',
        time: momentTimeLabel(x.createdAt), text: (x.content || '分享了一张图片').slice(0, 34) });
    });
    $('momentsSide').innerHTML =
      '<div class="moments-side-card">' +
      '<div class="msc-head">' + avatarHtml(me, true) +
      '<div><strong>' + escapeHtml(me.name) + '</strong><small>ID ' + escapeHtml(me.code || '—') + '</small></div></div>' +
      (me.title ? '<div class="pv-title-badge">' + escapeHtml(me.title) + '</div>' : '') +
      '<div class="moments-side-stats"><div><strong>' + myCount + '</strong><span>我的动态</span></div><div><strong>' + myLikes + '</strong><span>我点赞的</span></div></div>' +
      '<button type="button" class="ghost-btn" id="btnSideProfile">查看个人主页</button></div>' +
      '<div class="moments-active-card"><div class="msc-label">最近活跃</div>' +
      (recent.length ? recent.slice(0, 4).map(function (r) {
        return '<div class="msc-active-row">' + avatarHtml(memberById(r.id), true) +
          '<div><strong>' + escapeHtml(r.name) + '</strong><small>' + escapeHtml(r.text) + '</small></div><span class="msc-active-time">' + escapeHtml(r.time) + '</span></div>';
      }).join('') : '<p class="muted msc-active-empty">还没有人发过动态，等你来开场。</p>') + '</div>';
    var sp = $('btnSideProfile'); if (sp) sp.addEventListener('click', function () { openProfileView(uid0); });
  }
  function momentTimeLabel(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(5, 16);
    var today = todayDateKey();
    var day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    return day === today ? ('今天 ' + hm) : (day + ' ' + hm);
  }

  /* ---------------- 共创世界编程作品推荐广场 ---------------- */
  function todayChinaDate() {
    return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
  }
  function parseCcwOid(raw) {
    var s = String(raw || '').trim();
    var m = s.match(/(?:www\.|m\.)?(?:ccw\.site|ccwapp\.com|cocrea\.world)\/(?:detail|gandi\/project)\/([a-f0-9]{24})\b/i)
      || s.match(/\b([a-f0-9]{24})\b/i);
    return m ? m[1].toLowerCase() : '';
  }
  function fetchCcwCreationMeta(oid) {
    return fetch('https://community-web.ccw.site/creation/detail', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ oid: oid, accessKey: '', mode: '' })
    }).then(function (r) {
      if (!r.ok) throw new Error('读取共创世界作品失败（HTTP ' + r.status + '）');
      return r.json();
    }).then(function (j) {
      if (!j || !j.body) throw new Error((j && (j.msg || j.message)) || '未找到该共创世界作品，请检查链接');
      var b = j.body;
      var rel = b.creationRelease || {};
      var rel0 = (b.creationReleaseList && b.creationReleaseList[0]) || {};
      var cover = b.latestCoverLink || rel.coverLink || b.featuredCoverLink || rel0.coverLink || '';
      if (cover && cover.slice(0, 2) === '//') cover = 'https:' + cover;
      return {
        oid: b.oid || oid,
        title: b.title || '未命名作品',
        authorName: (b.student && b.student.name) || '',
        authorAvatar: (b.student && b.student.avatar) || '',
        description: b.description || '',
        coverUrl: cover,
        url: 'https://www.ccw.site/detail/' + (b.oid || oid)
      };
    });
  }
  function cropCcwCover(url, pos) {
    return new Promise(function (resolve) {
      if (!url) { resolve(''); return; }
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        try {
          var W = 800, H = 450, target = W / H;
          var sw = img.naturalWidth, sh = img.naturalHeight;
          if (!sw || !sh) { resolve(''); return; }
          var sx = 0, sy = 0, cw, ch;
          if (sw / sh > target) { ch = sh; cw = sh * target; sx = (sw - cw) / 2; }
          else { cw = sw; ch = sw / target; sy = pos === 'top' ? 0 : (pos === 'bottom' ? sh - ch : (sh - ch) / 2); }
          var canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
          canvas.getContext('2d').drawImage(img, sx, sy, cw, ch, 0, 0, W, H);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch (e) { resolve(''); }
      };
      img.onerror = function () { resolve(''); };
      img.src = url;
    });
  }
  function ccwCoverHtml(work, extraCls) {
    var src = work.coverCropped || (work.coverUrl && work.coverUrl.slice(0, 2) === '//' ? 'https:' + work.coverUrl : work.coverUrl);
    return src ? '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(work.title) + '" loading="lazy" />'
      : '<div class="showcase-cover-placeholder">✦</div>';
  }
  function myTodayCcwStar() {
    var rec = state.ccwWorkStars[state.currentUser && state.currentUser.id];
    return rec && rec.date === todayChinaDate() ? rec.workId : '';
  }
  function ccwWorkById(id) { return state.ccwWorks.find(function (w) { return w.id === id; }); }
  function renderShowcase() {
    var grid = $('showcaseGrid');
    if (!grid) return;
    var myId = state.currentUser && state.currentUser.id;
    var starWorkId = myTodayCcwStar();
    var starHint = $('showcaseStarHint');
    if (starHint) {
      if (starWorkId) {
        var sw = ccwWorkById(starWorkId);
        starHint.innerHTML = '今日 Star 已投给 <strong>' + escapeHtml(sw ? sw.title : '一个作品') + '</strong>，明天可再投';
      } else starHint.innerHTML = '今日 <strong>Star 尚未使用</strong>，每人每天只能 Star 一个作品';
    }
    Array.prototype.forEach.call(document.querySelectorAll('#showcaseFilters [data-ssort]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-ssort') === state.ccwSort);
    });
    var list = state.ccwWorks.slice();
    if (state.ccwSort === 'new') list.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    else if (state.ccwSort === 'liked') list.sort(function (a, b) { return (b.likeCount - a.likeCount) || (b.starCount - a.starCount); });
    else list.sort(function (a, b) {
      var score = function (w) { return w.starCount * 3 + w.likeCount * 2 + (state.ccwWorkComments[w.id] || []).length; };
      return (score(b) - score(a)) || String(b.createdAt).localeCompare(String(a.createdAt));
    });
    if (!list.length) {
      grid.innerHTML = '<div class="showcase-empty"><strong>还没有推荐的共创世界作品</strong>点击右上角「推荐作品」，粘贴作品链接即可自动读取封面并上架。</div>';
      return;
    }
    grid.innerHTML = list.map(function (w) {
      var liked = ((state.ccwWorkLikes[w.id] || []).indexOf(myId) >= 0);
      var starred = starWorkId === w.id;
      var comments = state.ccwWorkComments[w.id] || [];
      return '<article class="showcase-card" data-work="' + escapeHtml(w.id) + '">' +
        '<button type="button" class="showcard-more" data-wact="menu" title="更多操作" aria-label="更多操作">⋯</button>' +
        '<div class="showcase-cover" data-wact="detail">' + ccwCoverHtml(w) + '<span class="showcase-open-badge">查看作品</span></div>' +
        '<div class="showcard-body">' +
        '<div class="showcard-title" data-wact="detail">' + escapeHtml(w.title) + '</div>' +
        '<div class="showcard-author">' + (w.authorAvatar ? '<img src="' + escapeHtml(w.authorAvatar) + '" alt="" />' : '') +
        '<span>' + escapeHtml(w.authorName || '共创世界创作者') + '</span></div>' +
        (w.recommendNote ? '<div class="showcard-note">' + escapeHtml(w.recommendNote) + '</div>' : '') +
        '</div><div class="showcard-foot">' +
        '<button type="button" class="showcard-btn' + (liked ? ' active' : '') + '" data-wact="like">' + (liked ? '♥ 已赞' : '♡ 点赞') + ' ' + w.likeCount + '</button>' +
        '<button type="button" class="showcard-btn' + (starred ? ' starred' : '') + '" data-wact="star"' + (starWorkId && !starred ? ' title="今天已 Star 过其他作品"' : '') + '>' + (starred ? '★ 今日 Star' : '☆ Star') + ' ' + w.starCount + '</button>' +
        '<button type="button" class="showcard-btn" data-wact="detail">💬 ' + comments.length + '</button>' +
        '<button type="button" class="showcard-btn" data-wact="menu" title="更多操作">⋯</button>' +
        '</div></article>';
    }).join('');
  }
  function openCcwWorkModal(workId) {
    var w = ccwWorkById(workId);
    if (!w) return;
    state.ccwDetailId = workId;
    $('ccwWorkModalTitle').textContent = w.title;
    renderCcwWorkModal();
    $('ccwWorkModal').classList.remove('hidden');
  }
  function renderCcwWorkModal() {
    var w = ccwWorkById(state.ccwDetailId);
    var box = $('ccwWorkBody');
    if (!w || !box) return;
    var myId = state.currentUser && state.currentUser.id;
    var starWorkId = myTodayCcwStar();
    var liked = ((state.ccwWorkLikes[w.id] || []).indexOf(myId) >= 0);
    var starred = starWorkId === w.id;
    var comments = state.ccwWorkComments[w.id] || [];
    var commentById = {};
    comments.forEach(function (c) { commentById[c.id] = c; });
    var replyTarget = commentById[state.ccwCommentReplyTo] || null;
    var creator = memberById(w.creatorId);
    $('ccwWorkModalTitle').textContent = w.title;
    var infoRows = [
      { k: '共创作者', v: w.authorName || '共创世界创作者' },
      { k: '推荐成员', v: creator ? creator.name : '团队成员' },
      { k: '发布时间', v: formatCloudTime(w.createdAt) || '—' },
      { k: '作品编号', v: w.oid },
      { k: '互动数据', v: w.likeCount + ' 点赞 · ' + w.starCount + ' Star · ' + comments.length + ' 评论' }
    ];
    box.innerHTML = '<div class="ccw-detail-cover">' + ccwCoverHtml(w) + '</div>' +
      '<div class="ccw-detail-head"><div class="ccw-detail-title-line"><h4>' + escapeHtml(w.title) + '</h4>' +
      '<span class="tag-badge admin">共创推荐</span></div>' +
      '<div class="ccw-detail-author">' + (w.authorAvatar ? '<img src="' + escapeHtml(w.authorAvatar) + '" alt="" />' : '') +
      '<span>' + escapeHtml(w.authorName || '共创世界创作者') + '</span></div></div>' +
      '<div class="ccw-detail-info">' + infoRows.map(function (r) {
        return '<div class="ccw-info-item"><span>' + escapeHtml(r.k) + '</span><strong>' + escapeHtml(r.v) + '</strong></div>';
      }).join('') + '</div>' +
      (w.recommendNote ? '<div class="ccw-detail-note"><span>推荐语</span><div>' + escapeHtml(w.recommendNote) + '</div></div>' : '') +
      (w.description ? '<div class="ccw-detail-section"><h5>作品简介</h5><p class="ccw-detail-desc">' + escapeHtml(w.description) + '</p></div>' : '') +
      '<div class="ccw-detail-actions">' +
      '<button type="button" class="showcard-btn' + (liked ? ' active' : '') + '" data-dact="like">' + (liked ? '♥ 已点赞' : '♡ 点赞') + ' ' + w.likeCount + '</button>' +
      '<button type="button" class="showcard-btn' + (starred ? ' starred' : '') + '" data-dact="star">' + (starred ? '★ 今日已 Star' : '☆ Star（每日限 1 个）') + ' ' + w.starCount + '</button>' +
      '<button type="button" class="showcard-btn" data-dact="menu" title="更多操作">⋯</button>' +
      '<a class="showcard-btn go-ccw" href="' + escapeHtml(w.url) + '" target="_blank" rel="noopener">前往共创世界试玩 ↗</a>' +
      '</div><div class="ccw-detail-comments"><h5>评论与建议（' + comments.length + '）</h5>' +
      (replyTarget ? '<div class="ccw-reply-hint">正在回复 <strong>@' + escapeHtml(replyTarget.authorName) + '</strong>：' +
        escapeHtml(replyTarget.content.slice(0, 40)) + '<button type="button" id="btnCancelCcwReply">取消</button></div>' : '') +
      '<div class="ccw-comment-input-row"><input id="ccwCommentInput" class="text-input" maxlength="300" placeholder="' +
      (replyTarget ? '回复 @' + escapeHtml(replyTarget.authorName) + '（1–300 字）' : '写下你的建议或想法（1–300 字）') + '" />' +
      '<button type="button" class="primary-btn" id="btnSendCcwComment">发送</button></div>' +
      '<div class="ccw-comment-list">' + (comments.length ? comments.map(function (c) {
        var cm = memberById(c.authorId) || { id: c.authorId, name: c.authorName };
        var cliked = ((state.ccwCommentLikes[c.id] || []).indexOf(myId) >= 0);
        var target = c.replyTo ? commentById[c.replyTo] : null;
        var canDel = isAdmin() || c.authorId === myId;
        return '<div class="ccw-comment-item' + (target ? ' is-reply' : '') + '">' +
          '<div class="ccw-comment-avatar">' + avatarHtml(cm, true) + '</div>' +
          '<div class="ccw-comment-main"><div class="ccw-comment-meta"><strong>' + escapeHtml(c.authorName) + '</strong>' +
          '<span>' + escapeHtml(c.time) + '</span></div>' +
          (target ? '<div class="ccw-comment-to">回复 @' + escapeHtml(target.authorName) + '</div>' : '') +
          '<div class="ccw-comment-text">' + escapeHtml(c.content) + '</div>' +
          '<div class="ccw-comment-ops"><button type="button" data-cact="reply" data-cid="' + escapeHtml(c.id) + '">回复</button>' +
          '<button type="button" class="' + (cliked ? 'active' : '') + '" data-cact="like" data-cid="' + escapeHtml(c.id) + '">' + (cliked ? '♥ 已赞' : '♡ 赞') + (c.likeCount ? ' ' + c.likeCount : '') + '</button>' +
          (canDel ? '<button type="button" class="danger" data-cact="delete" data-cid="' + escapeHtml(c.id) + '">删除</button>' : '') +
          '</div></div></div>';
      }).join('') : '<p class="hint" style="margin:0">还没有评论，来提第一条建议吧。</p>') + '</div></div>';
  }
  function openCcwPublishModal() {
    state.ccwPublishMeta = null; state.ccwCropPos = 'center';
    $('ccwWorkUrl').value = '';
    $('ccwRecommendNote').value = '';
    $('ccwFetchStatus').textContent = '';
    $('ccwFetchStatus').className = 'ccw-fetch-status';
    $('ccwPreviewWrap').classList.add('hidden');
    Array.prototype.forEach.call(document.querySelectorAll('[data-ccrop]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-ccrop') === 'center');
    });
    $('ccwPublishModal').classList.remove('hidden');
    $('ccwWorkUrl').focus();
  }
  function syncCcwPublishPreview() {
    var meta = state.ccwPublishMeta;
    if (!meta) return;
    $('ccwPreviewTitle').textContent = meta.title;
    $('ccwPreviewAuthor').textContent = (meta.authorName ? '作者：' + meta.authorName + ' · ' : '') + meta.oid;
    $('ccwPreviewCover').innerHTML = meta.coverCropped
      ? '<img src="' + escapeHtml(meta.coverCropped) + '" alt="封面预览" />'
      : '<div class="showcase-cover-placeholder">✦</div>';
    $('ccwPreviewWrap').classList.remove('hidden');
    Array.prototype.forEach.call(document.querySelectorAll('[data-ccrop]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-ccrop') === state.ccwCropPos);
    });
    var st = $('ccwFetchStatus');
    st.className = 'ccw-fetch-status ok';
    st.textContent = meta.coverCropped ? '已自动读取并裁切封面（16:9）' : '已读取作品信息；封面自动裁切不可用，发布后将显示原图';
  }
  function doFetchCcwMeta() {
    var raw = $('ccwWorkUrl').value;
    var oid = parseCcwOid(raw);
    var st = $('ccwFetchStatus');
    if (!oid) { st.className = 'ccw-fetch-status error'; st.textContent = '请粘贴共创世界作品链接（含 24 位作品 ID）'; return; }
    st.className = 'ccw-fetch-status'; st.textContent = '正在读取作品封面与信息…';
    $('btnFetchCcwMeta').disabled = true;
    fetchCcwCreationMeta(oid).then(function (meta) {
      return cropCcwCover(meta.coverUrl, state.ccwCropPos).then(function (cropped) {
        meta.coverCropped = cropped;
        state.ccwPublishMeta = meta;
        syncCcwPublishPreview();
      });
    }).catch(function (err) {
      st.className = 'ccw-fetch-status error';
      st.textContent = '读取失败：' + (err && err.message ? err.message : String(err));
    }).then(function () { $('btnFetchCcwMeta').disabled = false; });
  }
  function doPublishCcwWork() {
    var meta = state.ccwPublishMeta;
    if (!meta) { showToast('请先读取作品', '粘贴共创世界链接并点击「读取封面」'); return; }
    if (state.ccwWorks.some(function (w) { return w.oid === meta.oid; })) {
      showAlert('重复作品', '该作品已在推荐广场中，无需重复发布。', { tone: 'danger' }); return;
    }
    var note = $('ccwRecommendNote').value.trim();
    if (isCloud) {
      callRpc('publish_ccw_showcase', {
        p_oid: meta.oid, p_url: meta.url, p_title: meta.title, p_author_name: meta.authorName,
        p_author_avatar: meta.authorAvatar, p_description: meta.description,
        p_cover_url: meta.coverUrl, p_cover_cropped: meta.coverCropped,
        p_crop_pos: state.ccwCropPos, p_recommend_note: note
      }, '已发布到共创广场', '作品「' + meta.title + '」已上架', function (res) {
        if (!res) return;
        $('ccwPublishModal').classList.add('hidden');
        setNav('showcase');
      });
    } else showToast('未连接云端', '正式云端未配置');
  }
  function doToggleCcwLike(workId) {
    var w = ccwWorkById(workId); if (!w) return;
    var myId = state.currentUser && state.currentUser.id;
    var liked = ((state.ccwWorkLikes[workId] || []).indexOf(myId) >= 0);
    if (!isCloud) return;
    callRpc('toggle_ccw_showcase_like', { p_work_id: workId, p_like: !liked },
      liked ? '已取消点赞' : '已点赞', '作品「' + w.title + '」', function (res) {
        if (!res) return;
        if (res.liked) { state.ccwWorkLikes[workId] = (state.ccwWorkLikes[workId] || []).concat([myId]); }
        else { state.ccwWorkLikes[workId] = (state.ccwWorkLikes[workId] || []).filter(function (x) { return x !== myId; }); }
        w.likeCount = res.like_count;
        renderShowcase();
        if (state.ccwDetailId === workId && !$('ccwWorkModal').classList.contains('hidden')) renderCcwWorkModal();
      });
  }
  function doStarCcwWork(workId) {
    var w = ccwWorkById(workId); if (!w) return;
    if (myTodayCcwStar()) {
      showToast('今日已 Star', '每人每天只能 Star 一个作品，明天再来吧'); return;
    }
    if (!isCloud) return;
    callRpc('star_ccw_showcase', { p_work_id: workId }, 'Star 成功', '今日已为「' + w.title + '」投出 Star', function (res) {
      if (!res) return;
      state.ccwWorkStars[state.currentUser.id] = { workId: workId, date: res.star_date || todayChinaDate() };
      w.starCount = res.star_count;
      renderShowcase();
      if (state.ccwDetailId === workId && !$('ccwWorkModal').classList.contains('hidden')) renderCcwWorkModal();
    });
  }
  function doAddCcwComment(workId) {
    var input = $('ccwCommentInput');
    var text = input ? input.value.trim() : '';
    if (!text) { showToast('请输入评论', '写下你的建议或想法后再发送'); return; }
    if (Array.from(text).length > 300) { showAlert('评论过长', '评论最多 300 字', { tone: 'danger' }); return; }
    if (!isCloud) return;
    callRpc('add_ccw_showcase_comment', { p_work_id: workId, p_content: text, p_reply_to: state.ccwCommentReplyTo || null }, null, null, function (res) {
      if (!res) return;
      if (!state.ccwWorkComments[workId]) state.ccwWorkComments[workId] = [];
      state.ccwWorkComments[workId].push({ id: res.id, authorId: state.currentUser.id,
        authorName: state.currentUser.name, content: res.content, replyTo: res.reply_to || '',
        likeCount: 0, time: formatCloudTime(res.created_at) });
      state.ccwCommentReplyTo = '';
      renderShowcase(); renderCcwWorkModal();
    });
  }
  function doToggleCcwCommentLike(workId, commentId) {
    if (!isCloud) return;
    var list = state.ccwWorkComments[workId] || [];
    var c = list.find(function (x) { return x.id === commentId; });
    if (!c) return;
    var myId = state.currentUser && state.currentUser.id;
    var liked = ((state.ccwCommentLikes[commentId] || []).indexOf(myId) >= 0);
    callRpc('toggle_ccw_showcase_comment_like', { p_comment_id: commentId, p_like: !liked }, null, null, function (res) {
      if (!res) return;
      if (res.liked) state.ccwCommentLikes[commentId] = (state.ccwCommentLikes[commentId] || []).concat([myId]);
      else state.ccwCommentLikes[commentId] = (state.ccwCommentLikes[commentId] || []).filter(function (x) { return x !== myId; });
      c.likeCount = res.like_count;
      renderCcwWorkModal();
    });
  }
  function deleteCcwCommentRemote(commentId) {
    return api('/rest/v1/rpc/delete_ccw_showcase_comment', {
      method: 'POST', headers: cloudHeaders(), body: JSON.stringify({ p_comment_id: commentId })
    }).catch(function (err) {
      var msg = String((err && err.message) || err);
      if (!/Could not find the function|does not exist/i.test(msg)) throw err;
      return api('/rest/v1/ccw_showcase_comments?id=eq.' + encodeURIComponent(commentId), {
        method: 'DELETE', headers: cloudHeaders()
      });
    });
  }
  function deleteCcwWorkRemote(workId) {
    return api('/rest/v1/rpc/delete_ccw_showcase', {
      method: 'POST', headers: cloudHeaders(), body: JSON.stringify({ p_work_id: workId })
    }).catch(function (err) {
      var msg = String((err && err.message) || err);
      if (!/Could not find the function|does not exist/i.test(msg)) throw err;
      return api('/rest/v1/ccw_showcase?id=eq.' + encodeURIComponent(workId), {
        method: 'DELETE', headers: cloudHeaders()
      });
    });
  }
  function doDeleteCcwComment(workId, commentId) {
    askConfirm('删除评论', '确定删除这条评论？回复它的评论将保留并显示原有文字。', { tone: 'danger' }).then(function (ok) {
      if (!ok || !isCloud) return;
      deleteCcwCommentRemote(commentId).then(function () {
        showToast('评论已删除', '');
        state.ccwWorkComments[workId] = (state.ccwWorkComments[workId] || []).filter(function (x) { return x.id !== commentId; });
        if (state.ccwCommentReplyTo === commentId) state.ccwCommentReplyTo = '';
        renderShowcase(); renderCcwWorkModal();
        scheduleRefresh();
      }).catch(function (err) { showAlert('操作失败', String((err && err.message) || err), { tone: 'danger' }); });
    });
  }
  function doDeleteCcwWork(workId) {
    var w = ccwWorkById(workId); if (!w) return;
    askConfirm('删除作品', '确定从共创广场移除「' + w.title + '」？该作品的点赞、Star 与评论会一并删除。', { tone: 'danger' }).then(function (ok) {
      if (!ok || !isCloud) return;
      deleteCcwWorkRemote(workId).then(function () {
        showToast('作品已删除', '');
        state.ccwWorks = state.ccwWorks.filter(function (x) { return x.id !== workId; });
        delete state.ccwWorkComments[workId]; delete state.ccwWorkLikes[workId];
        if (state.ccwDetailId === workId) { state.ccwDetailId = null; $('ccwWorkModal').classList.add('hidden'); }
        $('ccwMenuModal').classList.add('hidden');
        renderShowcase();
        scheduleRefresh();
      }).catch(function (err) { showAlert('操作失败', String((err && err.message) || err), { tone: 'danger' }); });
    });
  }
  var CCW_MENU_ICONS = {
    detail: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    forward: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5a2.5 2.5 0 0 1-2.5 2.5H8l-4.5 3.5V5.5A2.5 2.5 0 0 1 6 3h12a2.5 2.5 0 0 1 2.5 2.5z"/><path d="M8.5 11h7M12.5 8.5 15 11l-2.5 2.5"/></svg>',
    open: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18.5 14v4.5a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 18.5V7A1.5 1.5 0 0 1 5.5 5.5H10"/></svg>',
    delete: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h15M9.5 7V5.2h5V7M6.5 7l.9 12.2a1.4 1.4 0 0 0 1.4 1.3h6.4a1.4 1.4 0 0 0 1.4-1.3L17.5 7M10 11v6M14 11v6"/></svg>'
  };
  function openCcwMenuModal(workId) {
    var w = ccwWorkById(workId); if (!w) return;
    state.ccwMenuWorkId = workId;
    var myId = state.currentUser && state.currentUser.id;
    var canDelete = w.creatorId === myId;
    var items = [
      { act: 'detail', label: '查看作品详情' },
      { act: 'forward', label: '转发到聊天' },
      { act: 'open', label: '前往共创世界试玩' }
    ];
    if (canDelete) items.push({ act: 'delete', label: '删除作品', danger: true });
    var cap = $('ccwMenuCaption');
    if (cap) cap.textContent = w.title;
    $('ccwMenuList').innerHTML = items.map(function (it) {
      return '<button type="button" class="ccw-menu-item' + (it.danger ? ' danger' : '') + '" data-mact="' + it.act + '">' +
        '<span class="ccw-menu-ico">' + (CCW_MENU_ICONS[it.act] || '') + '</span><span>' + it.label + '</span></button>';
    }).join('');
    $('ccwMenuModal').classList.remove('hidden');
  }
  function doCcwMenuAction(act) {
    var workId = state.ccwMenuWorkId; if (!workId) return;
    $('ccwMenuModal').classList.add('hidden');
    if (act === 'detail') openCcwWorkModal(workId);
    else if (act === 'forward') openCcwForwardModal(workId);
    else if (act === 'delete') doDeleteCcwWork(workId);
    else if (act === 'open') { var w = ccwWorkById(workId); if (w) window.open(w.url, '_blank', 'noopener'); }
  }
  function openCcwForwardModal(workId) {
    var w = ccwWorkById(workId); if (!w) return;
    state.ccwForwardWorkId = workId;
    $('ccwForwardHint').textContent = '将「' + w.title + '」以可点击的作品卡片发送到任意聊天。';
    var convs = state.conversations.filter(function (c) { return !c.isAssistant; });
    $('ccwForwardList').innerHTML = convs.length ? convs.map(function (c) {
      return '<button type="button" class="ccw-forward-item" data-fconv="' + escapeHtml(c.id) + '">' +
        convAvatarHtml(c) + '<span class="ccw-forward-name">' + escapeHtml(convDisplayName(c)) + '</span>' +
        '<small>' + (c.type === 'group' ? '群聊' : '单聊') + '</small></button>';
    }).join('') : '<p class="hint">暂无可转发的会话</p>';
    $('ccwForwardModal').classList.remove('hidden');
  }
  function doForwardCcwWork(convId) {
    var w = ccwWorkById(state.ccwForwardWorkId); if (!w || !isCloud) return;
    var card = { type: 'showcase', title: w.title, body: (w.recommendNote || w.description || '来自共创世界编程作品推荐广场').slice(0, 300),
      accent: 'amber', actionLabel: '前往共创世界试玩', actionUrl: w.url, cover: w.coverCropped || w.coverUrl || '' };
    cloudSendMessage(convId, w.title, 'forward', { card: card }).then(function (msg) {
      if (!state.messages[convId]) state.messages[convId] = [];
      state.messages[convId].push(msg);
      $('ccwForwardModal').classList.add('hidden');
      renderConversations(); renderChat();
      showToast('已转发到聊天', '作品卡片已发送至「' + convDisplayName(state.conversations.find(function (c) { return c.id === convId; }) || {}) + '」');
    }).catch(function (err) { showAlert('转发失败', err.message, { tone: 'danger' }); });
  }
  $('btnOpenCcwPublish').addEventListener('click', openCcwPublishModal);
  $('btnFetchCcwMeta').addEventListener('click', doFetchCcwMeta);
  $('ccwWorkUrl').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doFetchCcwMeta(); } });
  $('btnConfirmCcwPublish').addEventListener('click', doPublishCcwWork);
  Array.prototype.forEach.call(document.querySelectorAll('[data-ccrop]'), function (btn) {
    btn.addEventListener('click', function () {
      var pos = btn.getAttribute('data-ccrop');
      if (state.ccwCropPos === pos) return;
      state.ccwCropPos = pos;
      var meta = state.ccwPublishMeta;
      if (!meta || !meta.coverUrl) { syncCcwPublishPreview(); return; }
      cropCcwCover(meta.coverUrl, pos).then(function (cropped) {
        state.ccwPublishMeta.coverCropped = cropped;
        syncCcwPublishPreview();
      });
    });
  });
  $('showcaseFilters').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-ssort]'); if (!btn) return;
    state.ccwSort = btn.getAttribute('data-ssort'); renderShowcase();
  });
  $('showcaseGrid').addEventListener('click', function (e) {
    var card = e.target.closest('[data-work]'); if (!card) return;
    var workId = card.getAttribute('data-work');
    var actEl = e.target.closest('[data-wact]');
    var act = actEl ? actEl.getAttribute('data-wact') : (e.target.closest('a') ? '' : 'detail');
    if (act === 'like') doToggleCcwLike(workId);
    else if (act === 'star') doStarCcwWork(workId);
    else if (act === 'detail') openCcwWorkModal(workId);
    else if (act === 'menu') openCcwMenuModal(workId);
  });
  $('ccwWorkBody').addEventListener('click', function (e) {
    var cact = e.target.closest('[data-cact]');
    if (cact && state.ccwDetailId) {
      var ca = cact.getAttribute('data-cact'), cid = cact.getAttribute('data-cid');
      if (ca === 'reply') {
        state.ccwCommentReplyTo = cid;
        renderCcwWorkModal();
        var ci = $('ccwCommentInput'); if (ci) ci.focus();
      } else if (ca === 'like') doToggleCcwCommentLike(state.ccwDetailId, cid);
      else if (ca === 'delete') doDeleteCcwComment(state.ccwDetailId, cid);
      return;
    }
    if (e.target.id === 'btnCancelCcwReply') { state.ccwCommentReplyTo = ''; renderCcwWorkModal(); return; }
    var actEl = e.target.closest('[data-dact]');
    if (actEl && state.ccwDetailId) {
      var act = actEl.getAttribute('data-dact');
      if (act === 'like') doToggleCcwLike(state.ccwDetailId);
      else if (act === 'star') doStarCcwWork(state.ccwDetailId);
      else if (act === 'forward') openCcwForwardModal(state.ccwDetailId);
      else if (act === 'menu') openCcwMenuModal(state.ccwDetailId);
      return;
    }
    if (e.target.id === 'btnSendCcwComment' && state.ccwDetailId) doAddCcwComment(state.ccwDetailId);
  });
  $('ccwWorkBody').addEventListener('keydown', function (e) {
    if (e.target.id === 'ccwCommentInput' && e.key === 'Enter' && state.ccwDetailId) {
      e.preventDefault(); doAddCcwComment(state.ccwDetailId);
    }
  });
  $('ccwMenuList').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-mact]'); if (btn) doCcwMenuAction(btn.getAttribute('data-mact'));
  });
  $('ccwForwardList').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-fconv]'); if (btn) doForwardCcwWork(btn.getAttribute('data-fconv'));
  });

  /* ---------------- 导航与 PWA ---------------- */
  function setNav(name) {
    if (name === 'admin' && !isManager()) name = 'chat';
    hideProfileHoverCard();
    Array.prototype.forEach.call(document.querySelectorAll('.rail-btn'), function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === name);
    });
    ['chat', 'contacts', 'announcements', 'tasks', 'notices', 'feedback', 'shop', 'moments', 'showcase', 'teams', 'admin', 'settings'].forEach(function (n) {
      var el = $('page' + n.charAt(0).toUpperCase() + n.slice(1));
      if (el) el.classList.toggle('hidden', n !== name);
    });
    if (name === 'notices') { markAllNoticesRead(); renderNotices(); }
    if (name === 'announcements') renderAnnouncementFeed();
    if (name === 'feedback') renderFeedbackPage();
    if (name === 'shop') renderShop();
    if (name === 'moments') renderMoments();
    if (name === 'teams') renderTeams();
    if (name === 'admin') { if (state.adminTab === 'feedbacks') markFeedbackSeen(null); renderAdmin(); updateBadges(); }
    if (name === 'showcase') renderShowcase();
    if (name === 'settings') renderSettingsPane();
    if (name === 'tasks') { renderProjects(); renderTodos(); }
    if (name === 'chat') renderConversations();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.rail-btn'), function (btn) {
    btn.addEventListener('click', function () { setNav(btn.getAttribute('data-nav')); });
  });
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredInstallPrompt = e;
  });
  $('btnInstallPwa').addEventListener('click', function () {
    if (deferredInstallPrompt) { deferredInstallPrompt.prompt(); deferredInstallPrompt.userChoice.then(function () { deferredInstallPrompt = null; }); }
    else showToast('安装提示', '请使用浏览器菜单中的「安装此应用」');
  });

  /* ---------------- 弹窗通用关闭（含所有右上角 ×） ---------------- */
  function closeModalById(id) {
    var el = document.getElementById(id);
    if (el) el.classList.add('hidden');
    if (id === 'ccwBindModal') stopCcwBindPoll();
    if (id === 'ccwTopupModal') stopCcwDonationPoll();
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (btn) {
    btn.addEventListener('click', function () { closeModalById(btn.getAttribute('data-close')); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('.modal-backdrop'), function (backdrop) {
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModalById(backdrop.id);
    });
  });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var open = document.querySelector('.modal-backdrop:not(.hidden)');
      if (open) { closeModalById(open.id); return; }
      $('contextMenu').classList.add('hidden');
      $('composerMoreMenu').classList.add('hidden');
      $('emojiPicker').classList.add('hidden');
      $('reactionPicker').classList.add('hidden');
      $('mentionPopover').classList.add('hidden');
    }
  });
  // 点击菜单项或任意空白处自动收起三个点菜单、表情选择器等浮层
  var FLOAT_LAYERS = ['composerMoreMenu', 'emojiPicker', 'reactionPicker', 'mentionPopover'];
  document.addEventListener('click', function (e) {
    var t = e.target;
    var inLayer = t.closest('#composerMoreMenu, #emojiPicker, #reactionPicker, #mentionPopover');
    var triggerLayer = t.closest('#btnComposerMore') ? 'composerMoreMenu'
      : t.closest('#btnEmoji') ? 'emojiPicker'
      : t.closest('#btnMention') ? 'mentionPopover' : null;
    var onMenuItem = !!t.closest('#composerMoreMenu button, #mentionPopover button');
    FLOAT_LAYERS.forEach(function (id) {
      var el = $(id);
      if (!el) return;
      if (onMenuItem || (!inLayer && !triggerLayer) || (triggerLayer && triggerLayer !== id)) {
        el.classList.add('hidden');
        if (id === 'composerMoreMenu') $('btnComposerMore').classList.remove('active');
      }
    });
    var ctxTrigger = t.closest('#btnComposerMore, [data-gsm-more], #railAvatar');
    if (!t.closest('#contextMenu') && !ctxTrigger) closeContextMenu();
  });

  /* ---------------- 聊天消息区拖拽（上下 + 左右，均带临界范围） ---------------- */
  function initChatResizer() {
    var page = $('pageChat'), chat = $('chatPanel'), rx = $('chatResizerX'), ry = $('chatResizerY'), win = $('appWindow');
    if (!page || !chat || !rx || !ry) return;
    var WKEY = 'tf_chat_width_v44', HKEY = 'tf_chat_height_v44', MIN_W = 360, MIN_H = 280;
    var savedW = Number(readJson(WKEY, 0)), savedH = Number(readJson(HKEY, 0));
    function maxW() {
      var conv = page.querySelector('.conversation-panel');
      var det = $('detailPanel');
      var used = (conv ? conv.getBoundingClientRect().width : 320) + 7 +
        (det && !det.classList.contains('hidden') ? det.getBoundingClientRect().width : 0);
      return Math.max(MIN_W, (win ? win.clientWidth : window.innerWidth) - used);
    }
    function maxH() { return Math.max(MIN_H, (win ? win.clientHeight : window.innerHeight) - 36 - 20); }
    function applyW(w, save) {
      var m = maxW(), cur = Math.min(m, Math.max(MIN_W, isFinite(w) && w > 0 ? w : m));
      chat.style.setProperty('--chat-width', Math.round(cur) + 'px');
      chat.classList.toggle('is-x-resized', m - cur > 2);
      if (save) writeJson(WKEY, Math.round(cur));
    }
    function applyH(h, save) {
      var cur = Math.min(maxH(), Math.max(MIN_H, isFinite(h) && h > 0 ? h : maxH()));
      chat.style.setProperty('--chat-height', Math.round(cur) + 'px');
      chat.classList.add('is-y-resized');
      if (save) writeJson(HKEY, Math.round(cur));
    }
    if (savedW > 0) applyW(savedW, false);
    if (savedH > 0) applyH(savedH, false);
    var dx = false, startX = 0, startW = 0;
    rx.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dx = true; startX = e.clientX; startW = chat.getBoundingClientRect().width;
      rx.classList.add('dragging'); page.classList.add('is-resizing');
      try { rx.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    rx.addEventListener('pointermove', function (e) { if (dx) applyW(startW + (e.clientX - startX), false); });
    function endX(e) {
      if (!dx) return;
      dx = false; rx.classList.remove('dragging'); page.classList.remove('is-resizing');
      try { rx.releasePointerCapture(e.pointerId); } catch (err) {}
      writeJson(WKEY, Math.round(chat.getBoundingClientRect().width));
    }
    rx.addEventListener('pointerup', endX);
    rx.addEventListener('pointercancel', endX);
    rx.addEventListener('dblclick', function () { chat.classList.remove('is-x-resized'); writeJson(WKEY, 0); });
    var dy = false, startY = 0, startH = 0;
    ry.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dy = true; startY = e.clientY; startH = chat.getBoundingClientRect().height;
      ry.classList.add('dragging'); page.classList.add('is-resizing-y');
      try { ry.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    ry.addEventListener('pointermove', function (e) { if (dy) applyH(startH + (e.clientY - startY), false); });
    function endY(e) {
      if (!dy) return;
      dy = false; ry.classList.remove('dragging'); page.classList.remove('is-resizing-y');
      try { ry.releasePointerCapture(e.pointerId); } catch (err) {}
      writeJson(HKEY, Math.round(chat.getBoundingClientRect().height));
    }
    ry.addEventListener('pointerup', endY);
    ry.addEventListener('pointercancel', endY);
    ry.addEventListener('dblclick', function () {
      chat.classList.remove('is-y-resized'); chat.style.removeProperty('--chat-height'); writeJson(HKEY, 0);
    });
    function clampLayout() {
      if (Number(readJson(WKEY, 0)) > 0 || chat.classList.contains('is-x-resized')) applyW(chat.getBoundingClientRect().width, false);
      if (chat.classList.contains('is-y-resized')) applyH(chat.getBoundingClientRect().height, false);
    }
    window.addEventListener('resize', clampLayout);
    window.addEventListener('tf-layout-change', clampLayout);
  }

  /* ---------------- 输入区高度拖拽（带上下限，双击恢复默认） ---------------- */
  function initComposerResizer() {
    var composer = $('composer'), handle = $('composerResizerY'), input = $('messageInput');
    if (!composer || !handle || !input) return;
    var KEY = 'tf_composer_input_h_v46', MIN = 46, DEFAULT = 46, MAX_ABS = 340;
    function maxH() {
      var win = $('appWindow');
      var chrome = Math.max(0, composer.getBoundingClientRect().height - input.getBoundingClientRect().height);
      var available = (win ? win.clientHeight : window.innerHeight) - chrome - 210;
      return Math.max(MIN, Math.min(MAX_ABS, available));
    }
    function apply(h, save) {
      var cur = Math.min(maxH(), Math.max(MIN, isFinite(h) && h > 0 ? h : DEFAULT));
      input.style.height = Math.round(cur) + 'px';
      if (save) writeJson(KEY, Math.round(cur));
    }
    apply(Number(readJson(KEY, DEFAULT)), false);
    var dragging = false, startY = 0, startH = 0;
    handle.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; startY = e.clientY; startH = input.getBoundingClientRect().height;
      handle.classList.add('dragging');
      try { handle.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    handle.addEventListener('pointermove', function (e) { if (dragging) apply(startH - (e.clientY - startY), false); });
    function end(e) {
      if (!dragging) return;
      dragging = false; handle.classList.remove('dragging');
      try { handle.releasePointerCapture(e.pointerId); } catch (err) {}
      writeJson(KEY, Math.round(input.getBoundingClientRect().height));
    }
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
    handle.addEventListener('dblclick', function () { apply(DEFAULT, true); });
    window.addEventListener('resize', function () { apply(Number(readJson(KEY, DEFAULT)), false); });
  }

  /* ---------------- 左侧栏分界拖拽（带临界范围） ---------------- */
  function initPanelResizer() {
    var page = $('pageChat'), handle = $('panelResizer'), win = $('appWindow');
    if (!page || !handle) return;
    var KEY = 'tf_conv_width_v29';
    var MIN = 290, MAX = 400, DEFAULT = 320;
    var saved = Number(readJson(KEY, DEFAULT));
    var current = Math.min(MAX, Math.max(MIN, isFinite(saved) && saved > 0 ? saved : DEFAULT));

    function detailWidth() {
      var d = $('detailPanel');
      return d && !d.classList.contains('hidden') ? (d.classList.contains('is-manage') ? 352 : 244) : 0;
    }
    function effectiveMax() {
      var avail = (win ? win.clientWidth : window.innerWidth) - 54 - 7 - detailWidth() - 300;
      return Math.max(MIN, Math.min(MAX, avail));
    }
    function apply(width, save) {
      current = Math.min(effectiveMax(), Math.max(MIN, width));
      page.style.setProperty('--conv-width', Math.round(current) + 'px');
      handle.setAttribute('aria-valuenow', String(Math.round(current)));
      if (save) writeJson(KEY, Math.round(current));
    }
    apply(current, false);

    var dragging = false, startX = 0, startW = 0;
    handle.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; startX = e.clientX; startW = current;
      handle.classList.add('dragging'); page.classList.add('is-resizing');
      try { handle.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    handle.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      apply(startW + (e.clientX - startX), false);
    });
    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      handle.classList.remove('dragging'); page.classList.remove('is-resizing');
      try { handle.releasePointerCapture(e.pointerId); } catch (err) {}
      writeJson(KEY, Math.round(current));
    }
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
    handle.addEventListener('dblclick', function () { apply(DEFAULT, true); });
    window.addEventListener('resize', function () { apply(current, false); });
  }

  /* ---------------- 启动 ---------------- */
  // 清理早期体验版残留在浏览器中的本地账号与会话镜像，正式版仅以云端为准
  ['teamflow_local_state_v2', 'teamflow_accounts_v1', 'teamflow_supabase_config', 'teamflow_purge_done_v3'].forEach(function (k) {
    try { localStorage.removeItem(k); } catch (e) {}
  });
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  }
  bindSettings();
  initPanelResizer();
  updateModeBadge();
  setMaximized(true);
  initChatResizer();
  initComposerResizer();
  showWindow();
  if (isCloud && session && session.access_token) {
    var fresh = (!session.expires_at || session.expires_at - Date.now() > 120000)
      ? Promise.resolve() : cloudRefreshSession();
    fresh.then(function () { return api('/auth/v1/user', { headers: cloudHeaders() }); })
      .then(cloudBootstrap).then(enterApp).catch(function () {
        session = null; localStorage.removeItem(SESSION_KEY); resetToLogin();
      });
  }
})();
