
CREATE POLICY "candidate_photos_read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'candidate-photos');
CREATE POLICY "candidate_photos_admin_write" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'candidate-photos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "candidate_photos_admin_update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'candidate-photos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "candidate_photos_admin_delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'candidate-photos' AND public.has_role(auth.uid(), 'admin'));
