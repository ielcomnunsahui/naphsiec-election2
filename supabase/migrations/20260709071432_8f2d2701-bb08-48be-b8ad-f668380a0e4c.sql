
ALTER TABLE public.eligible_voters ADD COLUMN IF NOT EXISTS full_name text;

DROP FUNCTION IF EXISTS public.check_eligibility(text);
CREATE FUNCTION public.check_eligibility(_matric text)
RETURNS TABLE(is_eligible boolean, level text, full_name text, already_registered boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    EXISTS(SELECT 1 FROM public.eligible_voters WHERE matric_number = _matric),
    (SELECT ev.level FROM public.eligible_voters ev WHERE ev.matric_number = _matric),
    (SELECT ev.full_name FROM public.eligible_voters ev WHERE ev.matric_number = _matric),
    EXISTS(SELECT 1 FROM public.profiles WHERE matric_number = _matric)
$$;
GRANT EXECUTE ON FUNCTION public.check_eligibility(text) TO anon, authenticated;

DROP FUNCTION IF EXISTS public.public_stage();
CREATE FUNCTION public.public_stage()
RETURNS TABLE(
  stage text,
  election_id uuid,
  election_title text,
  registration_open boolean,
  voting_open boolean,
  results_published boolean,
  registration_start_at timestamptz,
  registration_end_at timestamptz,
  voting_start_at timestamptz,
  voting_end_at timestamptz
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  WITH s AS (SELECT * FROM public.app_settings WHERE id = 1),
       e AS (
         SELECT * FROM public.elections
         WHERE status IN ('upcoming','active','closed','archived')
         ORDER BY start_at DESC LIMIT 1
       )
  SELECT
    CASE
      WHEN e.id IS NOT NULL AND e.results_published THEN 'results'
      WHEN COALESCE(s.voting_open, false)
           AND e.id IS NOT NULL
           AND now() BETWEEN e.start_at AND e.end_at THEN 'voting'
      WHEN COALESCE(s.registration_open, false)
           AND (e.id IS NULL OR (
             (e.registration_start_at IS NULL OR now() >= e.registration_start_at)
             AND (e.registration_end_at IS NULL OR now() <= e.registration_end_at)
           )) THEN 'registration'
      WHEN e.id IS NOT NULL AND now() < e.start_at THEN 'upcoming'
      WHEN e.id IS NOT NULL AND now() > e.end_at THEN 'concluded'
      ELSE 'none'
    END,
    e.id, e.title,
    COALESCE(s.registration_open, false),
    COALESCE(s.voting_open, false),
    COALESCE(e.results_published, false),
    e.registration_start_at,
    e.registration_end_at,
    e.start_at,
    e.end_at
  FROM (SELECT 1) x
  LEFT JOIN s ON true
  LEFT JOIN e ON true;
$$;
GRANT EXECUTE ON FUNCTION public.public_stage() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_registered_voters()
RETURNS TABLE(id uuid, matric_number text, level text, full_name text, email text, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.id, p.matric_number, p.level, p.full_name, p.email, p.created_at
  FROM public.profiles p
  WHERE public.has_role(auth.uid(), 'admin')
    AND NOT public.has_role(p.id, 'admin')
  ORDER BY p.created_at DESC
$$;
GRANT EXECUTE ON FUNCTION public.admin_registered_voters() TO authenticated;
