
ALTER TABLE public.candidates
  ADD COLUMN IF NOT EXISTS running_mate_name text,
  ADD COLUMN IF NOT EXISTS running_mate_level text,
  ADD COLUMN IF NOT EXISTS running_mate_photo_url text,
  ADD COLUMN IF NOT EXISTS running_mate_role_label text;

-- Update vote_tallies to include running mate info via a combined candidate_name
CREATE OR REPLACE FUNCTION public.vote_tallies(_election_id uuid)
 RETURNS TABLE(position_id uuid, position_name text, candidate_id uuid, candidate_name text, photo_url text, vote_count bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT pos.id, pos.name, c.id,
    CASE WHEN c.running_mate_name IS NOT NULL AND c.running_mate_name <> ''
         THEN c.full_name || ' / ' || c.running_mate_name
         ELSE c.full_name END,
    c.photo_url, COUNT(v.id)::bigint
  FROM public.positions pos
  JOIN public.candidates c ON c.position_id = pos.id
  LEFT JOIN public.votes v ON v.candidate_id = c.id
  WHERE pos.election_id = _election_id
  GROUP BY pos.id, pos.name, pos.display_order, c.id, c.full_name, c.running_mate_name, c.photo_url
  ORDER BY pos.display_order, pos.name, COUNT(v.id) DESC
$function$;

CREATE OR REPLACE FUNCTION public.public_results(_election_id uuid)
 RETURNS TABLE(election_title text, results_published boolean, position_id uuid, position_name text, position_order integer, candidate_id uuid, candidate_name text, photo_url text, vote_count bigint, total_position_votes bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH e AS (SELECT * FROM public.elections WHERE id = _election_id AND results_published = true),
  base AS (
    SELECT pos.id AS position_id, pos.name AS position_name, pos.display_order AS position_order,
           c.id AS candidate_id,
           CASE WHEN c.running_mate_name IS NOT NULL AND c.running_mate_name <> ''
                THEN c.full_name || ' / ' || c.running_mate_name
                ELSE c.full_name END AS candidate_name,
           c.photo_url,
           COUNT(v.id)::bigint AS vote_count
    FROM public.positions pos
    JOIN public.candidates c ON c.position_id = pos.id
    LEFT JOIN public.votes v ON v.candidate_id = c.id
    WHERE pos.election_id = _election_id
    GROUP BY pos.id, pos.name, pos.display_order, c.id, c.full_name, c.running_mate_name, c.photo_url
  ),
  totals AS (SELECT position_id, SUM(vote_count) AS total_position_votes FROM base GROUP BY position_id)
  SELECT e.title, e.results_published, b.position_id, b.position_name, b.position_order,
         b.candidate_id, b.candidate_name, b.photo_url, b.vote_count, t.total_position_votes
  FROM base b JOIN totals t USING (position_id), e
  ORDER BY b.position_order, b.vote_count DESC;
$function$;
