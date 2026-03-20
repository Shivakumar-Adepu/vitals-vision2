CREATE TABLE public.patient_timeline (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  session_id text NOT NULL,
  room_number text,
  event_type text NOT NULL DEFAULT 'movement',
  confidence numeric NOT NULL DEFAULT 0,
  movement_score numeric NOT NULL DEFAULT 0,
  torso_angle numeric NOT NULL DEFAULT 0,
  is_fall_detected boolean NOT NULL DEFAULT false,
  is_person_detected boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.patient_timeline ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their own timeline events"
ON public.patient_timeline FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own timeline events"
ON public.patient_timeline FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE INDEX idx_patient_timeline_session ON public.patient_timeline(session_id, created_at DESC);
CREATE INDEX idx_patient_timeline_user ON public.patient_timeline(user_id, created_at DESC);