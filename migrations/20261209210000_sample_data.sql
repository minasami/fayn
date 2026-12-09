-- Sample data so the map demonstrates itself while the app has no real users.
-- Every row is labelled in the note as sample data, and the pharmacies are named
-- as samples. Delete this migration's rows before real use:
--   delete from public.reports where note = 'بيانات تجريبية';
-- The single row from the first end-to-end test (a test pharmacy name I typed)
-- is removed here too.

delete from public.reports where pharmacy = 'صيدلية النور - الحصري';

insert into public.reports (medicine_id, district, found, price_egp, pharmacy, note, created_at)
select m.id, d.id, v.found, v.price, v.pharmacy, 'بيانات تجريبية', now() - (v.age_hours || ' hours')::interval
from (values
  -- Paracetamol 500 mg
  ('Paracetamol', '6october',   true,  22.00, 'صيدلية تجريبية أ', 6),
  ('Paracetamol', '6october',   true,  25.00, 'صيدلية تجريبية ب', 30),
  ('Paracetamol', 'dokki',      true,  20.00, 'صيدلية تجريبية ج', 12),
  ('Paracetamol', 'nasr-city',  true,  28.00, 'صيدلية تجريبية د', 40),
  -- Amoxicillin 500 mg
  ('Amoxicillin', '6october',   true,  95.00, 'صيدلية تجريبية أ', 20),
  ('Amoxicillin', 'dokki',      true, 110.00, 'صيدلية تجريبية ج', 55),
  ('Amoxicillin', 'maadi',      true, 120.00, 'صيدلية تجريبية هـ', 70),
  -- Metformin 500 mg
  ('Metformin', '6october',     true,  35.00, 'صيدلية تجريبية ب', 18),
  ('Metformin', 'faisal',       true,  40.00, 'صيدلية تجريبية و', 44),
  ('Metformin', 'nasr-city',    true,  38.00, 'صيدلية تجريبية د', 66),
  -- Atorvastatin 20 mg
  ('Atorvastatin', 'dokki',     true, 140.00, 'صيدلية تجريبية ج', 26),
  ('Atorvastatin', 'mohandessin', true, 165.00, 'صيدلية تجريبية ز', 50),
  -- Omeprazole 20 mg
  ('Omeprazole', '6october',    true,  75.00, 'صيدلية تجريبية أ', 10),
  ('Omeprazole', 'smouha',      true,  90.00, 'صيدلية تجريبية ح', 62),
  -- Cetirizine 10 mg
  ('Cetirizine', 'maadi',       true,  30.00, 'صيدلية تجريبية هـ', 8),
  ('Cetirizine', 'shubra',      true,  27.00, 'صيدلية تجريبية ط', 34),
  -- Shortage signals: missing reports with no availability report
  ('Insulin glargine', '6october',  false, null, null, 5),
  ('Insulin glargine', 'dokki',     false, null, null, 14),
  ('Insulin glargine', 'nasr-city', false, null, null, 22),
  ('Salbutamol inhaler', '6october', false, null, null, 9),
  ('Salbutamol inhaler', 'faisal',   false, null, null, 28),
  ('Salbutamol inhaler', 'maadi',    false, null, null, 51),
  ('Cefixime', 'shubra',     false, null, null, 16),
  ('Cefixime', 'sidi-gaber', false, null, null, 38),
  ('Vitamin D3', 'mohandessin', false, null, null, 21),
  ('Vitamin D3', 'smouha',      false, null, null, 45)
) as v(med_name, district_id, found, price, pharmacy, age_hours)
join public.medicines m on m.name_en = v.med_name
join public.districts d on d.id = v.district_id;
