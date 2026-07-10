-- Allow admins to read votes (needed for realtime live results)
CREATE POLICY "votes_select_admin" ON public.votes
  FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Enable realtime for votes and elections (so admin dashboard reacts to publish/status flips)
ALTER TABLE public.votes REPLICA IDENTITY FULL;
ALTER TABLE public.elections REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.votes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.elections;