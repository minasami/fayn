-- Aggregate view: price spread and shortage signal per medicine and district.
-- security_invoker so the caller's own grants and RLS decide what is visible;
-- the rows it exposes are aggregates of public reports only.

create view public.medicine_district_stats
with (security_invoker = true) as
select
  r.medicine_id,
  r.district,
  count(*) filter (where r.found)                       as found_reports,
  count(*) filter (where not r.found)                   as missing_reports,
  percentile_cont(0.5) within group (order by r.price_egp)::numeric(10,2) as median_price,
  min(r.price_egp)                                      as min_price,
  max(r.price_egp)                                      as max_price,
  max(r.created_at)                                     as last_report_at
from public.reports r
where r.created_at > now() - interval '30 days'
group by r.medicine_id, r.district;

grant select on public.medicine_district_stats to anon, authenticated;
