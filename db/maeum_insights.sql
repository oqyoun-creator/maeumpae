-- 마음패 사용 현황·공감 기록 (초안, 아직 DB에 적용 안 함 — 원규 님 승인 뒤 적용)
-- 원칙: 이름·연락처·IP 없음. 기기마다 화면에서 만든 임의 번호(dev)만. 바깥에서 표를 직접 읽거나 쓸 수 없고(RLS, 정책 없음), 정해진 함수로만 한 줄씩 씀.
-- 되돌리기: 맨 아래 '되돌리기' 블록.

-- 1) 나도 만들기 전환: 어느 패에서 넘어와 만들었는지 (db/maeum_referral.sql 그대로, 화면은 이미 p_ref를 보내는 중)
alter table public.maeum_plaques add column if not exists ref_id text, add column if not exists ref_src text;
create index if not exists maeum_plaques_ref_idx on public.maeum_plaques(ref_id) where ref_id is not null;
drop function if exists public.maeum_create(jsonb,jsonb,text);
create or replace function public.maeum_create(p_content jsonb, p_design jsonb, p_kind text default 'plaque', p_ref text default null, p_src text default null)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare v_id text; v_admin text := public.maeum_tok(18); v_write text := public.maeum_tok(6); v_ref text;
begin
  if length(coalesce(p_content->>'name','')) = 0 then raise exception 'name required'; end if;
  select id into v_ref from public.maeum_plaques where id = lower(left(coalesce(p_ref,''),8));
  loop
    v_id := lower(substr(translate(public.maeum_tok(9),'-_',''),1,8));
    exit when length(v_id)=8 and not exists(select 1 from public.maeum_plaques where id=v_id);
  end loop;
  insert into public.maeum_plaques(id, kind, admin_hash, write_code, content, design, ref_id, ref_src)
  values (v_id, case when p_kind in ('plaque','golf') then p_kind else 'plaque' end, public.maeum_hash(v_admin), v_write,
          public.maeum_clean_content(p_content), public.maeum_clean_design(p_design),
          v_ref, case when v_ref is not null and p_src in ('top','after_write','nudge') then p_src end);
  return jsonb_build_object('id',v_id,'admin',v_admin,'write',v_write);
end $function$;
revoke all on function public.maeum_create(jsonb,jsonb,text,text,text) from public;
grant execute on function public.maeum_create(jsonb,jsonb,text,text,text) to anon, authenticated;

-- 2) 사용 기록 표
create table if not exists public.maeum_events(
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  ev text not null check (ev in ('home','open','reveal','write','share','make_click','create','like')),
  plaque_id text,          -- 어느 패에서 (첫 화면 방문이면 넘어온 패)
  dev text,                -- 기기 임의 번호 (사람 정보 아님)
  src text not null default '',  -- 들어온 길: m=만든 분이 보낸 링크, r=다시 올린 링크, top/nudge/after_write=나도 만들기 버튼.
                                 -- 공유는 m_/r_ 뒤에 결과: shared(공유 창에서 보냄), copied(복사), cancel(닫음), copy(링크 복사 버튼)
  role text,               -- viewer / writer / admin
  tag text not null default ''   -- test=미리보기, me=원규 님 기기, maker=그 패를 만든 기기
);
alter table public.maeum_events enable row level security;
create index if not exists maeum_events_at_idx on public.maeum_events(created_at);
create index if not exists maeum_events_pl_idx on public.maeum_events(plaque_id, ev);
create unique index if not exists maeum_events_like_once on public.maeum_events(plaque_id, dev) where ev = 'like';

-- 3) 패별 공감 수
alter table public.maeum_plaques add column if not exists likes integer not null default 0;

-- 4) 기록 함수 (실패해도 화면엔 영향 없음, 1분 300줄 넘으면 받지 않음)
create or replace function public.maeum_track(p_ev text, p_id text default null, p_dev text default null, p_src text default null, p_role text default null, p_tag text default null)
 returns boolean language plpgsql security definer set search_path to ''
as $function$
begin
  if p_ev is null or p_ev not in ('home','open','reveal','write','share','make_click','create') then return false; end if;
  if (select count(*) from public.maeum_events where created_at > now() - interval '1 minute') >= 300 then return false; end if;
  insert into public.maeum_events(ev, plaque_id, dev, src, role, tag)
  values (p_ev,
    (select id from public.maeum_plaques where id = lower(left(coalesce(p_id,''),8))),
    case when p_dev ~ '^[a-z0-9]{12}$' then p_dev end,
    left(regexp_replace(coalesce(p_src,''),'[^a-z_]','','g'),16),
    case when p_role in ('viewer','writer','admin') then p_role end,
    case when p_tag in ('test','me','maker') then p_tag else '' end);
  return true;
end $function$;
revoke all on function public.maeum_track(text,text,text,text,text,text) from public;
grant execute on function public.maeum_track(text,text,text,text,text,text) to anon, authenticated;

-- 5) 공감: 기기마다 패 하나에 한 번. 지금 공감 수를 돌려줌.
create or replace function public.maeum_like(p_id text, p_dev text, p_tag text default null)
 returns integer language plpgsql security definer set search_path to ''
as $function$
declare n integer; k integer;
begin
  if p_dev is null or p_dev !~ '^[a-z0-9]{12}$' then raise exception 'bad device'; end if;
  if not exists(select 1 from public.maeum_plaques where id = p_id) then return null; end if;
  if (select count(*) from public.maeum_events where ev='like' and created_at > now() - interval '1 minute') >= 60 then raise exception 'slow down'; end if;
  insert into public.maeum_events(ev, plaque_id, dev, tag)
  values ('like', p_id, p_dev, case when p_tag in ('test','me','maker') then p_tag else '' end)
  on conflict (plaque_id, dev) where ev = 'like' do nothing;
  get diagnostics k = row_count;
  if k > 0 then update public.maeum_plaques set likes = likes + 1 where id = p_id returning likes into n;
  else select likes into n from public.maeum_plaques where id = p_id; end if;
  return n;
end $function$;
revoke all on function public.maeum_like(text,text,text) from public;
grant execute on function public.maeum_like(text,text,text) to anon, authenticated;

-- 6) 패 불러오기에 공감 수 더하기 (나머지는 지금과 같음)
create or replace function public.maeum_get(p_id text, p_write text default null, p_admin text default null, p_count boolean default false)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare r public.maeum_plaques; v_role text := 'viewer';
begin
  select * into r from public.maeum_plaques where id = p_id;
  if not found then return null; end if;
  if p_admin is not null and r.admin_hash = public.maeum_hash(p_admin) then v_role := 'admin';
  elsif p_write is not null and r.write_code = p_write then v_role := 'writer'; end if;
  if p_count and v_role <> 'admin' then update public.maeum_plaques set views = views + 1 where id = p_id; end if;
  return jsonb_build_object('id',r.id,'kind',r.kind,'content',r.content,'design',r.design,'role',v_role,'plan',r.plan,'og_at',r.og_at,
    'write', case when v_role='admin' then r.write_code end,
    'views', case when v_role='admin' then r.views end,
    'likes', r.likes,
    'created_at', r.created_at,
    'messages', coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'sig',m.sig,'body',m.body,'witness',m.witness,'at',m.created_at) order by m.created_at)
       from public.maeum_messages m where m.plaque_id=p_id and not m.hidden),'[]'::jsonb));
end $function$;

-- 되돌리기 (필요할 때만):
-- drop function public.maeum_like(text,text,text); drop function public.maeum_track(text,text,text,text,text,text);
-- drop table public.maeum_events; alter table public.maeum_plaques drop column likes;
-- maeum_get 은 'likes' 줄을 빼고 다시 만들기. maeum_create 는 3인자 버전으로 되돌려도 화면은 p_ref 없이 다시 시도함.
