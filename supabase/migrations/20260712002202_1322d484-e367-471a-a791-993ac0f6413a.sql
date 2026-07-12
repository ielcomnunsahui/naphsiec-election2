
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE _matric TEXT; _level TEXT; _full_name TEXT;
BEGIN
  _matric := NEW.raw_user_meta_data ->> 'matric_number';
  _level := NEW.raw_user_meta_data ->> 'level';
  _full_name := NEW.raw_user_meta_data ->> 'full_name';
  IF _matric IS NULL THEN RETURN NEW; END IF;
  IF _full_name IS NULL OR _full_name = '' THEN
    SELECT ev.full_name INTO _full_name FROM public.eligible_voters ev WHERE ev.matric_number = _matric;
  END IF;
  INSERT INTO public.profiles (id, matric_number, level, email, full_name)
  VALUES (NEW.id, _matric, COALESCE(_level, ''), NEW.email, _full_name)
  ON CONFLICT (id) DO UPDATE SET full_name = COALESCE(EXCLUDED.full_name, public.profiles.full_name);
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'voter') ON CONFLICT DO NOTHING;
  RETURN NEW;
END $function$;

UPDATE public.profiles p
SET full_name = ev.full_name
FROM public.eligible_voters ev
WHERE p.matric_number = ev.matric_number
  AND (p.full_name IS NULL OR p.full_name = '')
  AND ev.full_name IS NOT NULL;
