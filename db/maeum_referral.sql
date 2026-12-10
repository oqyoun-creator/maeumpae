-- 나도 만들기 추천 추적: 어떤 감사패에서 넘어와 만들었는지 기록 (아직 미적용 시 프런트는 p_ref 없이 자동 재시도)
alter table public.maeum_plaques add column if not exists ref_id text, add column if not exists ref_src text;
create index if not exists maeum_plaques_ref_idx on public.maeum_plaques(ref_id) where ref_id is not null;
drop function if exists public.maeum_create(jsonb,jsonb,text);
create function public.maeum_create(p_content jsonb, p_design jsonb, p_kind text default 'plaque', p_ref text default null, p_src text default null)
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
