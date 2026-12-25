// 링크별 카톡 미리보기: 감사패 이름·기록에 맞춰 og 태그를 서버에서 바꿔 준다.
import '../js/kinds.js';
const SB = 'https://rngsszebwkjanpibjsvf.supabase.co';
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJuZ3NzemVid2tqYW5waWJqc3ZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4NDY2NTgsImV4cCI6MjExMjQyMjY1OH0.fUQBVoCwoqsrT3kmuAoaFofwI_m27AfEui44hw5YSKg';
const GN = { single: '싱글 기념패', even: '이븐파 기념패', holeinone: '홀인원 기념패', eagle: '이글 기념패', best: '라이프 베스트 기념패' };

const hon=n=>{n=String(n||'').trim();return /님$/.test(n)?n:n+' 님';};

export async function onRequest(ctx) {
  const res = await ctx.next();
  const url = new URL(ctx.request.url), id = url.searchParams.get('id');
  if (!id || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  let P = null;
  try {
    const r = await fetch(`${SB}/rest/v1/rpc/maeum_get`, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'content-type': 'application/json' }, body: JSON.stringify({ p_id: id }) });
    if (r.ok) P = await r.json();
  } catch (e) { /* 실패하면 기본 미리보기 */ }
  if (!P || !P.content) return res;
  const c = P.content;
  let title, desc, img;
  if (P.kind === 'golf') {
    const g = c.golf || {};
    title = `${c.name}의 ${GN[globalThis.MaeumKinds ? globalThis.MaeumKinds.golfKey(c) : g.type] || '골프 기념패'}`;
    const rec = (g.type === 'holeinone' || g.type === 'eagle') ? `${g.hole || ''}번 홀${g.dist ? ' · ' + g.dist : ''}` : `${g.score || ''}타`;
    desc = [rec, g.club, c.date].filter(Boolean).join(' · ') + ' — 열어서 돌려보고 축하 한마디를 남겨 주세요.';
    img = P.og_at ? `${SB}/storage/v1/object/public/maeum-og/${id}.jpg?v=${Date.parse(P.og_at)}` : `${url.origin}/og-golf.jpg`;
  } else {
    const t = (c.title || '감사패').replace(/\s/g, ''), K = globalThis.MaeumKinds, lk = K ? K.lookOf(t) : '', rec = K ? lk === 'rec' : /^(월척패|대물패|기록패|완등패|등정패|종주패)$/.test(t), promo = K ? (lk === 'promo' || lk === 'family') : (/축하패$/.test(t) || /^(환갑|칠순|팔순|결혼|생신).*패$/.test(t)), award = /상$/.test(t);
    title = rec ? `${c.name}의 ${t}` : `${hon(c.name)}께 드리는 ${t}`;
    desc = rec ? [c.role, c.date].filter(Boolean).join(' · ') + ' — 열어서 돌려보고 축하 한마디를 남겨 주세요.'
      : (c.from ? `${c.from} 드림 · ` : '') + (award ? '손가락으로 돌려보는 3D 시상패. 뒷면 롤링페이퍼에 축하 한마디 남겨 주세요.' : promo ? '손가락으로 돌려보는 3D 축하패. 뒷면 롤링페이퍼에 축하 한마디 남겨 주세요.' : '손가락으로 돌려보는 3D 감사패. 뒷면 롤링페이퍼에 한마디 남겨 주세요.');
    img = P.og_at ? `${SB}/storage/v1/object/public/maeum-og/${id}.jpg?v=${Date.parse(P.og_at)}` : `${url.origin}/og.jpg`;
  }
  const set = v => ({ element(e) { e.setAttribute('content', v); } });
  const out = new HTMLRewriter()
    .on('meta[property="og:title"]', set(title))
    .on('meta[property="og:description"]', set(desc))
    .on('meta[property="og:image"]', set(img))
    .on('title', { element(e) { e.setInnerContent(title + ' — 마음패'); } })
    .transform(res);
  const h = new Headers(out.headers); h.set('Cache-Control', 'public, max-age=60');
  return new Response(out.body, { status: out.status, headers: h });
}
