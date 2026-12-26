/* 마음패 서버 연결 — Supabase RPC와 AI 함수 */
(function () {
  const SB = 'https://rngsszebwkjanpibjsvf.supabase.co';
  const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJuZ3NzemVid2tqYW5waWJqc3ZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4NDY2NTgsImV4cCI6MjExMjQyMjY1OH0.fUQBVoCwoqsrT3kmuAoaFofwI_m27AfEui44hw5YSKg';
  const H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'content-type': 'application/json' };
  async function post(url, body, ms = 20000) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
    try {
      const r = await fetch(url, { method: 'POST', headers: H, body: JSON.stringify(body), signal: ac.signal });
      const txt = await r.text(); let d = null; try { d = txt ? JSON.parse(txt) : null; } catch (e) { d = txt; }
      if (!r.ok) throw new Error((d && (d.message || d.error)) || ('HTTP ' + r.status));
      return d;
    } finally { clearTimeout(t); }
  }
  const rpc = (fn, args) => post(`${SB}/rest/v1/rpc/${fn}`, args);
  const ai = body => post(`${SB}/functions/v1/maeum-ai`, body, 30000);
  const og = body => post(`${SB}/functions/v1/maeum-og`, body, 30000);

  // 내가 만든 감사패·내가 남긴 메시지를 이 기기에 기억
  const LS = 'maeum.v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } };
  const save = o => { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} };
  const store = {
    mine() { return load().mine || []; },
    addMine(p) { const o = load(); o.mine = [p, ...(o.mine || []).filter(x => x.id !== p.id)].slice(0, 50); save(o); },
    msg(id) { return (load().msgs || {})[id] || null; },
    setMsg(id, v) { const o = load(); o.msgs = o.msgs || {}; if (v) o.msgs[id] = v; else delete o.msgs[id]; save(o); },
    draft() { return load().draft || null; },
    setDraft(d) { const o = load(); o.draft = d; save(o); }
  };

  const today = () => { const d = new Date(); return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`; };
  const serial = (p, n) => { const c = (p.created_at || '').slice(0, 10).replace(/-/g, ''); return `No. ${c || '00000000'}-${(p.id || '').toUpperCase().slice(0, 4)}`; };
  const base = () => location.origin + location.pathname.replace(/[^/]*$/, '');
  const links = p => ({
    view: `${base()}p.html?id=${p.id}`,
    write: `${base()}p.html?id=${p.id}&w=${encodeURIComponent(p.write)}`,
    admin: p.admin ? `${base()}p.html?id=${p.id}&a=${encodeURIComponent(p.admin)}` : null
  });
  async function share(title, text, url) {
    if (navigator.share) { try { await navigator.share({ title, text, url }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; } }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); return 'copied'; } catch (e) { return 'fail'; }
  }
  // ---- 사용 기록 (이름·연락처 없이 기기마다 임의 번호만) ----
  // ?me=1 을 한 번 열면 이 기기는 운영자 기기로 표시돼 현황에서 빠져요. ?me=0 이면 해제.
  try { const m = new URLSearchParams(location.search).get('me'); if (m === '1') localStorage.setItem('maeum.me', '1'); else if (m === '0') localStorage.removeItem('maeum.me'); } catch (e) {}
  const AB = 'abcdefghijklmnopqrstuvwxyz0123456789';
  function dev() {
    let d = null; try { d = localStorage.getItem('maeum.dev'); } catch (e) {}
    if (!d || !/^[a-z0-9]{12}$/.test(d)) {
      const a = new Uint8Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.random() * 256);
      d = Array.from(a, b => AB[b % 36]).join(''); try { localStorage.setItem('maeum.dev', d); } catch (e) {}
    }
    return d;
  }
  function tag(id) {
    if (location.hostname !== 'maeumpae.pages.dev') return 'test';
    try { if (localStorage.getItem('maeum.me') === '1') return 'me'; } catch (e) {}
    return id && store.mine().some(x => x.id === id) ? 'maker' : '';
  }
  // 어느 SNS 글에서 왔는지: 주소 끝 ?f=insta 같은 표시만 읽어 첫 화면·만들기 기록에 붙여요. 정해 둔 이름 밖의 값은 버려요.
  const FROM = ['insta', 'threads', 'blog', 'kakao', 'cafe', 'fb', 'event', 'words', 'congrats', 'bye', 'shorts'];
  function from() {
    let f = null; try { f = (new URLSearchParams(location.search).get('f') || '').toLowerCase(); } catch (e) {}
    try { if (FROM.includes(f)) sessionStorage.setItem('maeum.f', f); else f = sessionStorage.getItem('maeum.f'); } catch (e) {}
    return FROM.includes(f) ? f : null;
  }
  // 실패해도 화면에는 아무 영향 없음. 페이지를 떠나는 순간에도 가도록 keepalive.
  function track(ev, o = {}) {
    try {
      fetch(`${SB}/rest/v1/rpc/maeum_track`, { method: 'POST', headers: H, keepalive: true,
        body: JSON.stringify({ p_ev: ev, p_id: o.id || null, p_dev: dev(), p_src: o.src || (ev === 'home' || ev === 'create' ? from() : null), p_role: o.role || null, p_tag: tag(o.id) }) }).catch(() => {});
    } catch (e) {}
  }
  const like = id => rpc('maeum_like', { p_id: id, p_dev: dev(), p_tag: tag(id) });
  const live = () => location.hostname === 'maeumpae.pages.dev';
  window.Maeum = { rpc, ai, og, store, today, serial, links, share, track, like, live };
})();
