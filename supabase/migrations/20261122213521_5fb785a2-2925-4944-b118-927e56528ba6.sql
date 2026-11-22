CREATE TABLE public.marketplace_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text,
  condition text,
  format text,
  description text,
  price numeric(12,2) NOT NULL DEFAULT 0,
  discount_percent numeric(5,2) NOT NULL DEFAULT 0,
  image_url text,
  seller_name text,
  contact_phone text,
  contact_whatsapp text,
  contact_email text,
  location text,
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.marketplace_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.marketplace_items TO authenticated;
GRANT ALL ON public.marketplace_items TO service_role;
ALTER TABLE public.marketplace_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY marketplace_items_read ON public.marketplace_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY marketplace_items_manage ON public.marketplace_items FOR ALL TO authenticated USING (public.can_manage_content(auth.uid())) WITH CHECK (public.can_manage_content(auth.uid()));
CREATE TRIGGER marketplace_items_updated BEFORE UPDATE ON public.marketplace_items FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.marketplace_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES public.marketplace_items(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  reviewer_name text,
  rating int NOT NULL,
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.marketplace_reviews TO anon;
GRANT SELECT, INSERT, DELETE ON public.marketplace_reviews TO authenticated;
GRANT ALL ON public.marketplace_reviews TO service_role;
ALTER TABLE public.marketplace_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY marketplace_reviews_read ON public.marketplace_reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY marketplace_reviews_insert ON public.marketplace_reviews FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND rating BETWEEN 1 AND 5);
CREATE POLICY marketplace_reviews_delete ON public.marketplace_reviews FOR DELETE TO authenticated USING (user_id = auth.uid() OR public.can_manage_content(auth.uid()));