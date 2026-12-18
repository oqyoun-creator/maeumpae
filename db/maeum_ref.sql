-- 마음패 '나도 만들기' 추적: 새 패가 어느 패에서 넘어와 만들어졌는지 (ref_id) 와 어느 버튼으로 왔는지 (ref_src)
-- 화면(index.html)은 이미 p_ref·p_src를 보내고, 함수가 없으면 3인자로 다시 부름 → 화면 변경 없음.
-- 이름·연락처 없음. ref_id는 실제 있는 패 번호만, ref_src는 top / after_write / nudge 셋만 저장.
-- 비용 없음 (칸 2개, 인덱스 1개).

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

-- 되돌리기 (12/18 적용 전 상태로):
-- drop function if exists public.maeum_create(jsonb,jsonb,text,text,text);
-- create or replace function public.maeum_create(p_content jsonb, p_design jsonb, p_kind text default 'plaque')
--  returns jsonb language plpgsql security definer set search_path to ''
-- as $function$
-- declare v_id text; v_admin text := public.maeum_tok(18); v_write text := public.maeum_tok(6);
-- begin
--   if length(coalesce(p_content->>'name','')) = 0 then raise exception 'name required'; end if;
--   loop
--     v_id := lower(substr(translate(public.maeum_tok(9),'-_',''),1,8));
--     exit when length(v_id)=8 and not exists(select 1 from public.maeum_plaques where id=v_id);
--   end loop;
--   insert into public.maeum_plaques(id, kind, admin_hash, write_code, content, design)
--   values (v_id, case when p_kind in ('plaque','golf') then p_kind else 'plaque' end, public.maeum_hash(v_admin), v_write, public.maeum_clean_content(p_content), public.maeum_clean_design(p_design));
--   return jsonb_build_object('id',v_id,'admin',v_admin,'write',v_write);
-- end $function$;
-- revoke all on function public.maeum_create(jsonb,jsonb,text) from public;
-- grant execute on function public.maeum_create(jsonb,jsonb,text) to anon, authenticated;
-- alter table public.maeum_plaques drop column if exists ref_id, drop column if exists ref_src;  -- 칸은 남겨 둬도 영향 없음
