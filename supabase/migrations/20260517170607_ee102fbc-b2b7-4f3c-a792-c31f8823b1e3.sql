
-- 1. forum_likes table
CREATE TABLE public.forum_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  target_type text NOT NULL CHECK (target_type IN ('topic','post')),
  target_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, target_type, target_id)
);
CREATE INDEX idx_forum_likes_target ON public.forum_likes(target_type, target_id);

ALTER TABLE public.forum_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Likes viewable by everyone" ON public.forum_likes
  FOR SELECT USING (true);
CREATE POLICY "Auth users create own likes" ON public.forum_likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own likes" ON public.forum_likes
  FOR DELETE USING (auth.uid() = user_id);

-- 2. image_url + edited_at
ALTER TABLE public.forum_topics ADD COLUMN image_url text;
ALTER TABLE public.forum_topics ADD COLUMN edited_at timestamptz;
ALTER TABLE public.forum_posts ADD COLUMN image_url text;
ALTER TABLE public.forum_posts ADD COLUMN edited_at timestamptz;

-- 3. Storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('forum-uploads','forum-uploads', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Forum uploads public read" ON storage.objects
  FOR SELECT USING (bucket_id = 'forum-uploads');
CREATE POLICY "Auth users upload to own folder" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'forum-uploads'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
CREATE POLICY "Owners update own files" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'forum-uploads' AND (storage.foldername(name))[1] = auth.uid()::text
  );
CREATE POLICY "Owners or admins delete files" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'forum-uploads' AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.has_role(auth.uid(), 'admin'::app_role)
    )
  );

-- 4. Reputation: count of likes received by a user on their topics+posts
CREATE OR REPLACE FUNCTION public.get_user_reputation(_user_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((
    SELECT COUNT(*)::int FROM public.forum_likes l
    WHERE (l.target_type = 'topic' AND l.target_id IN (SELECT id FROM public.forum_topics WHERE author_id = _user_id))
       OR (l.target_type = 'post'  AND l.target_id IN (SELECT id FROM public.forum_posts  WHERE author_id = _user_id))
  ), 0)
$$;
