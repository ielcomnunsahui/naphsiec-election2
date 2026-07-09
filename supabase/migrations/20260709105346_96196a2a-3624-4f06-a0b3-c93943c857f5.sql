-- Seed default admin user
DO $$
DECLARE
  admin_id uuid;
  existing_id uuid;
BEGIN
  SELECT id INTO existing_id FROM auth.users WHERE email = 'naphsiecalhikmah@gmail.com';

  IF existing_id IS NULL THEN
    admin_id := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change,
      email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      admin_id, 'authenticated', 'authenticated',
      'naphsiecalhikmah@gmail.com',
      crypt('Naphs@2026', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"NAPHSIEC Administrator","matric_number":"NAPHSIEC-ADMIN","level":"ADMIN"}'::jsonb,
      now(), now(), '', '', '', ''
    );
    INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
    VALUES (gen_random_uuid(), admin_id, jsonb_build_object('sub', admin_id::text, 'email','naphsiecalhikmah@gmail.com'), 'email', admin_id::text, now(), now(), now());
  ELSE
    admin_id := existing_id;
    UPDATE auth.users
      SET encrypted_password = crypt('Naphs@2026', gen_salt('bf')),
          email_confirmed_at = COALESCE(email_confirmed_at, now()),
          updated_at = now()
      WHERE id = admin_id;
  END IF;

  INSERT INTO public.profiles (id, email, matric_number, level, full_name)
  VALUES (admin_id, 'naphsiecalhikmah@gmail.com', 'NAPHSIEC-ADMIN', 'ADMIN', 'NAPHSIEC Administrator')
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, matric_number = EXCLUDED.matric_number, level = EXCLUDED.level, full_name = EXCLUDED.full_name;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (admin_id, 'admin')
  ON CONFLICT (user_id, role) DO NOTHING;
END $$;