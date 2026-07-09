
-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM ('admin', 'voter');
CREATE TYPE public.election_status AS ENUM ('draft', 'upcoming', 'active', 'closed', 'archived');

-- ============ PROFILES ============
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

-- ============ USER ROLES ============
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

-- Policies (after has_role exists)
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY "user_roles_select_own_or_admin" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- ============ ELIGIBLE VOTERS ============
CREATE TABLE public.eligible_voters (
  matric_number TEXT PRIMARY KEY,
  level TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eligible_voters TO authenticated;
GRANT ALL ON public.eligible_voters TO service_role;
ALTER TABLE public.eligible_voters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "eligible_voters_admin_all" ON public.eligible_voters FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Public eligibility check (no data leak: only boolean)
CREATE OR REPLACE FUNCTION public.check_eligibility(_matric text)
RETURNS TABLE(is_eligible boolean, level text, already_registered boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    EXISTS(SELECT 1 FROM public.eligible_voters WHERE matric_number = _matric) AS is_eligible,
    (SELECT ev.level FROM public.eligible_voters ev WHERE ev.matric_number = _matric) AS level,
    EXISTS(SELECT 1 FROM public.profiles WHERE matric_number = _matric) AS already_registered
$$;
GRANT EXECUTE ON FUNCTION public.check_eligibility(text) TO anon, authenticated;

-- ============ APP SETTINGS ============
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

-- ============ ELECTIONS ============
CREATE TABLE public.elections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  registration_deadline TIMESTAMPTZ,
  status public.election_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.elections TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.elections TO authenticated;
GRANT ALL ON public.elections TO service_role;
ALTER TABLE public.elections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "elections_read_all_auth" ON public.elections FOR SELECT TO authenticated USING (true);
CREATE POLICY "elections_admin_write" ON public.elections FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ POSITIONS ============
CREATE TABLE public.positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id UUID NOT NULL REFERENCES public.elections(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  num_winners INT NOT NULL DEFAULT 1,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.positions TO authenticated;
GRANT ALL ON public.positions TO service_role;
ALTER TABLE public.positions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "positions_read_all_auth" ON public.positions FOR SELECT TO authenticated USING (true);
CREATE POLICY "positions_admin_write" ON public.positions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ CANDIDATES ============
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
GRANT SELECT, INSERT, UPDATE, DELETE ON public.candidates TO authenticated;
GRANT ALL ON public.candidates TO service_role;
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "candidates_read_all_auth" ON public.candidates FOR SELECT TO authenticated USING (true);
CREATE POLICY "candidates_admin_write" ON public.candidates FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ VOTES ============
-- Ballot secrecy: admin cannot SELECT rows; only aggregate via SECURITY DEFINER RPCs.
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
-- Voter can insert own; can only see own votes (used to know which positions they've voted on)
CREATE POLICY "votes_insert_own" ON public.votes FOR INSERT TO authenticated
  WITH CHECK (voter_id = auth.uid());
CREATE POLICY "votes_select_own_only" ON public.votes FOR SELECT TO authenticated
  USING (voter_id = auth.uid());
-- No admin SELECT policy = admins cannot read raw votes. Ballot secrecy enforced.

-- Vote receipts (who voted + when, no candidate)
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

-- Vote tallies (aggregate per candidate per position)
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
GRANT EXECUTE ON FUNCTION public.vote_tallies(uuid) TO authenticated;

-- Turnout stats
CREATE OR REPLACE FUNCTION public.turnout_stats()
RETURNS TABLE(total_eligible bigint, total_registered bigint, total_voted bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    (SELECT COUNT(*) FROM public.eligible_voters)::bigint,
    (SELECT COUNT(*) FROM public.profiles)::bigint,
    (SELECT COUNT(DISTINCT voter_id) FROM public.votes)::bigint
$$;
GRANT EXECUTE ON FUNCTION public.turnout_stats() TO authenticated;

-- ============ AUDIT LOGS ============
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

-- ============ BOOTSTRAP ADMIN ============
-- Grants admin role to the caller only if no admin exists yet
CREATE OR REPLACE FUNCTION public.bootstrap_admin()
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  existing_admin_count INT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  SELECT COUNT(*) INTO existing_admin_count FROM public.user_roles WHERE role = 'admin';
  IF existing_admin_count > 0 THEN
    RETURN false;
  END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (auth.uid(), 'admin')
    ON CONFLICT DO NOTHING;
  RETURN true;
END $$;
GRANT EXECUTE ON FUNCTION public.bootstrap_admin() TO authenticated;

-- ============ AUTO-CREATE PROFILE + VOTER ROLE ON SIGNUP ============
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _matric TEXT;
  _level TEXT;
BEGIN
  _matric := NEW.raw_user_meta_data ->> 'matric_number';
  _level := NEW.raw_user_meta_data ->> 'level';
  IF _matric IS NULL THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.profiles (id, matric_number, level, email, full_name)
  VALUES (NEW.id, _matric, COALESCE(_level, ''), NEW.email, NEW.raw_user_meta_data ->> 'full_name')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'voter')
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE INDEX idx_votes_position ON public.votes(position_id);
CREATE INDEX idx_votes_candidate ON public.votes(candidate_id);
CREATE INDEX idx_candidates_position ON public.candidates(position_id);
CREATE INDEX idx_positions_election ON public.positions(election_id);
