// 마음패 골프 기록 읽기 — 홀별 파와 타수로 어울리는 패를 찾아요 (규칙 계산만, AI·서버 안 씀)
// 패 종류 더하기: TYPES에 한 줄 + 스코어로 알 수 있는 기록이면 find()에 규칙 한 줄. 순서는 ORDER.
// hole: 한 홀을 기념하는 패(홀 번호가 크게), 아니면 라운드 전체를 기념하는 패(타수가 크게)
(function(g){
const TYPES={
 holeinone:{chip:'홀인원',title:'홀 인 원',name:'홀인원',hole:1},
 albatross:{chip:'알바트로스',title:'알 바 트 로 스',name:'알바트로스',hole:1},
 eagle:{chip:'이글',title:'이 글 패',name:'이글',hole:1},
 under:{chip:'언더파',title:'언 더 파 패',name:'언더파'},
 even:{chip:'이븐파',title:'이 븐 파 패',name:'이븐파'},
 cycle:{chip:'사이클 버디',title:'사 이 클 버 디 패',name:'사이클 버디'},
 single:{chip:'싱글',title:'싱 글 패',name:'싱글'},
 birdie:{chip:'버디',title:'버 디 패',name:'버디'},
 nodouble:{chip:'무더블보기',title:'무 더 블 보 기 패',name:'무더블보기'},
 break90:{chip:'90타 깨기',title:'90타 깨 기 패',name:'90타 깨기'},
 comeback:{chip:'뒷심',title:'뒷 심 패',name:'뒷심'},
 break100:{chip:'100타 깨기',title:'100타 깨 기 패',name:'100타 깨기'},
 best:{chip:'라이프 베스트',title:'베 스 트 패',name:'라이프 베스트'},
 round:{chip:'라운드 기념',title:'라 운 드 기 념 패',name:'라운드'}};
const ORDER=['holeinone','albatross','under','even','eagle','cycle','single','birdie','nodouble','break90','comeback','break100'];
// 스코어만으로 알 수 없는 뜻은 만드는 분이 고름. year(올해 최고)는 이븐파·이글의 기본값
const MARKS={year:'올해 최고',first:'생애 첫',best:'라이프 베스트'};
const DEFPAR=[4,5,4,3,4,4,3,4,5,4,4,3,5,4,4,3,5,4];
const T=v=>String(v||'').replace(/\s/g,'');
const num=v=>v===''||v==null||!Number.isFinite(+v)||+v<=0?null:+v;
const list=(a,b)=>Array.from({length:18},(_,i)=>num((a||[])[i])??(b?b[i]:null));
const where=i=>i<9?`${i+1}번 홀`:`후반 ${i-8}번 홀(${i+1}번)`;

function read(par,card){
  const P=list(par,DEFPAR),S=list(card),in_=[...S.keys()].filter(i=>S[i]!=null),d=i=>S[i]-P[i];
  const sum=(a,x,y)=>a.slice(x,y).reduce((p,v)=>p+(v||0),0),full=(x,y)=>S.slice(x,y).every(v=>v!=null);
  const f={par:P,card:S,n:in_.length,done:in_.length===18,total:sum(S,0,18),out:sum(S,0,9),inn:sum(S,9,18),outDone:full(0,9),inDone:full(9,18),
    parTotal:sum(P,0,18),parOut:sum(P,0,9),parIn:sum(P,9,18),diff:in_.reduce((p,i)=>p+d(i),0),
    ace:in_.filter(i=>S[i]===1),albatross:in_.filter(i=>S[i]!==1&&d(i)<=-3),eagle:in_.filter(i=>S[i]!==1&&d(i)===-2),
    birdie:in_.filter(i=>S[i]!==1&&d(i)===-1),pars:in_.filter(i=>d(i)===0),bogey:in_.filter(i=>d(i)===1),over:in_.filter(i=>d(i)>=2)};
  f.gain=(f.out-f.parOut)-(f.inn-f.parIn); // 전반보다 후반에 줄인 타수 (파 차이를 뺀 값)
  return f;
}
// 스코어에서 찾은 패 목록, 먼저 권할 순서대로 [{type,why,hole}]
function find(f){
  const r={},hole=(k,a,w)=>{if(a.length)r[k]={type:k,hole:a[0]+1,why:a.length>1?`${where(a[0])} 등 ${a.length}번`:w(a[0])};};
  const shot=i=>`${where(i)} 파${f.par[i]}에서 ${f.card[i]}타`;
  hole('holeinone',f.ace,i=>`${where(i)}에서 한 번에`);hole('albatross',f.albatross,shot);hole('eagle',f.eagle,shot);
  if(f.done){const add=(k,ok,why)=>{if(ok)r[k]={type:k,why};},real=f.parTotal>=68; // 파3 코스는 타수 기록에서 뺌
    add('under',f.diff<0,`파 ${f.parTotal}에 ${f.total}타, ${-f.diff}타 적게`);
    add('even',f.diff===0,`파 ${f.parTotal}에 꼭 맞춘 ${f.total}타`);
    add('cycle',[3,4,5].every(p=>f.birdie.some(i=>f.par[i]===p)),'파3·파4·파5에서 모두 버디');
    add('single',real&&f.diff>=1&&f.diff<=9,`파보다 ${f.diff}타 많은 ${f.total}타`);
    add('birdie',f.birdie.length>=3,`한 라운드 버디 ${f.birdie.length}개`);
    add('nodouble',f.over.length===0,'18홀 모두 보기 안쪽');
    add('break90',real&&f.total>=80&&f.total<=89,`${f.total}타, 80타대`);
    add('comeback',f.gain>=5,`후반에 ${f.gain}타 줄임`);
    add('break100',real&&f.total>=90&&f.total<=99,`${f.total}타, 90타대`);
  }
  return ORDER.filter(k=>r[k]).map(k=>r[k]);
}
// 총 타수만 알 때: 코스 파를 모르므로 파 70~73 어디서나 맞는 것만 sure(추천), 나머지는 조건을 적어 고르게 함
function findTotal(v){
  const t=num(v),r=[],add=(type,ok,sure,why)=>{if(ok)r.push({type,sure,why});};if(!t||t<60||t>=100)return r;
  add('even',t>=70&&t<=73,false,`코스 파가 ${t}라면`);
  add('under',t<=72,false,t<70?'파 70 이상 코스라면':`코스 파가 ${t+1} 이상이라면`);
  add('single',t>=71&&t<=82,t>=74&&t<=79,t<74?`코스 파가 ${t-1} 이하라면`:t<=79?`${t}타, 70대 타수`:`코스 파가 ${t-9} 이상이라면`);
  add('break90',t>=80&&t<=89,true,`${t}타, 80타대`);add('break100',t>=90,true,`${t}타, 90타대`);
  return r.sort((a,b)=>b.sure-a.sure);
}
const defMark=t=>t==='even'||t==='eagle'?'year':'';

// ---- 저장: 새 DB 칸 없이, 골프패에서 쓰지 않던 직함(role) 칸에 '~종류.뜻.파18자리'로 담음 ----
const pack=(type,mark,par)=>`~${TYPES[type]?type:'single'}.${MARKS[mark]?mark:''}.${par?list(par,DEFPAR).join(''):''}`;
const legacy=t=>t==='holeinone'||t==='eagle'||t==='best'||t==='single'?t:t==='albatross'?'eagle':'single';
const byTitle={};for(const k in TYPES)byTitle[T(TYPES[k].title)]=k;
// 저장된 내용 → {type,mark,par|null}. 예전에 만든 패는 제목, 그다음 예전 종류로 짐작
function info(c){
  c=c||{};const m=/^~([a-z0-9]+)\.([a-z]*)\.([3-7]{18})?$/.exec(c.role||''),G=c.golf||{};
  if(m&&TYPES[m[1]])return {type:m[1],mark:MARKS[m[2]]?m[2]:'',par:m[3]?[...m[3]].map(Number):null};
  const t=byTitle[T(c.title)],own=TYPES[G.type]?G.type:'single',fit=t&&(TYPES[t].hole?G.hole:G.score); // 제목에 맞는 기록이 있을 때만 제목을 따름
  // 직접 적은 제목에 '이븐파'가 있으면 이븐파 (예: 첫 이븐파 기념). 타수로는 짐작하지 않음
  return {type:fit?t:own==='single'&&/이븐파/.test(T(c.title))?'even':own,mark:'',par:null};
}
const nameOf=(type,mark)=>(mark&&mark!=='year'&&!(mark==='best'&&type==='best')?MARKS[mark]+' ':'')+TYPES[type].name;
const plaqueName=c=>{const x=info(c);return `${nameOf(x.type,x.mark)} 기념패`;};
// 카톡 미리보기·공유 그림의 한 줄 기록
const recLine=c=>{const x=info(c),G=(c||{}).golf||{};return TYPES[x.type].hole?`${G.hole||''}번 홀${G.dist?' · '+G.dist:''}`:`${G.score||''}타`;};
// 앞면 큰 숫자 아래 한 줄
function label(c){
  const x=info(c),G=(c||{}).golf||{},t=TYPES[x.type],out=[];
  out.push(nameOf(x.type,x.mark));
  if(x.mark==='year')out.push(t.hole?'올해 최고의 순간':'올해 최고의 스코어');
  if(x.par){const f=read(x.par,G.card);if(x.type==='birdie'&&f.birdie.length)out[0]=`${nameOf(x.type,x.mark)} ${f.birdie.length}개`;
    if(t.hole){const i=(+G.hole||0)-1;if(f.card[i])out.push(`파${f.par[i]} ${f.card[i]}타`);}
    else{if(!f.done&&f.n)out.push(`${f.n}홀`);for(const [k,n] of [['ace','홀인원'],['albatross','알바트로스'],['eagle','이글'],['birdie','버디']])if(f[k].length&&k!==x.type)out.push(`${n} ${f[k].length}`);}}
  return out.join(' · ');
}
// AI를 쓰지 않아도 바로 새길 수 있는 기본 문구
function body(type,mark,f,hole){
  const t=TYPES[type],i=(+hole||0)-1,wh=i>=0?where(i).replace(/\(.*\)/,''):'',P=f&&f.done?`파 ${f.parTotal} 코스를 `:'',S=f&&f.total?`${f.total}타`:'';
  const pre=mark==='first'?'생애 첫 ':'';
  const lead={
    holeinone:`${wh?wh+'에서 ':''}단 한 번의 샷으로 ${pre}홀인원을 이루셨습니다.`,
    albatross:`${wh?wh+'에서 ':''}평생 한 번 보기 어렵다는 ${pre}알바트로스를 이루셨습니다.`,
    eagle:`${wh?`${wh}${f&&f.card[i]?` 파${f.par[i]}`:''}에서 `:''}${pre}이글을 이루셨습니다.`,
    under:`${P}${S?S+'로 마치며 ':''}${pre}언더파를 이루셨습니다.`,
    even:`${P?P.replace("를 ","에 ")+"꼭 맞춘 ":""}${S?S+', ':''}${pre}이븐파를 이루셨습니다.`,
    cycle:`파3, 파4, 파5에서 모두 버디를 잡아 ${pre}사이클 버디를 이루셨습니다.`,
    single:`${P}${S?S+'로 마치며 ':''}${pre}싱글을 이루셨습니다.`,
    birdie:`한 라운드에 ${f&&f.birdie.length?`버디 ${f.birdie.length}개를`:'버디를'} 잡으셨습니다.`,
    nodouble:`열여덟 홀을 더블보기 하나 없이 ${S?S+'로 ':''}마치셨습니다.`,
    break90:`${S?S+'로 ':''}${pre}90타의 벽을 넘으셨습니다.`,
    comeback:`후반에 ${f&&f.gain>0?f.gain+'타를 줄이며 ':''}끝까지 흔들리지 않는 뒷심을 보여 주셨습니다.`,
    break100:`${S?S+'로 ':''}${pre}100타의 벽을 넘으셨습니다.`,
    best:`${S?S+', ':''}골프 인생에서 가장 좋은 스코어를 기록하셨습니다.`,
    round:'좋은 사람들과 함께한 뜻깊은 라운드였습니다.'}[type];
  const tail=mark==='year'?(t.hole?'올해 가장 빛난 이 순간을 진심으로 축하드립니다.':'올해 최고의 스코어를 진심으로 축하드립니다.')
    :mark==='best'&&type!=='best'?'골프 인생 최고의 기록을 진심으로 축하드립니다.':mark==='first'?'처음이라 더 특별한 이날을 진심으로 축하드립니다.':'그날의 푸른 잔디와 환호를 오래 기억하겠습니다.';
  return `${lead} ${tail}`;
}
g.MaeumGolf={TYPES,ORDER,MARKS,DEFPAR,read,find,findTotal,defMark,pack,legacy,info,nameOf,plaqueName,recLine,label,body,where};
})(globalThis);
