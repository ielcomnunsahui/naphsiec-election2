ALTER TABLE public.events ADD COLUMN IF NOT EXISTS image_urls text[] NOT NULL DEFAULT '{}'::text[];

INSERT INTO public.marketplace_items (id, title, category, condition, format, description, price, discount_percent, seller_name, location, is_available)
VALUES
  ('9d75b30b-2a2a-4c53-9bdb-a247e0400101', '[SAMPLE] Used public health textbook', 'Textbook', 'Used', 'Hardcopy', 'Sample listing for preview purposes. Replace with the real item details and seller contact before purchase.', 8000, 10, 'Sample listing', 'Al-Hikmah University', true),
  ('9d75b30b-2a2a-4c53-9bdb-a247e0400102', '[SAMPLE] Public health course notes', 'Study materials', 'New', 'Softcopy', 'Sample listing for preview purposes. Replace with the actual material, price, and contact information.', 2000, 0, 'Sample listing', 'Al-Hikmah University', true),
  ('9d75b30b-2a2a-4c53-9bdb-a247e0400103', '[SAMPLE] Campus school bag', 'School bag', 'New', NULL, 'Sample listing for preview purposes. Replace with the real item details and seller contact before purchase.', 15000, 5, 'Sample listing', 'Al-Hikmah University', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.research_items (id, title, author, session_label, abstract, category)
VALUES
  ('9d75b30b-2a2a-4c53-9bdb-a247e0400201', '[SAMPLE] Handwashing knowledge and practice among undergraduates', 'Sample student', 'Sample data', 'Demonstration record only. Replace with approved student research before publication.', 'Final-year project'),
  ('9d75b30b-2a2a-4c53-9bdb-a247e0400202', '[SAMPLE] Nutrition awareness and healthy eating among students', 'Sample student', 'Sample data', 'Demonstration record only. Replace with approved student research before publication.', 'Seminar paper'),
  ('9d75b30b-2a2a-4c53-9bdb-a247e0400203', '[SAMPLE] Community response to health promotion campaigns', 'Sample student', 'Sample data', 'Demonstration record only. Replace with approved student research before publication.', 'Research project')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.library_items (id, title, course_code, level, category, description)
VALUES
  ('9d75b30b-2a2a-4c53-9bdb-a247e0400301', '[SAMPLE] Principles of Epidemiology', 'SAMPLE-101', '200', 'Sample resource', 'Example record only. Add the approved lecture note or reference file.'),
  ('9d75b30b-2a2a-4c53-9bdb-a247e0400302', '[SAMPLE] Introduction to Biostatistics', 'SAMPLE-201', '300', 'Sample resource', 'Example record only. Add the approved lecture note or reference file.'),
  ('9d75b30b-2a2a-4c53-9bdb-a247e0400303', '[SAMPLE] Community Health Practice', 'SAMPLE-301', '400', 'Sample resource', 'Example record only. Add the approved lecture note or reference file.'),
  ('9d75b30b-2a2a-4c53-9bdb-a247e0400304', '[SAMPLE] Health Education and Promotion', 'SAMPLE-401', '400', 'Sample resource', 'Example record only. Add the approved lecture note or reference file.')
ON CONFLICT (id) DO NOTHING;