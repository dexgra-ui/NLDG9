-- Unified My Journey account records. Draft foundation for the personal study guide.
-- A row per resource avoids overwriting an entire account when two devices save.
-- Existing Stage 2A journal notes and browser-only data are untouched.
CREATE TABLE IF NOT EXISTS public.journey_account_records (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (
    category IN (
      'profile','favorite','history','collection','completion','prayer',
      'plan','streak','study_state','goal','reflection','memory',
      'lesson_reflection','series_progress','study_session','note'
    )
  ),
  record_id text NOT NULL CHECK (char_length(record_id) BETWEEN 1 AND 200),
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
  version bigint NOT NULL DEFAULT 1 CHECK (version > 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id,category,record_id)
);
ALTER TABLE public.journey_account_records ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.journey_account_records FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.journey_account_records TO authenticated;
DROP POLICY IF EXISTS journey_account_records_read_own ON public.journey_account_records;
DROP POLICY IF EXISTS journey_account_records_insert_own ON public.journey_account_records;
DROP POLICY IF EXISTS journey_account_records_update_own ON public.journey_account_records;
DROP POLICY IF EXISTS journey_account_records_delete_own ON public.journey_account_records;
CREATE POLICY journey_account_records_read_own ON public.journey_account_records
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY journey_account_records_insert_own ON public.journey_account_records
  FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY journey_account_records_update_own ON public.journey_account_records
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY journey_account_records_delete_own ON public.journey_account_records
  FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id);
