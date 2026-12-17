-- 마음패 주간 현황: 읽기만 하는 쿼리 (Claude가 Supabase에서 돌려 요약). tag 가 '' 인 줄만 셈 = 미리보기·원규 님 기기·만든 분 기기 빼고.
-- ① 지난 7일 요약
select
  count(distinct dev) filter (where ev='open' and tag='')             as "패를 연 기기",
  count(*)            filter (where ev='open' and tag='')             as "패 열람",
  count(*)            filter (where ev='write' and tag='')            as "새 한마디",
  count(*)            filter (where ev='like' and tag='')             as "공감",
  count(*)            filter (where ev='share' and src='r' and tag<>'test') as "다시 올리기",
  count(distinct dev) filter (where ev='make_click' and tag='')       as "나도 만들기 누른 기기",
  count(*)            filter (where ev='create' and tag not in ('test','me')) as "새 패"
from public.maeum_events where created_at > now() - interval '7 days';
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
