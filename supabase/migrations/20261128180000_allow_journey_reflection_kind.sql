-- Stage 2B account-based Reflection Journal entries.
-- Add one allowed kind to the existing owner-scoped, RLS-protected private table.
-- Non-destructive: no existing entries or policies are altered.
ALTER TABLE public.journey_private_entries
  DROP CONSTRAINT journey_private_entries_kind_check;
ALTER TABLE public.journey_private_entries
  ADD CONSTRAINT journey_private_entries_kind_check
  CHECK (kind = ANY (ARRAY['journal'::text, 'prayer'::text, 'note'::text, 'reflection'::text]));
