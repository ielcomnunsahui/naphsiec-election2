
-- Add registration/voting/results windows + published flag to elections
ALTER TABLE public.elections
  ADD COLUMN IF NOT EXISTS registration_start_at timestamptz,
  ADD COLUMN IF NOT EXISTS registration_end_at timestamptz,
  ADD COLUMN IF NOT EXISTS results_published boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS results_published_at timestamptz;

-- Email OTP table for custom Resend flows
CREATE TABLE IF NOT EXISTS public.email_otps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  purpose text NOT NULL CHECK (purpose IN ('signup','password_reset')),
  code_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  attempts int NOT NULL DEFAULT 0,
  payload jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_email_otps_email_purpose ON public.email_otps(email, purpose);

GRANT ALL ON public.email_otps TO service_role;
ALTER TABLE public.email_otps ENABLE ROW LEVEL SECURITY;
-- No client access; only service role via server functions.

-- Public read policy for published election results (positions/candidates/tallies already exposed via SECURITY DEFINER rpc)
DROP POLICY IF EXISTS "elections_public_results" ON public.elections;
CREATE POLICY "elections_public_results" ON public.elections
  FOR SELECT TO anon, authenticated
  USING (results_published = true);

-- Allow anon to read positions/candidates for published elections
DROP POLICY IF EXISTS "positions_public_published" ON public.positions;
CREATE POLICY "positions_public_published" ON public.positions
  FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.elections e WHERE e.id = positions.election_id AND e.results_published = true));

DROP POLICY IF EXISTS "candidates_public_published" ON public.candidates;
CREATE POLICY "candidates_public_published" ON public.candidates
  FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.positions p JOIN public.elections e ON e.id = p.election_id WHERE p.id = candidates.position_id AND e.results_published = true));

GRANT SELECT ON public.elections TO anon;
GRANT SELECT ON public.positions TO anon;
GRANT SELECT ON public.candidates TO anon;

-- Allow anon to call vote_tallies for public results page
GRANT EXECUTE ON FUNCTION public.vote_tallies(uuid) TO anon;

-- Landing-page stage RPC: single source of truth for CTA visibility
CREATE OR REPLACE FUNCTION public.public_stage()
RETURNS TABLE(
  stage text,
  election_id uuid,
  election_title text,
  registration_open boolean,
  voting_open boolean,
  results_published boolean,
  registration_end_at timestamptz,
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
      WHEN e.id IS NULL THEN 'none'
      WHEN e.results_published THEN 'results'
      WHEN (s.voting_open AND now() BETWEEN e.start_at AND e.end_at) THEN 'voting'
      WHEN (s.registration_open AND (e.registration_start_at IS NULL OR now() >= e.registration_start_at) AND (e.registration_end_at IS NULL OR now() <= e.registration_end_at)) THEN 'registration'
      WHEN now() < e.start_at THEN 'upcoming'
      WHEN now() > e.end_at THEN 'concluded'
      ELSE 'upcoming'
    END AS stage,
    e.id, e.title,
    COALESCE(s.registration_open, false),
    COALESCE(s.voting_open, false),
    COALESCE(e.results_published, false),
    e.registration_end_at,
    e.end_at
  FROM e LEFT JOIN s ON true;
$$;
GRANT EXECUTE ON FUNCTION public.public_stage() TO anon, authenticated;

-- Public results RPC (safe read via SECURITY DEFINER, only for published elections)
CREATE OR REPLACE FUNCTION public.public_results(_election_id uuid)
RETURNS TABLE(
  election_title text,
  results_published boolean,
  position_id uuid,
  position_name text,
  position_order int,
  candidate_id uuid,
  candidate_name text,
  photo_url text,
  vote_count bigint,
  total_position_votes bigint
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  WITH e AS (SELECT * FROM public.elections WHERE id = _election_id AND results_published = true),
  base AS (
    SELECT pos.id AS position_id, pos.name AS position_name, pos.display_order AS position_order,
           c.id AS candidate_id, c.full_name AS candidate_name, c.photo_url,
           COUNT(v.id)::bigint AS vote_count
    FROM public.positions pos
    JOIN public.candidates c ON c.position_id = pos.id
    LEFT JOIN public.votes v ON v.candidate_id = c.id
    WHERE pos.election_id = _election_id
    GROUP BY pos.id, pos.name, pos.display_order, c.id, c.full_name, c.photo_url
  ),
  totals AS (
    SELECT position_id, SUM(vote_count) AS total_position_votes FROM base GROUP BY position_id
  )
  SELECT e.title, e.results_published, b.position_id, b.position_name, b.position_order,
         b.candidate_id, b.candidate_name, b.photo_url, b.vote_count, t.total_position_votes
  FROM base b JOIN totals t USING (position_id), e
  ORDER BY b.position_order, b.vote_count DESC;
$$;
GRANT EXECUTE ON FUNCTION public.public_results(uuid) TO anon, authenticated;
