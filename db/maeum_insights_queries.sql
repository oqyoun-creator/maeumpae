-- 마음패 주간 현황: 읽기만 하는 쿼리 (Claude가 Supabase에서 돌려 요약). tag 가 '' 인 줄만 셈 = 미리보기·원규 님 기기·만든 분 기기 빼고.
-- ① 단계별 흐름 (지난 7일). 기기 수 기준, 원규 님·미리보기·만든 분 기기 빼고.
with e as (select * from public.maeum_events where created_at > now() - interval '7 days')
select
  (select count(distinct dev) from e where ev='home' and tag='')                                  as "1 첫 화면 방문",
  (select count(*) from e where ev='create' and tag not in ('test','me'))                         as "2 새 패",
  (select count(*) from e where ev='share' and src like 'm\_%' and src<>'m_cancel' and tag<>'test') as "3 만든 분 공유 시도",
  (select count(*) from e where ev='share' and src in ('m_shared','r_shared') and tag<>'test')     as "  └ 공유 창에서 보냄",
  (select count(*) from e where ev='share' and src in ('m_copied','m_copy','r_copied') and tag<>'test') as "  └ 링크 복사",
  (select count(distinct dev) from e where ev='open' and src in ('m','r') and tag='')             as "4 공유 링크로 들어온 기기",
  (select count(distinct dev) from e where ev='reveal' and tag='')                                as "5 열어보기 누른 기기",
  (select count(distinct dev) from e where ev='write' and tag='')                                 as "6 한마디 쓴 기기",
  (select count(*) from e where ev='share' and src like 'r\_%' and src<>'r_cancel' and tag<>'test') as "6+ 다시 올리기",
  (select count(distinct dev) from e where ev='make_click' and tag='')                            as "7 나도 만들기 누른 기기",
  (select count(distinct w.dev) from e w join e c on c.dev=w.dev and c.ev='create' and c.created_at>w.created_at
     where w.ev in ('write','reveal') and w.tag='')                                                as "8 보던 사람이 새 패 만듦";
-- 전파 계수(추정): 새 패 1개가 '나도 만들기'로 새 패를 몇 개 데려오나 (누적)
select round(count(*) filter (where ref_id is not null)::numeric / nullif(count(*),0), 2) as "전파 계수"
from public.maeum_plaques where created_at > '2026-12-17';
-- ② 패별 (지난 7일)
select e.plaque_id, p.kind, p.created_at::date as "만든 날",
  count(distinct e.dev) filter (where e.ev='open' and e.tag='') as "연 기기",
  count(distinct e.dev) filter (where e.ev='open' and e.tag='' and e.src='r') as "다시 올리기로 온 기기",
  count(*) filter (where e.ev='write' and e.tag='') as "한마디",
  p.likes as "공감(누적)",
  (select count(*) from public.maeum_plaques c where c.ref_id = p.id) as "여기서 만들어진 패(누적)"
from public.maeum_events e join public.maeum_plaques p on p.id = e.plaque_id
where e.created_at > now() - interval '7 days'
group by e.plaque_id, p.kind, p.created_at, p.likes, p.id order by 4 desc;
-- ③ 전파 단계: 패 → 나도 만들기로 만든 패 → 그 패에서 또 만든 패
with recursive t as (
  select id, ref_id, 0 as gen from public.maeum_plaques where ref_id is null
  union all select c.id, c.ref_id, t.gen + 1 from public.maeum_plaques c join t on c.ref_id = t.id)
select gen as "단계", count(*) as "패 수" from t group by gen order by gen;
-- ④ 지난 7일 의견
select created_at, grp, kind, body from public.maeum_feedback
where created_at > now() - interval '7 days' and grp not like '%test%' order by created_at desc;
