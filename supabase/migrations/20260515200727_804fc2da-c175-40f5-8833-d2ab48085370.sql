
alter table public.forum_topics
  add constraint forum_topics_author_profile_fkey
  foreign key (author_id) references public.profiles(id) on delete cascade;

alter table public.forum_posts
  add constraint forum_posts_author_profile_fkey
  foreign key (author_id) references public.profiles(id) on delete cascade;
