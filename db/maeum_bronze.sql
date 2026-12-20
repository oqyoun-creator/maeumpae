-- 마음패: 명판 색에 브론즈(동) 추가 — 시상·수상 패의 금·은·동 색
-- 바뀌는 것: maeum_clean_design 허용 목록에 'bronze' 한 단어. 다른 값·표·권한은 그대로.
-- (지금은 'bronze'로 저장하면 'gold'로 바뀌어 저장됨)
create or replace function public.maeum_clean_design(d jsonb)
 returns jsonb
 language sql
 immutable
 set search_path to ''
as $function$
  select jsonb_build_object(
    'body',  case when d->>'body'  in ('walnut','maple','black','crystal','marble','navy') then d->>'body' else 'walnut' end,
    'plate', case when d->>'plate' in ('gold','silver','bronze','rose','blackgold','etch') then d->>'plate' else 'gold' end,
    'font',  case when d->>'font'  in ('myeongjo','gothic','hand') then d->>'font' else 'myeongjo' end,
    'orn',   case when d->>'orn'   in ('classic','laurel','star','none','golf') then d->>'orn' else 'classic' end,
    'shape', case when d->>'shape' in ('rect','arch','shield') then d->>'shape' else 'rect' end,
    'bg',    case when d->>'bg'    in ('forest','night','wine','dawn','green') then d->>'bg' else 'forest' end)
$function$;

-- 되돌리기: 위 'plate' 줄에서 'bronze', 를 빼고 같은 문장을 다시 실행
-- (이미 브론즈로 저장된 패가 있으면 화면에서는 브론즈로 계속 보이고, 다음 수정 때 골드로 바뀜)
