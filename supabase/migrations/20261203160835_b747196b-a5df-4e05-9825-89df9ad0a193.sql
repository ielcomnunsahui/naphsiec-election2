ALTER TABLE public.newsletters ADD COLUMN IF NOT EXISTS content text;

CREATE TABLE public.newsletter_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  newsletter_id uuid NOT NULL REFERENCES public.newsletters(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  reviewer_name text,
  rating integer NOT NULL DEFAULT 5,
  comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT newsletter_reviews_one_per_user UNIQUE (newsletter_id, user_id)
);
GRANT SELECT ON public.newsletter_reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.newsletter_reviews TO authenticated;
GRANT ALL ON public.newsletter_reviews TO service_role;
ALTER TABLE public.newsletter_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY newsletter_reviews_read ON public.newsletter_reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY newsletter_reviews_insert_own ON public.newsletter_reviews FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY newsletter_reviews_update_own ON public.newsletter_reviews FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY newsletter_reviews_delete_own_or_manager ON public.newsletter_reviews FOR DELETE TO authenticated USING (user_id = auth.uid() OR public.can_manage_content(auth.uid()));

CREATE OR REPLACE FUNCTION public.validate_newsletter_review_rating()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.rating < 1 OR NEW.rating > 5 THEN
    RAISE EXCEPTION 'Newsletter rating must be between 1 and 5';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER newsletter_reviews_validate_rating
BEFORE INSERT OR UPDATE OF rating ON public.newsletter_reviews
FOR EACH ROW EXECUTE FUNCTION public.validate_newsletter_review_rating();
CREATE TRIGGER newsletter_reviews_updated_at
BEFORE UPDATE ON public.newsletter_reviews
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();