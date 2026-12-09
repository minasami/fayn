-- Fayn core schema: districts, medicines, price reports, pharmacy stock confirmations.

create table public.districts (
  id          text primary key,
  name_ar     text not null,
  name_en     text not null,
  governorate text not null
);

insert into public.districts (id, name_ar, name_en, governorate) values
  ('6october',      '٦ أكتوبر',   '6th of October', 'الجيزة'),
  ('dokki',         'الدقي',      'Dokki',          'الجيزة'),
  ('mohandessin',   'المهندسين',  'Mohandessin',    'الجيزة'),
  ('faisal',        'فيصل',       'Faisal',         'الجيزة'),
  ('nasr-city',     'مدينة نصر',  'Nasr City',      'القاهرة'),
  ('maadi',         'المعادي',    'Maadi',          'القاهرة'),
  ('shubra',        'شبرا',       'Shubra',         'القاهرة'),
  ('smouha',        'سموحة',      'Smouha',         'الإسكندرية'),
  ('sidi-gaber',    'سيدي جابر',  'Sidi Gaber',     'الإسكندرية'),
  ('mansoura-city', 'المنصورة',   'Mansoura',       'الدقهلية');

alter table public.districts enable row level security;
create policy "districts_read_all" on public.districts for select
  to anon, authenticated using (true);
grant select on public.districts to anon, authenticated;

create table public.medicines (
  id         bigint generated always as identity primary key,
  name_en    text not null,
  name_ar    text,
  strength   text,
  form       text,
  created_by text default auth.uid(),
  created_at timestamptz not null default now()
);

create unique index medicines_name_unique
  on public.medicines (lower(name_en), coalesce(lower(strength), ''));
create index medicines_name_en_idx on public.medicines (lower(name_en));
create index medicines_name_ar_idx on public.medicines (name_ar);

alter table public.medicines enable row level security;
create policy "medicines_read_all" on public.medicines for select
  to anon, authenticated using (true);
create policy "medicines_insert_signed_in" on public.medicines for insert
  to authenticated with check (length(trim(name_en)) between 2 and 120);
grant select on public.medicines to anon, authenticated;
grant insert on public.medicines to authenticated;
grant usage, select on all sequences in schema public to authenticated;

insert into public.medicines (name_en, name_ar, strength, form) values
  ('Paracetamol',            'باراسيتامول',    '500 mg',   'أقراص'),
  ('Amoxicillin',            'أموكسيسيلين',    '500 mg',   'كبسولات'),
  ('Metformin',              'ميتفورمين',      '500 mg',   'أقراص'),
  ('Atorvastatin',           'أتورفاستاتين',   '20 mg',    'أقراص'),
  ('Omeprazole',             'أوميبرازول',     '20 mg',    'كبسولات'),
  ('Amlodipine',             'أملوديبين',      '5 mg',     'أقراص'),
  ('Salbutamol inhaler',     'سالبوتامول',     '100 mcg',  'بخاخ'),
  ('Cefixime',               'سيفيكسيم',       '400 mg',   'كبسولات'),
  ('Vitamin D3',             'فيتامين د٣',     '50000 IU', 'كبسولات'),
  ('Losartan',               'لوسارتان',       '50 mg',    'أقراص'),
  ('Insulin glargine',       'أنسولين جلارجين','100 IU/mL','حقن'),
  ('Cetirizine',             'سيتيريزين',      '10 mg',    'أقراص');

-- One row per price/availability report. Anonymous by design: no user column,
-- no pharmacy account needed. The price is what the reporter actually paid.
create table public.reports (
  id          bigint generated always as identity primary key,
  medicine_id bigint not null references public.medicines(id) on delete cascade,
  district    text not null references public.districts(id),
  found       boolean not null,
  price_egp   numeric(10,2),
  pharmacy    text,
  note        text,
  created_at  timestamptz not null default now(),
  constraint reports_price_sane check (price_egp is null or (price_egp > 0 and price_egp < 100000)),
  constraint reports_no_price_when_missing check (found or price_egp is null),
  constraint reports_pharmacy_len check (pharmacy is null or length(pharmacy) <= 120),
  constraint reports_note_len check (note is null or length(note) <= 280)
);

create index reports_medicine_idx on public.reports (medicine_id, created_at desc);
create index reports_district_idx on public.reports (district, created_at desc);

alter table public.reports enable row level security;
create policy "reports_read_all" on public.reports for select
  to anon, authenticated using (true);
create policy "reports_insert_all" on public.reports for insert
  to anon, authenticated with check (true);
grant select, insert on public.reports to anon, authenticated;

-- A signed-in pharmacy (or anyone with an account) can confirm stock for 48h.
create table public.stock_confirmations (
  id            bigint generated always as identity primary key,
  medicine_id   bigint not null references public.medicines(id) on delete cascade,
  district      text not null references public.districts(id),
  pharmacy_name text not null,
  owner_id      text not null default auth.uid() references auth."user"(id) on delete cascade,
  created_at    timestamptz not null default now(),
  expires_at    timestamptz not null default now() + interval '48 hours',
  constraint stock_pharmacy_len check (length(pharmacy_name) between 2 and 120)
);

create index stock_medicine_idx on public.stock_confirmations (medicine_id, expires_at desc);
create index stock_owner_idx on public.stock_confirmations (owner_id);

alter table public.stock_confirmations enable row level security;
create policy "stock_read_all" on public.stock_confirmations for select
  to anon, authenticated using (true);
create policy "stock_insert_own" on public.stock_confirmations for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "stock_update_own" on public.stock_confirmations for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "stock_delete_own" on public.stock_confirmations for delete
  to authenticated using ((select auth.uid()) = owner_id);
grant select on public.stock_confirmations to anon, authenticated;
grant insert, update, delete on public.stock_confirmations to authenticated;
