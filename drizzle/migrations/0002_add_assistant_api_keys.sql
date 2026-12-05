CREATE TABLE public.assistant_api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE CHECK (char_length(key_hash) = 64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_used_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ
);
GRANT SELECT, INSERT, UPDATE ON public.assistant_api_keys TO authenticated;
GRANT ALL ON public.assistant_api_keys TO service_role;
ALTER TABLE public.assistant_api_keys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own assistant API keys"
ON public.assistant_api_keys FOR SELECT TO authenticated
USING (auth.uid() = user_id);
CREATE POLICY "Users can create own assistant API keys"
ON public.assistant_api_keys FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can revoke own assistant API keys"
ON public.assistant_api_keys FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
CREATE INDEX assistant_api_keys_user_id_idx ON public.assistant_api_keys(user_id);