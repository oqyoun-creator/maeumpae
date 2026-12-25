// 점검용: 글꼴 묶음 일부(110·114)를 늦게 보내거나 한동안 실패시킴
export async function onRequest({request}){
  const u=new URL(request.url),q=u.searchParams,m=q.get('m'),p=+q.get('p')||0,UA='Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36';
  const f=q.get('f');
  if(f){ if(!/^[\w./-]+$/.test(f))return new Response('',{status:400});
    if(m==='slow')await new Promise(r=>setTimeout(r,4000));
    if(m==='fail'&&Date.now()<p+2000||m==='dead')return new Response('x',{status:503,headers:{'cache-control':'no-store'}});
    const r=await fetch('https://fonts.gstatic.com/s/nanummyeongjo/'+f);return new Response(r.body,{headers:{'content-type':'font/woff2','cache-control':'no-store'}}); }
  const r=await fetch('https://fonts.googleapis.com/css2?family=Nanum+Myeongjo:wght@400;700;800&family=Nanum+Pen+Script&family=Noto+Sans+KR:wght@400;500;700&display=swap',{headers:{'user-agent':UA}});
  let t=await r.text(); t=t.replace(/https:\/\/fonts\.gstatic\.com\/s\/nanummyeongjo\/([\w./-]+?\.(110|114)\.woff2)/g,(_,a)=>`/tfont?m=${m}&p=${p}&f=${a}`);
  return new Response(t,{headers:{'content-type':'text/css','cache-control':'no-store'}});
}
