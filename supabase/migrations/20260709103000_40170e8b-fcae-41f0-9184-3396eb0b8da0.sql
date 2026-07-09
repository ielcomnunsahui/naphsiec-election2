
CREATE TYPE public.app_role AS ENUM ('admin', 'voter');
CREATE TYPE public.election_status AS ENUM ('draft', 'upcoming', 'active', 'closed', 'archived');

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  matric_number TEXT UNIQUE NOT NULL,
  level TEXT NOT NULL,
  full_name TEXT,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;

CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY "user_roles_select_own_or_admin" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.eligible_voters (
  matric_number TEXT PRIMARY KEY,
  level TEXT NOT NULL,
  full_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eligible_voters TO authenticated;
GRANT ALL ON public.eligible_voters TO service_role;
ALTER TABLE public.eligible_voters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "eligible_voters_admin_all" ON public.eligible_voters FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.check_eligibility(_matric text)
RETURNS TABLE(is_eligible boolean, level text, full_name text, already_registered boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    EXISTS(SELECT 1 FROM public.eligible_voters WHERE matric_number = _matric),
    (SELECT ev.level FROM public.eligible_voters ev WHERE ev.matric_number = _matric),
    (SELECT ev.full_name FROM public.eligible_voters ev WHERE ev.matric_number = _matric),
    EXISTS(SELECT 1 FROM public.profiles WHERE matric_number = _matric)
$$;
GRANT EXECUTE ON FUNCTION public.check_eligibility(text) TO anon, authenticated;

CREATE TABLE public.app_settings (
  id INT PRIMARY KEY DEFAULT 1,
  registration_open BOOLEAN NOT NULL DEFAULT false,
  voting_open BOOLEAN NOT NULL DEFAULT false,
  active_election_id UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT singleton CHECK (id = 1)
);
INSERT INTO public.app_settings (id) VALUES (1);
GRANT SELECT ON public.app_settings TO anon, authenticated;
GRANT UPDATE ON public.app_settings TO authenticated;
GRANT ALL ON public.app_settings TO service_role;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "app_settings_read_all" ON public.app_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "app_settings_admin_update" ON public.app_settings FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.elections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  registration_deadline TIMESTAMPTZ,
  registration_start_at TIMESTAMPTZ,
  registration_end_at TIMESTAMPTZ,
  results_published BOOLEAN NOT NULL DEFAULT false,
  results_published_at TIMESTAMPTZ,
  status public.election_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.elections TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.elections TO authenticated;
GRANT ALL ON public.elections TO service_role;
ALTER TABLE public.elections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "elections_read_all_auth" ON public.elections FOR SELECT TO authenticated USING (true);
CREATE POLICY "elections_admin_write" ON public.elections FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "elections_public_results" ON public.elections FOR SELECT TO anon, authenticated
  USING (results_published = true);

CREATE TABLE public.positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id UUID NOT NULL REFERENCES public.elections(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  num_winners INT NOT NULL DEFAULT 1,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.positions TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.positions TO authenticated;
GRANT ALL ON public.positions TO service_role;
ALTER TABLE public.positions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "positions_read_all_auth" ON public.positions FOR SELECT TO authenticated USING (true);
CREATE POLICY "positions_admin_write" ON public.positions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "positions_public_published" ON public.positions FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.elections e WHERE e.id = positions.election_id AND e.results_published = true));

CREATE TABLE public.candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  position_id UUID NOT NULL REFERENCES public.positions(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  matric_number TEXT NOT NULL,
  level TEXT NOT NULL,
  manifesto TEXT,
  slogan TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.candidates TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.candidates TO authenticated;
GRANT ALL ON public.candidates TO service_role;
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "candidates_read_all_auth" ON public.candidates FOR SELECT TO authenticated USING (true);
CREATE POLICY "candidates_admin_write" ON public.candidates FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "candidates_public_published" ON public.candidates FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.positions p JOIN public.elections e ON e.id = p.election_id WHERE p.id = candidates.position_id AND e.results_published = true));

CREATE TABLE public.votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  voter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  position_id UUID NOT NULL REFERENCES public.positions(id) ON DELETE CASCADE,
  candidate_id UUID NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(voter_id, position_id)
);
GRANT SELECT, INSERT ON public.votes TO authenticated;
GRANT ALL ON public.votes TO service_role;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "votes_insert_own" ON public.votes FOR INSERT TO authenticated
  WITH CHECK (voter_id = auth.uid());
CREATE POLICY "votes_select_own_only" ON public.votes FOR SELECT TO authenticated
  USING (voter_id = auth.uid());

CREATE OR REPLACE FUNCTION public.admin_vote_receipts()
RETURNS TABLE(matric_number text, level text, position_name text, voted_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.matric_number, p.level, pos.name, v.created_at
  FROM public.votes v
  JOIN public.profiles p ON p.id = v.voter_id
  JOIN public.positions pos ON pos.id = v.position_id
  WHERE public.has_role(auth.uid(), 'admin')
  ORDER BY v.created_at DESC
$$;
GRANT EXECUTE ON FUNCTION public.admin_vote_receipts() TO authenticated;

CREATE OR REPLACE FUNCTION public.vote_tallies(_election_id uuid)
RETURNS TABLE(position_id uuid, position_name text, candidate_id uuid, candidate_name text, photo_url text, vote_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT pos.id, pos.name, c.id, c.full_name, c.photo_url, COUNT(v.id)::bigint
  FROM public.positions pos
  JOIN public.candidates c ON c.position_id = pos.id
  LEFT JOIN public.votes v ON v.candidate_id = c.id
  WHERE pos.election_id = _election_id
  GROUP BY pos.id, pos.name, pos.display_order, c.id, c.full_name, c.photo_url
  ORDER BY pos.display_order, pos.name, COUNT(v.id) DESC
$$;
GRANT EXECUTE ON FUNCTION public.vote_tallies(uuid) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.turnout_stats()
RETURNS TABLE(total_eligible bigint, total_registered bigint, total_voted bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    (SELECT COUNT(*) FROM public.eligible_voters)::bigint,
    (SELECT COUNT(*) FROM public.profiles)::bigint,
    (SELECT COUNT(DISTINCT voter_id) FROM public.votes)::bigint
$$;
GRANT EXECUTE ON FUNCTION public.turnout_stats() TO authenticated;

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit_insert_self" ON public.audit_logs FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR user_id IS NULL);
CREATE POLICY "audit_admin_read" ON public.audit_logs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.bootstrap_admin()
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE existing_admin_count INT;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT COUNT(*) INTO existing_admin_count FROM public.user_roles WHERE role = 'admin';
  IF existing_admin_count > 0 THEN RETURN false; END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (auth.uid(), 'admin') ON CONFLICT DO NOTHING;
  RETURN true;
END $$;
GRANT EXECUTE ON FUNCTION public.bootstrap_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _matric TEXT; _level TEXT;
BEGIN
  _matric := NEW.raw_user_meta_data ->> 'matric_number';
  _level := NEW.raw_user_meta_data ->> 'level';
  IF _matric IS NULL THEN RETURN NEW; END IF;
  INSERT INTO public.profiles (id, matric_number, level, email, full_name)
  VALUES (NEW.id, _matric, COALESCE(_level, ''), NEW.email, NEW.raw_user_meta_data ->> 'full_name')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'voter') ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE INDEX idx_votes_position ON public.votes(position_id);
CREATE INDEX idx_votes_candidate ON public.votes(candidate_id);
CREATE INDEX idx_candidates_position ON public.candidates(position_id);
CREATE INDEX idx_positions_election ON public.positions(election_id);

CREATE POLICY "candidate_photos_read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'candidate-photos');
CREATE POLICY "candidate_photos_admin_write" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'candidate-photos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "candidate_photos_admin_update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'candidate-photos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "candidate_photos_admin_delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'candidate-photos' AND public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.email_otps (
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
CREATE INDEX idx_email_otps_email_purpose ON public.email_otps(email, purpose);
GRANT ALL ON public.email_otps TO service_role;
ALTER TABLE public.email_otps ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.public_stage()
RETURNS TABLE(
  stage text, election_id uuid, election_title text,
  registration_open boolean, voting_open boolean, results_published boolean,
  registration_start_at timestamptz, registration_end_at timestamptz,
  voting_start_at timestamptz, voting_end_at timestamptz
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH s AS (SELECT * FROM public.app_settings WHERE id = 1),
       e AS (SELECT * FROM public.elections WHERE status IN ('upcoming','active','closed','archived') ORDER BY start_at DESC LIMIT 1)
  SELECT
    CASE
      WHEN e.id IS NOT NULL AND e.results_published THEN 'results'
      WHEN COALESCE(s.voting_open, false) AND e.id IS NOT NULL AND now() BETWEEN e.start_at AND e.end_at THEN 'voting'
      WHEN COALESCE(s.registration_open, false)
           AND (e.id IS NULL OR ((e.registration_start_at IS NULL OR now() >= e.registration_start_at)
             AND (e.registration_end_at IS NULL OR now() <= e.registration_end_at))) THEN 'registration'
      WHEN e.id IS NOT NULL AND now() < e.start_at THEN 'upcoming'
      WHEN e.id IS NOT NULL AND now() > e.end_at THEN 'concluded'
      ELSE 'none'
    END,
    e.id, e.title,
    COALESCE(s.registration_open, false),
    COALESCE(s.voting_open, false),
    COALESCE(e.results_published, false),
    e.registration_start_at, e.registration_end_at, e.start_at, e.end_at
  FROM (SELECT 1) x LEFT JOIN s ON true LEFT JOIN e ON true;
$$;
GRANT EXECUTE ON FUNCTION public.public_stage() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.public_results(_election_id uuid)
RETURNS TABLE(
  election_title text, results_published boolean,
  position_id uuid, position_name text, position_order int,
  candidate_id uuid, candidate_name text, photo_url text,
  vote_count bigint, total_position_votes bigint
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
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
  totals AS (SELECT position_id, SUM(vote_count) AS total_position_votes FROM base GROUP BY position_id)
  SELECT e.title, e.results_published, b.position_id, b.position_name, b.position_order,
         b.candidate_id, b.candidate_name, b.photo_url, b.vote_count, t.total_position_votes
  FROM base b JOIN totals t USING (position_id), e
  ORDER BY b.position_order, b.vote_count DESC;
$$;
GRANT EXECUTE ON FUNCTION public.public_results(uuid) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_registered_voters()
RETURNS TABLE(id uuid, matric_number text, level text, full_name text, email text, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.id, p.matric_number, p.level, p.full_name, p.email, p.created_at
  FROM public.profiles p
  WHERE public.has_role(auth.uid(), 'admin') AND NOT public.has_role(p.id, 'admin')
  ORDER BY p.created_at DESC
$$;
GRANT EXECUTE ON FUNCTION public.admin_registered_voters() TO authenticated;
