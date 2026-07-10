CREATE OR REPLACE FUNCTION public.public_stage()
 RETURNS TABLE(stage text, election_id uuid, election_title text, registration_open boolean, voting_open boolean, results_published boolean, registration_start_at timestamp with time zone, registration_end_at timestamp with time zone, voting_start_at timestamp with time zone, voting_end_at timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH s AS (SELECT * FROM public.app_settings WHERE id = 1),
       e AS (SELECT * FROM public.elections WHERE status IN ('upcoming','active','closed','archived') ORDER BY start_at DESC LIMIT 1)
  SELECT
    CASE
      WHEN e.id IS NOT NULL AND e.results_published THEN 'results'
      WHEN COALESCE(s.voting_open, false) AND e.id IS NOT NULL THEN 'voting'
      WHEN COALESCE(s.registration_open, false) THEN 'registration'
      WHEN e.id IS NOT NULL AND e.start_at IS NOT NULL AND now() < e.start_at THEN 'upcoming'
      WHEN e.id IS NOT NULL AND e.end_at IS NOT NULL AND now() > e.end_at THEN 'concluded'
      ELSE 'none'
    END,
    e.id, e.title,
    COALESCE(s.registration_open, false),
    COALESCE(s.voting_open, false),
    COALESCE(e.results_published, false),
    e.registration_start_at, e.registration_end_at, e.start_at, e.end_at
  FROM (SELECT 1) x LEFT JOIN s ON true LEFT JOIN e ON true;
$function$;